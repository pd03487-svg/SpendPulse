import pytest
import asyncio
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


@pytest.mark.asyncio
async def test_requirement_parser_example_prompt():
    parser = RequirementParser()
    query = "Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM."
    
    constraints = await parser.parse_requirements(query)
    
    assert constraints.category == "laptop"
    assert constraints.budget_max == 70000.0
    assert constraints.currency == "INR"
    assert constraints.required_specs.get("ram_min_gb") == 16
    assert any("Java" in uc for uc in constraints.use_cases)
    assert any("Machine Learning" in uc for uc in constraints.use_cases)


def test_unit_normalizer():
    # Test Price
    num, curr, formatted = normalizer.normalize_price("₹64,990")
    assert num == 64990.0
    assert curr == "INR"
    assert formatted == "₹64,990"

    num_usd, curr_usd, formatted_usd = normalizer.normalize_price("$499.99")
    assert num_usd == 499.99
    assert curr_usd == "USD"

    # Test RAM
    ram_gb, ram_str = normalizer.normalize_ram("16GB DDR5 4800MHz")
    assert ram_gb == 16
    assert "DDR5" in ram_str

    # Test Storage
    storage_gb, storage_str = normalizer.normalize_storage("1 TB PCIe Gen4 SSD")
    assert storage_gb == 1024
    assert "TB" in storage_str


def test_scoring_engine_and_hard_filtering():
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

    # 1 qualified, 2 rejected
    assert len(surviving) == 1
    assert surviving[0].id == "prod_1"
    assert surviving[0].badge == "Best Overall"
    assert surviving[0].score_breakdown.overall_score >= 8.5

    assert len(rejected) == 2
    assert any(r.id == "prod_2" for r in rejected)
    assert any(r.id == "prod_3" for r in rejected)


def test_conflict_detection_and_verification():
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
        SourceRecord(id="s2", url="https://flipkart.com", title="Flipkart", domain="flipkart.com"),
        SourceRecord(id="s3", url="https://croma.com", title="Croma", domain="croma.com")
    ]

    verif_res = verifier_engine.verify_research_evidence([p], [], sources)
    
    assert verif_res["evidence_score"] >= 80.0
    assert "conflicts_detected" in verif_res
    assert p.verification is not None
    assert p.verification.corroboration_count >= 2


@pytest.mark.asyncio
async def test_end_to_end_agent_orchestrator():
    task_state = TaskState(
        id="test_task_001",
        goal="Find me a laptop under ₹70,000 for Java development and basic machine learning with at least 16 GB RAM.",
        template_id="laptop_ml_dev",
        max_steps=6
    )

    orchestrator = AgentOrchestrator(task_state)
    await orchestrator.run()

    assert task_state.status == TaskStatus.COMPLETED
    assert task_state.final_report is not None
    assert task_state.final_report.best_overall_pick is not None
    assert len(task_state.final_report.compared_products) >= 1
    assert task_state.final_report.comparison_matrix is not None
    assert len(task_state.thought_logs) >= 5
