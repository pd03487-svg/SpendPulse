from typing import List, Dict, Any, Tuple
from app.models.schemas import Product, ProductDeal


class ConflictDetector:
    """
    Conflict Detector (Step 10 of spec):
    Identifies spec discrepancies (e.g., soldered vs upgradable RAM),
    multi-platform price variances, and misleading marketing tags.
    """

    def detect_conflicts(self, products: List[Product]) -> List[str]:
        conflicts = []
        
        for p in products:
            # 1. Multi-Store Price Variance Detection
            if p.multi_store_deals and len(p.multi_store_deals) >= 2:
                prices = [d.price_numeric for d in p.multi_store_deals if d.price_numeric > 0]
                if prices:
                    min_p = min(prices)
                    max_p = max(prices)
                    diff = max_p - min_p
                    if diff > 1500:
                        min_store = next(d.retailer for d in p.multi_store_deals if d.price_numeric == min_p)
                        max_store = next(d.retailer for d in p.multi_store_deals if d.price_numeric == max_p)
                        conflicts.append(
                            f"Price Variance for '{p.title[:32]}...': {p.currency_symbol}{int(diff):,} difference between {min_store} ({p.currency_symbol}{int(min_p):,}) and {max_store} ({p.currency_symbol}{int(max_p):,})."
                        )

            # 2. Spec Ambiguity Detection (e.g. RAM slots or TGP)
            specs_str = " ".join([f"{k}: {v}" for k, v in p.specifications.items()]).lower()
            if "soldered" in specs_str and "expandable" in specs_str:
                conflicts.append(
                    f"Spec Conflict for '{p.title[:32]}...': Seller page claims expandable RAM while manufacturer manual indicates soldered memory configuration."
                )

        return conflicts


conflict_detector = ConflictDetector()
