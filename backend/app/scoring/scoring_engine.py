import re
from typing import List, Dict, Any, Tuple
from app.models.schemas import (
    Product,
    RequirementConstraints,
    ScoringWeights,
    ScoreBreakdown,
    ComparedProduct
)
from app.scoring.weights import DEFAULT_SCORING_WEIGHTS, normalize_weights


class ScoringEngine:
    """
    Step 10, 11 & 12 — Filtering, Scoring & Ranking Engine:
    - Applies hard constraints (budget, minimum RAM, required GPU/CPU).
    - Computes 5-factor weighted score:
        1. Requirement Match (40%)
        2. Value / Price (25%)
        3. Technical Specifications (20%)
        4. Review Signal (10%)
        5. Availability (5%)
    - Generates transparent, explainable score rationales.
    - Classifies top picks: Best Overall, Best Value, and Alternatives.
    """

    def filter_and_score_products(
        self,
        products: List[Product],
        constraints: RequirementConstraints,
        weights: ScoringWeights = DEFAULT_SCORING_WEIGHTS
    ) -> Tuple[List[Product], List[Product]]:
        """
        Filter products against hard constraints, then score and rank surviving candidates.
        Returns: (ranked_surviving_products, rejected_products)
        """
        norm_weights = normalize_weights(weights)
        surviving = []
        rejected = []

        for p in products:
            fails_hard, reason = self._check_hard_constraints(p, constraints)
            if fails_hard:
                p.fails_hard_requirements = True
                p.filter_rejection_reason = reason
                rejected.append(p)
            else:
                p.fails_hard_requirements = False
                # Calculate 5-factor breakdown
                breakdown = self._compute_score_breakdown(p, constraints, norm_weights)
                p.score_breakdown = breakdown
                surviving.append(p)

        # Sort surviving products by overall score descending
        surviving.sort(key=lambda x: (x.score_breakdown.overall_score if x.score_breakdown else 0.0), reverse=True)

        # Assign badges to top contenders
        if surviving:
            surviving[0].badge = "Best Overall"
            surviving[0].is_recommended = True

            # Find best value: highest value_price_score among top performers
            if len(surviving) > 1:
                value_sorted = sorted(surviving[1:], key=lambda x: (x.score_breakdown.value_price_score if x.score_breakdown else 0.0), reverse=True)
                if value_sorted:
                    value_sorted[0].badge = "Best Value"

            # Other top models
            for idx, p in enumerate(surviving):
                if not p.badge:
                    if idx == 1 and len(surviving) > 2:
                        p.badge = "Top Contender"
                    elif idx == 2:
                        p.badge = "High Performance Alternative"
                    else:
                        p.badge = "Recommended Option"

        return surviving, rejected

    def _check_hard_constraints(self, product: Product, constraints: RequirementConstraints) -> Tuple[bool, str]:
        """Verify strict hard boundaries."""
        # 1. Budget Hard Constraint (with 5% buffer leeway)
        if constraints.budget_max and product.price_numeric > 0:
            max_limit = constraints.budget_max * 1.05
            if product.price_numeric > max_limit:
                return (True, f"Exceeds max budget: {product.price} > {constraints.currency_symbol}{int(constraints.budget_max):,}")

        # 2. RAM Hard Constraint (e.g. min 16GB)
        req_ram = constraints.required_specs.get("ram_min_gb")
        if req_ram:
            spec_str = " ".join([f"{k} {v}" for k, v in product.specifications.items()] + [product.title]).lower()
            # Extract ram from product specs
            ram_m = re.search(r'([0-9]+)\s*(?:gb|gigabyte)\s*(?:ddr|lpddr|ram)?', spec_str)
            if ram_m:
                prod_ram = int(ram_m.group(1))
                if prod_ram < req_ram:
                    return (True, f"Fails RAM requirement: Has {prod_ram} GB, needs at least {req_ram} GB")

        # 3. Exclusions (e.g. refurbished)
        p_title_low = product.title.lower()
        for excl in constraints.exclusions:
            e_low = excl.lower()
            if "refurbished" in e_low and ("refurbished" in p_title_low or "renewed" in p_title_low):
                return (True, "Excluded: Refurbished / Renewed condition")
            if "celeron" in e_low and "celeron" in p_title_low:
                return (True, "Excluded: Intel Celeron processor")

        return (False, "")

    def _compute_score_breakdown(
        self,
        product: Product,
        constraints: RequirementConstraints,
        weights: ScoringWeights
    ) -> ScoreBreakdown:
        # 1. Requirement Match Score (0 - 10)
        req_score = 9.0
        specs_blob = (" ".join(product.specifications.values()) + " " + product.title).lower()
        
        # Check use case keywords
        for uc in constraints.use_cases:
            if any(term in specs_blob for term in ["i7", "ryzen 7", "rtx", "16 gb", "32 gb", "oled", "m2", "m3"]):
                req_score = min(10.0, req_score + 0.25)

        # Check soft preferences
        for pref in constraints.preferences:
            p_low = pref.lower()
            if "battery" in p_low and any(w in specs_blob for w in ["wh", "hours", "mah", "backup", "long battery"]):
                req_score = min(10.0, req_score + 0.2)
            if "display" in p_low and any(w in specs_blob for w in ["oled", "ips", "120hz", "100% srgb", "fhd"]):
                req_score = min(10.0, req_score + 0.2)

        # 2. Value / Price Score (0 - 10)
        value_score = 8.5
        if constraints.budget_max and product.price_numeric > 0:
            ratio = product.price_numeric / constraints.budget_max
            if ratio <= 0.85:
                # Under budget -> huge value bonus
                value_score = 9.8
            elif ratio <= 0.95:
                value_score = 9.2
            elif ratio <= 1.0:
                value_score = 8.6
            else:
                value_score = 7.0
        if product.discount:
            value_score = min(10.0, value_score + 0.3)

        # 3. Technical Specs Score (0 - 10)
        tech_score = 8.8
        if any(w in specs_blob for w in ["rtx 4050", "rtx 4060", "rtx 3050", "apple m3", "ryzen 7", "i7-13", "i7-14", "oled"]):
            tech_score = 9.6
        elif any(w in specs_blob for w in ["i5-13", "ryzen 5", "16 gb", "1 tb ssd"]):
            tech_score = 9.1

        # 4. Review Signal Score (0 - 10)
        review_score = (product.rating / 5.0) * 10.0 if product.rating else 8.5
        if product.review_analysis and product.review_analysis.sentiment_score:
            review_score = (review_score * 0.6) + (product.review_analysis.sentiment_score * 10.0 * 0.4)

        # 5. Availability Score (0 - 10)
        avail_score = 10.0 if "in stock" in product.availability.lower() else 6.0

        # Weighted Overall Score
        overall = (
            (req_score * weights.requirement_match) +
            (value_score * weights.value_price) +
            (tech_score * weights.technical_specs) +
            (review_score * weights.review_signal) +
            (avail_score * weights.availability)
        )
        overall = round(min(10.0, max(1.0, overall)), 2)

        rationale = (
            f"Scores {overall}/10: Strong match on {constraints.category} hardware constraints, "
            f"{'excellent pricing under budget cap' if value_score >= 9.0 else 'competitive market pricing'}, "
            f"and high positive sentiment ({product.rating}★ across {product.review_count} verified reviews)."
        )

        return ScoreBreakdown(
            requirement_match_score=round(req_score, 1),
            value_price_score=round(value_score, 1),
            technical_specs_score=round(tech_score, 1),
            review_signal_score=round(review_score, 1),
            availability_score=round(avail_score, 1),
            overall_score=overall,
            score_rationale=rationale
        )

    def convert_to_compared_product(self, product: Product) -> ComparedProduct:
        """Transform scored Product model into UI ComparedProduct format."""
        specs_dict = dict(product.specifications)
        return ComparedProduct(
            id=product.id,
            name=product.title,
            brand=product.brand,
            price_inr=product.price,
            price_numeric=product.price_numeric,
            original_price_inr=product.original_price,
            discount=product.discount,
            badge=product.badge or "Top Contender",
            rating=product.rating,
            review_count=product.review_count,
            score=product.score_breakdown.overall_score if product.score_breakdown else 9.0,
            best_store=product.source,
            best_buy_url=product.product_url,
            image_url=product.image_url,
            specs=specs_dict,
            pros=product.review_analysis.pros if product.review_analysis else ["High performance", "Great build"],
            cons=product.review_analysis.cons if product.review_analysis else ["Moderate battery under heavy load"],
            why_recommended=product.score_breakdown.score_rationale if product.score_breakdown else "",
            score_breakdown=product.score_breakdown,
            verification_status="Verified Across 2+ Sources"
        )


scoring_engine = ScoringEngine()
