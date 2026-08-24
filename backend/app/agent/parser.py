import re
import json
from typing import Dict, Any, Optional, List
from app.models.schemas import RequirementConstraints
from app.agents.llm_client import LLMClient


class RequirementParser:
    """
    Step 2 — Requirement Parser:
    Converts natural language shopping requests (e.g. 'Find me a laptop under ₹70,000 for Java development
    and basic machine learning with at least 16 GB RAM') into structured JSON constraints.
    """
    def __init__(self, llm_client: Optional[LLMClient] = None):
        self.llm = llm_client

    async def parse_requirements(self, query: str) -> RequirementConstraints:
        """
        Extract category, budget_max, budget_min, currency, required_specs,
        preferences, exclusions, use_cases, and priorities.
        """
        # First, run rule-based heuristic extraction
        heuristic_constraints = self._heuristic_parse(query)
        
        # If LLM is available, enhance the parsed constraints
        if self.llm:
            try:
                system_prompt = (
                    "You are SmartCart AI's Requirement Parser. Extract structured shopping constraints from the user's input.\n"
                    "Extract:\n"
                    "- category: e.g. laptop, smartphone, headphones, tv, office_chair, gpu\n"
                    "- budget_max: number or null (e.g. 70000)\n"
                    "- budget_min: number or null\n"
                    "- currency: currency code e.g. INR, USD, EUR\n"
                    "- currency_symbol: ₹, $, €\n"
                    "- required_specs: key-value dictionary of hard constraints, e.g. {'ram_gb': 16, 'cpu': 'i7/Ryzen 7', 'gpu': 'dedicated'}\n"
                    "- preferences: list of soft preferences e.g. ['good battery life', 'backlit keyboard', 'IPS display']\n"
                    "- exclusions: list of excluded brands/features e.g. ['refurbished', 'Celeron', '4GB RAM']\n"
                    "- use_cases: target workflows e.g. ['Java development', 'basic machine learning']\n"
                    "- priorities: dictionary of importance weights (e.g. {'performance': 0.4, 'price': 0.3, 'battery': 0.3})"
                )
                user_prompt = f"Shopping Goal: {query}"
                schema_example = heuristic_constraints.model_dump()
                llm_res = await self.llm.generate_json(system_prompt, user_prompt, schema_example)
                if llm_res and isinstance(llm_res, dict) and "category" in llm_res:
                    return RequirementConstraints(
                        raw_query=query,
                        category=llm_res.get("category", heuristic_constraints.category),
                        budget_max=llm_res.get("budget_max", heuristic_constraints.budget_max),
                        budget_min=llm_res.get("budget_min", heuristic_constraints.budget_min),
                        currency=llm_res.get("currency", heuristic_constraints.currency),
                        currency_symbol=llm_res.get("currency_symbol", heuristic_constraints.currency_symbol),
                        required_specs=llm_res.get("required_specs", heuristic_constraints.required_specs),
                        preferences=llm_res.get("preferences", heuristic_constraints.preferences),
                        exclusions=llm_res.get("exclusions", heuristic_constraints.exclusions),
                        use_cases=llm_res.get("use_cases", heuristic_constraints.use_cases),
                        priorities=llm_res.get("priorities", heuristic_constraints.priorities),
                        target_candidate_count=5
                    )
            except Exception:
                pass

        return heuristic_constraints

    def _heuristic_parse(self, query: str) -> RequirementConstraints:
        q_lower = query.lower()
        
        # 1. Detect Category
        category = "general"
        if any(w in q_lower for w in ["laptop", "notebook", "ultrabook", "macbook", "thinkpad", "zenbook"]):
            category = "laptop"
        elif any(w in q_lower for w in ["phone", "smartphone", "iphone", "galaxy", "android"]):
            category = "smartphone"
        elif any(w in q_lower for w in ["headphone", "earphone", "earbuds", "anc", "airpods", "audio"]):
            category = "headphones"
        elif any(w in q_lower for w in ["tv", "television", "oled", "qled", "monitor", "display"]):
            category = "television"
        elif any(w in q_lower for w in ["chair", "desk", "workstation", "ergonomic"]):
            category = "office_furniture"
        elif any(w in q_lower for w in ["gpu", "graphics card", "rtx", "rx ", "nvidia"]):
            category = "pc_components"

        # 2. Detect Currency & Budget
        currency = "INR"
        currency_symbol = "₹"
        if "$" in query or "dollar" in q_lower or "usd" in q_lower:
            currency = "USD"
            currency_symbol = "$"
        elif "€" in query or "euro" in q_lower or "eur" in q_lower:
            currency = "EUR"
            currency_symbol = "€"
        elif "£" in query or "gbp" in q_lower or "pound" in q_lower:
            currency = "GBP"
            currency_symbol = "£"

        budget_max = None
        budget_min = None
        
        # Match patterns like: under 70,000 | under 70000 | below ₹70k | under 80k | <= 70000 | under $500
        budget_patterns = [
            r'(?:under|below|less than|max|budget of|within|up to)\s*(?:[₹$€£]|rs\.?|inr)?\s*([0-9]+[0-9,]*)\s*(?:k|thousand)?',
            r'(?:[₹$€£]|rs\.?|inr)\s*([0-9]+[0-9,]*)\s*(?:k|thousand)?',
            r'([0-9]+[0-9,]*)\s*(?:k|thousand)\s*(?:inr|rs|bucks|\$)?'
        ]
        
        for pat in budget_patterns:
            m = re.search(pat, q_lower)
            if m:
                raw_num = m.group(1).replace(",", "")
                val = float(raw_num)
                if "k" in m.group(0) or "thousand" in m.group(0):
                    val = val * 1000 if val < 1000 else val
                budget_max = val
                break

        # 3. Detect Hardware Specs (RAM, Storage, GPU, CPU)
        required_specs: Dict[str, Any] = {}
        
        # RAM detection: e.g. "at least 16 GB RAM", "16gb ram", "32 gb"
        ram_m = re.search(r'([0-9]+)\s*(?:gb|gigabyte)\s*(?:of\s*)?ram', q_lower)
        if ram_m:
            required_specs["ram_min_gb"] = int(ram_m.group(1))
            required_specs["ram"] = f"{ram_m.group(1)} GB"
        elif "16gb" in q_lower or "16 gb" in q_lower:
            required_specs["ram_min_gb"] = 16
            required_specs["ram"] = "16 GB"
        elif "32gb" in q_lower or "32 gb" in q_lower:
            required_specs["ram_min_gb"] = 32
            required_specs["ram"] = "32 GB"
        elif "8gb" in q_lower or "8 gb" in q_lower:
            required_specs["ram_min_gb"] = 8
            required_specs["ram"] = "8 GB"

        # Storage detection
        storage_m = re.search(r'([0-9]+)\s*(?:tb|gb)\s*(?:ssd|storage|nvme)', q_lower)
        if storage_m:
            required_specs["storage"] = storage_m.group(0)

        # GPU / ML requirement
        if any(w in q_lower for w in ["machine learning", "ml", "deep learning", "ai", "cuda", "gaming", "gpu", "rtx"]):
            required_specs["gpu"] = "Dedicated GPU / CUDA preferred"
            required_specs["ml_capable"] = True

        # Processor / CPU
        if "i7" in q_lower or "ryzen 7" in q_lower or "core i7" in q_lower:
            required_specs["cpu"] = "Intel Core i7 / AMD Ryzen 7"
        elif "i5" in q_lower or "ryzen 5" in q_lower:
            required_specs["cpu"] = "Intel Core i5 / AMD Ryzen 5"
        elif "m2" in q_lower or "m3" in q_lower:
            required_specs["cpu"] = "Apple M-Series Silicon"

        # 4. Use Cases
        use_cases = []
        if "java" in q_lower or "coding" in q_lower or "development" in q_lower or "programming" in q_lower:
            use_cases.append("Software & Java Development")
        if "machine learning" in q_lower or "ml" in q_lower or "data science" in q_lower:
            use_cases.append("Machine Learning & Data Modeling")
        if "gaming" in q_lower or "game" in q_lower:
            use_cases.append("Gaming & High-FPS Play")
        if "student" in q_lower or "college" in q_lower or "study" in q_lower:
            use_cases.append("Academic & Student Use")
        if "editing" in q_lower or "video" in q_lower or "rendering" in q_lower:
            use_cases.append("Content Creation & 4K Video Editing")

        # 5. Preferences & Exclusions
        preferences = []
        if "battery" in q_lower:
            preferences.append("Long Battery Life (8h+)")
        if "lightweight" in q_lower or "portable" in q_lower or "thin" in q_lower:
            preferences.append("Lightweight & Slim Form Factor")
        if "oled" in q_lower or "ips" in q_lower or "display" in q_lower:
            preferences.append("High Color-Accuracy Display")
        if "backlit" in q_lower or "keyboard" in q_lower:
            preferences.append("Ergonomic Backlit Keyboard")
        if "warranty" in q_lower:
            preferences.append("Comprehensive Onsite Warranty")

        exclusions = ["Refurbished Units (Unless Stated)", "Underpowered Dual-Core CPUs"]
        if "no refurbished" in q_lower or "new only" in q_lower:
            exclusions.append("Refurbished / Open-Box")
        if "no celeron" in q_lower:
            exclusions.append("Intel Celeron / Pentium")

        # 6. Priorities
        priorities = {
            "requirement_fit": 0.40,
            "value_for_money": 0.25,
            "performance_specs": 0.20,
            "review_sentiment": 0.10,
            "availability": 0.05
        }

        return RequirementConstraints(
            raw_query=query,
            category=category,
            budget_max=budget_max,
            budget_min=budget_min,
            currency=currency,
            currency_symbol=currency_symbol,
            required_specs=required_specs,
            preferences=preferences,
            exclusions=exclusions,
            use_cases=use_cases,
            priorities=priorities,
            target_candidate_count=5
        )
