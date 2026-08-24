import asyncio
import unittest
from app.agent.parser import RequirementParser
from app.extraction.normalizer import normalizer
from app.extraction.extractor import product_extractor
from app.scoring.scoring_engine import scoring_engine
from app.scoring.weights import ScoringWeights
from app.verification.verifier import verifier_engine
from app.verification.conflict_detector import conflict_detector
from app.models.schemas import (
    RequirementConstraints,
    Product,
    SourceRecord,
    TaskState,
    TaskStatus
)
from app.agent.orchestrator import AgentOrchestrator


class TestSmartCartAI(unittest.TestCase):

    def test_requirement_parser(self):
        parser = RequirementParser()
        query = "Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM."
        
        # Async run
        constraints = asyncio.run(parser.parse_requirements(query))
        
        self.assertEqual(constraints.category, "laptop")
        self.assertEqual(constraints.budget_max, 70000.0)
        self.assertEqual(constraints.currency, "INR")
        self.assertEqual(constraints.required_specs.get("ram_min_gb"), 16)
        self.assertTrue(any("Java" in uc for uc in constraints.use_cases))
        self.assertTrue(any("Machine Learning" in uc for uc in constraints.use_cases))
        print("✓ test_requirement_parser passed")

    def test_unit_normalizer(self):
        num, curr, formatted = normalizer.normalize_price("₹64,990")
        self.assertEqual(num, 64990.0)
        self.assertEqual(curr, "INR")
        self.assertEqual(formatted, "₹64,990")

        ram_gb, ram_str = normalizer.normalize_ram("16GB DDR5 4800MHz")
        self.assertEqual(ram_gb, 16)
        self.assertIn("DDR5", ram_str)

        storage_gb, storage_str = normalizer.normalize_storage("1 TB PCIe Gen4 SSD")
        self.assertEqual(storage_gb, 1024)
        self.assertIn("TB", storage_str)
        print("✓ test_unit_normalizer passed")

    def test_scoring_engine_and_hard_filtering(self):
        constraints = RequirementConstraints(
            raw_query="laptop under 70000 16gb ram",
            category="laptop",
            budget_max=70000.0,
            currency="INR",
            required_specs={"ram_min_gb": 16},
            use_cases=["Java Development", "Machine Learning"]
        )

        p_qualifying = product_extractor.extract_from_raw_payload({
            "id": "prod_1",
            "title": "ASUS TUF Gaming A15 Ryzen 7, 16GB RAM, RTX 3050",
            "price": "₹64,990",
            "rating": 4.6,
            "review_count": 1200,
            "specifications": {
                "Processor": "AMD Ryzen 7 7735HS",
                "RAM": "16 GB DDR5",
                "Storage": "512 GB SSD",
                "Graphics": "NVIDIA RTX 3050 4GB"
            }
        }, "laptop")

        p_over_budget = product_extractor.extract_from_raw_payload({
            "id": "prod_2",
            "title": "Dell G15 Core i7 14-Core, 16GB RAM, RTX 4050",
            "price": "₹86,990",
            "rating": 4.7,
            "review_count": 500,
            "specifications": {
                "Processor": "Intel Core i7-13650HX",
                "RAM": "16 GB DDR5",
                "Storage": "1 TB SSD"
            }
        }, "laptop")

        p_low_ram = product_extractor.extract_from_raw_payload({
            "id": "prod_3",
            "title": "Budget Laptop Core i5, 8GB RAM",
            "price": "₹45,990",
            "rating": 4.2,
            "review_count": 300,
            "specifications": {
                "Processor": "Intel Core i5",
                "RAM": "8 GB RAM",
                "Storage": "512 GB SSD"
            }
        }, "laptop")

        surviving, rejected = scoring_engine.filter_and_score_products(
            [p_qualifying, p_over_budget, p_low_ram],
            constraints
        )

        self.assertEqual(len(surviving), 1)
        self.assertEqual(surviving[0].id, "prod_1")
        self.assertEqual(surviving[0].badge, "Best Overall")
        self.assertGreaterEqual(surviving[0].score_breakdown.overall_score, 8.5)

        self.assertEqual(len(rejected), 2)
        print("✓ test_scoring_engine_and_hard_filtering passed")

    def test_conflict_detection(self):
        p = product_extractor.extract_from_raw_payload({
            "id": "prod_test",
            "title": "ASUS TUF Gaming A15",
            "price": "₹64,990",
            "specifications": {
                "RAM": "16GB RAM (Soldered, Expandable to 32GB)"
            }
        }, "laptop")

        sources = [
            SourceRecord(id="s1", url="https://amazon.in", title="Amazon", domain="amazon.in"),
            SourceRecord(id="s2", url="https://flipkart.com", title="Flipkart", domain="flipkart.com")
        ]

        verif_res = verifier_engine.verify_research_evidence([p], [], sources)
        self.assertGreaterEqual(verif_res["evidence_score"], 80.0)
        self.assertIn("conflicts_detected", verif_res)
        print("✓ test_conflict_detection passed")

    def test_end_to_end_orchestrator(self):
        task_state = TaskState(
            id="test_task_001",
            goal="Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM.",
            template_id="laptop_ml_dev",
            max_steps=6
        )

        orchestrator = AgentOrchestrator(task_state)
        asyncio.run(orchestrator.run())

        self.assertEqual(task_state.status, TaskStatus.COMPLETED)
        self.assertIsNotNone(task_state.final_report)
        self.assertIsNotNone(task_state.final_report.best_overall_pick)
        self.assertGreaterEqual(len(task_state.final_report.compared_products), 1)
        self.assertIsNotNone(task_state.final_report.comparison_matrix)
        self.assertGreaterEqual(len(task_state.thought_logs), 5)
        print("✓ test_end_to_end_orchestrator passed")


if __name__ == "__main__":
    unittest.main()
