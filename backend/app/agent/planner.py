from typing import List, Optional
from app.models.schemas import PlanStep, StepStatus, AgentRole, RequirementConstraints
from app.agents.llm_client import LLMClient


class ShoppingPlanner:
    """
    Step 3 & 6 — Autonomous Planner:
    Decides research steps, permitted store search strategy, candidate count,
    verification requirements, and synthesis roadmap.
    """
    def __init__(self, llm_client: Optional[LLMClient] = None):
        self.llm = llm_client

    async def create_plan(self, goal: str, constraints: RequirementConstraints) -> List[PlanStep]:
        # Formulate deterministic high-accuracy shopping plan
        steps = [
            PlanStep(
                id="step_1",
                order=1,
                title="Requirement Extraction & Constraint Analysis",
                objective=f"Parse natural language parameters: budget limit ({constraints.currency_symbol}{constraints.budget_max or 'unrestricted'}), required specs ({list(constraints.required_specs.keys())}), and exclusions.",
                status=StepStatus.PENDING,
                assigned_agent=AgentRole.PARSER
            ),
            PlanStep(
                id="step_2",
                order=2,
                title="Multi-Source Product Discovery across Permitted Stores",
                objective=f"Query Amazon, Flipkart, Croma, and BestBuy for top {constraints.category} candidates matching {goal}.",
                status=StepStatus.PENDING,
                assigned_agent=AgentRole.RESEARCHER
            ),
            PlanStep(
                id="step_3",
                order=3,
                title="Playwright Browser Navigation & Deep Specs Harvesting",
                objective="Open product listings dynamically, extract complete technical specifications, live pricing, stock availability, and verified buyer reviews.",
                status=StepStatus.PENDING,
                assigned_agent=AgentRole.EXTRACTOR
            ),
            PlanStep(
                id="step_4",
                order=4,
                title="Data Normalization & Hard Constraint Filtering",
                objective=f"Standardize units (GB RAM, SSD capacity, GHz clocks) and filter out models violating hard criteria (e.g. price > {constraints.currency_symbol}{constraints.budget_max or 'N/A'}).",
                status=StepStatus.PENDING,
                assigned_agent=AgentRole.NORMALIZER
            ),
            PlanStep(
                id="step_5",
                order=5,
                title="User Review Sentiment Analysis & Cross-Source Verification",
                objective="Analyze positive & negative review themes (thermals, battery, durability), cross-check spec claims, and identify pricing discrepancies.",
                status=StepStatus.PENDING,
                assigned_agent=AgentRole.VERIFIER
            ),
            PlanStep(
                id="step_6",
                order=6,
                title="Transparent 5-Factor Scoring & Recommendation Synthesis",
                objective="Calculate weighted match score (Requirement 40% + Value 25% + Specs 20% + Reviews 10% + Availability 5%), rank Best Overall / Best Value, and generate comparison matrix.",
                status=StepStatus.PENDING,
                assigned_agent=AgentRole.REPORTER
            )
        ]
        return steps
