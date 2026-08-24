from __future__ import annotations
from enum import Enum
from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field
from datetime import datetime


class TaskStatus(str, Enum):
    IDLE = "idle"
    PARSING = "parsing"
    PLANNING = "planning"
    SEARCHING = "searching"
    NAVIGATING = "navigating"
    EXTRACTING = "extracting"
    NORMALIZING = "normalizing"
    FILTERING = "filtering"
    ANALYZING = "analyzing"
    VERIFYING = "verifying"
    SCORING = "scoring"
    RECOMMENDING = "recommending"
    AWAITING_APPROVAL = "awaiting_approval"
    COMPLETED = "completed"
    PAUSED = "paused"
    FAILED = "failed"


class AgentRole(str, Enum):
    PARSER = "parser"
    PLANNER = "planner"
    RESEARCHER = "researcher"
    EXTRACTOR = "extractor"
    NORMALIZER = "normalizer"
    VERIFIER = "verifier"
    SCORER = "scorer"
    REPORTER = "reporter"
    SAFETY = "safety"
    SYSTEM = "system"


class StepStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    SKIPPED = "skipped"


class ActionType(str, Enum):
    NAVIGATE = "navigate"
    SEARCH = "search"
    CLICK = "click"
    TYPE = "type"
    SCROLL = "scroll"
    EXTRACT = "extract"
    SCREENSHOT = "screenshot"
    NORMALIZE = "normalize"
    FILTER = "filter"
    ANALYZE_REVIEWS = "analyze_reviews"
    VERIFY = "verify"
    SCORE = "score"
    RECOMMEND = "recommend"
    FINISH = "finish"
    ASK_USER = "ask_user"


class SafetyLevel(str, Enum):
    STRICT = "strict"
    BALANCED = "balanced"
    AUTONOMOUS = "autonomous"


class ApprovalStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class ScoringWeights(BaseModel):
    requirement_match: float = Field(default=0.40, description="Requirement Match Weight (40%)")
    value_price: float = Field(default=0.25, description="Value/Price Weight (25%)")
    technical_specs: float = Field(default=0.20, description="Technical Specs Weight (20%)")
    review_signal: float = Field(default=0.10, description="Review Sentiment Signal Weight (10%)")
    availability: float = Field(default=0.05, description="Availability Weight (5%)")


class RequirementConstraints(BaseModel):
    raw_query: str
    category: str = "general"
    budget_max: Optional[float] = None
    budget_min: Optional[float] = None
    currency: str = "INR"
    currency_symbol: str = "₹"
    required_specs: Dict[str, Any] = Field(default_factory=dict)
    preferences: List[str] = Field(default_factory=list)
    exclusions: List[str] = Field(default_factory=list)
    use_cases: List[str] = Field(default_factory=list)
    priorities: Dict[str, float] = Field(default_factory=dict)
    target_candidate_count: int = 5


class PlanStep(BaseModel):
    id: str
    order: int
    title: str
    objective: str
    status: StepStatus = StepStatus.PENDING
    assigned_agent: AgentRole = AgentRole.RESEARCHER
    result_summary: Optional[str] = None
    started_at: Optional[str] = None
    completed_at: Optional[str] = None


class BrowserAction(BaseModel):
    action_type: ActionType
    url: Optional[str] = None
    query: Optional[str] = None
    selector: Optional[str] = None
    text: Optional[str] = None
    direction: Optional[str] = "down"
    is_sensitive: bool = False
    explanation: Optional[str] = None
    requires_approval: bool = False


class Observation(BaseModel):
    timestamp: str
    url: str
    title: str
    status_code: int = 200
    text_snippet: str = ""
    links: List[Dict[str, str]] = Field(default_factory=list)
    tables: List[List[List[str]]] = Field(default_factory=list)
    screenshot_b64: Optional[str] = None
    extracted_items_count: int = 0


class Fact(BaseModel):
    id: str
    claim: str
    entity: str
    value: str
    source_url: str
    source_title: str
    corroboration_count: int = 1
    confidence: float = 0.85
    is_conflicting: bool = False
    conflicting_details: Optional[str] = None
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


class ProductDeal(BaseModel):
    retailer: str
    price: str
    price_numeric: float = 0.0
    original_price: Optional[str] = None
    discount_percentage: Optional[int] = None
    buy_url: str
    availability: str = "In Stock"
    deal_tag: Optional[str] = "Best Offer"
    shipping: Optional[str] = "Free Delivery"
    coupon_code: Optional[str] = None


class ProductVerdict(BaseModel):
    score: float = 9.2
    pros: List[str] = Field(default_factory=list)
    cons: List[str] = Field(default_factory=list)
    verdict_summary: str = ""
    best_for: str = ""


class ProductSpec(BaseModel):
    category: str
    name: str
    value: str
    raw_value: Optional[str] = None
    is_key_spec: bool = False


class ScoreBreakdown(BaseModel):
    requirement_match_score: float = 9.0   # 0 to 10
    value_price_score: float = 8.5          # 0 to 10
    technical_specs_score: float = 9.2      # 0 to 10
    review_signal_score: float = 8.8        # 0 to 10
    availability_score: float = 10.0        # 0 to 10
    overall_score: float = 9.0              # Weighted total (0 to 10)
    score_rationale: str = ""


class ReviewAnalysis(BaseModel):
    rating: float = 4.5
    review_count: int = 1200
    sentiment_score: float = 0.88          # 0 to 1
    positive_themes: List[str] = Field(default_factory=list)
    negative_themes: List[str] = Field(default_factory=list)
    summary: str = ""
    pros: List[str] = Field(default_factory=list)
    cons: List[str] = Field(default_factory=list)


class VerificationRecord(BaseModel):
    is_verified: bool = True
    corroboration_count: int = 2
    confidence_score: float = 0.92
    conflicts: List[str] = Field(default_factory=list)
    sources_checked: List[str] = Field(default_factory=list)
    price_variance: Optional[str] = None


class Product(BaseModel):
    id: str
    title: str
    brand: str
    category: str
    price: str
    price_numeric: float = 0.0
    currency: str = "INR"
    currency_symbol: str = "₹"
    original_price: Optional[str] = None
    discount: Optional[str] = None
    availability: str = "In Stock"
    rating: float = 4.5
    review_count: int = 500
    specifications: Dict[str, str] = Field(default_factory=dict)
    structured_specs: List[ProductSpec] = Field(default_factory=list)
    product_url: str = ""
    source: str = "Amazon"
    retrieved_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    evidence: List[str] = Field(default_factory=list)
    image_url: Optional[str] = None
    badge: Optional[str] = None            # "Best Overall", "Best Value", "Top Contender"
    is_recommended: bool = False
    fails_hard_requirements: bool = False
    filter_rejection_reason: Optional[str] = None
    score_breakdown: Optional[ScoreBreakdown] = None
    review_analysis: Optional[ReviewAnalysis] = None
    verification: Optional[VerificationRecord] = None
    multi_store_deals: List[ProductDeal] = Field(default_factory=list)


class ComparedProduct(BaseModel):
    id: str
    name: str
    brand: str = ""
    price_inr: str
    price_numeric: float = 0.0
    original_price_inr: Optional[str] = None
    discount: Optional[str] = None
    badge: Optional[str] = "Top Contender"
    rating: float = 4.5
    review_count: int = 500
    score: float = 9.0
    best_store: str = "Amazon"
    best_buy_url: str = ""
    image_url: Optional[str] = None
    specs: Dict[str, str] = Field(default_factory=dict)
    pros: List[str] = Field(default_factory=list)
    cons: List[str] = Field(default_factory=list)
    why_recommended: str = ""
    score_breakdown: Optional[ScoreBreakdown] = None
    verification_status: str = "Verified Across 2+ Sources"


class SourceRecord(BaseModel):
    id: str
    url: str
    title: str
    domain: str
    trust_score: float = 0.9
    visit_count: int = 1
    content_summary: str = ""
    extracted_facts_count: int = 0
    first_visited_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    last_visited_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


class ApprovalRequest(BaseModel):
    id: str
    task_id: str
    action_type: ActionType
    target_url: Optional[str] = None
    description: str
    risk_level: str = "medium"
    payload: Dict[str, Any] = Field(default_factory=dict)
    status: ApprovalStatus = ApprovalStatus.PENDING
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    resolved_at: Optional[str] = None
    user_feedback: Optional[str] = None


class ThoughtLog(BaseModel):
    id: str
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    role: AgentRole
    thought: str
    action_type: Optional[ActionType] = None
    action_target: Optional[str] = None
    observation_snippet: Optional[str] = None


class ComparisonRow(BaseModel):
    feature_or_item: str
    values: Dict[str, str] = Field(default_factory=dict)
    verdict: Optional[str] = None


class ComparisonMatrix(BaseModel):
    columns: List[str] = Field(default_factory=list)
    rows: List[ComparisonRow] = Field(default_factory=list)


class PriceHistoryPoint(BaseModel):
    date: str
    price: float
    store: str


class PriceAlert(BaseModel):
    id: str
    product_id: str
    product_title: str
    current_price: float
    target_price: float
    currency: str = "INR"
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    is_active: bool = True
    last_checked: Optional[str] = None
    history: List[PriceHistoryPoint] = Field(default_factory=list)


class PersonalPreference(BaseModel):
    id: str = "user_default"
    favorite_brands: List[str] = Field(default_factory=lambda: ["Apple", "ASUS", "Lenovo", "Sony", "Dell"])
    excluded_brands: List[str] = Field(default_factory=list)
    default_currency: str = "INR"
    max_budget_default: Optional[float] = None
    preferred_merchants: List[str] = Field(default_factory=lambda: ["Amazon", "Flipkart", "Croma", "BestBuy"])
    priorities: Dict[str, float] = Field(default_factory=lambda: {
        "performance": 0.35,
        "battery": 0.25,
        "build_quality": 0.20,
        "value": 0.20
    })
    saved_searches: List[Dict[str, Any]] = Field(default_factory=list)


class FinalReport(BaseModel):
    task_id: str
    goal: str
    parsed_constraints: Optional[RequirementConstraints] = None
    is_single_product_query: bool = False
    product_name: Optional[str] = None
    lowest_price: Optional[str] = None
    msrp_price: Optional[str] = None
    
    executive_summary: str
    key_findings: List[str] = Field(default_factory=list)
    
    # Winners Category
    best_overall_pick: Optional[ComparedProduct] = None
    best_value_pick: Optional[ComparedProduct] = None
    best_alternative_pick: Optional[ComparedProduct] = None
    
    # Side-by-Side Multi-Product Comparison
    compared_products: List[ComparedProduct] = Field(default_factory=list)
    comparison_matrix: Optional[ComparisonMatrix] = None
    
    # Single Product Specs & Deals
    specifications: List[ProductSpec] = Field(default_factory=list)
    best_buy_deals: List[ProductDeal] = Field(default_factory=list)
    active_offers: List[str] = Field(default_factory=list)
    review_analysis: Optional[ReviewAnalysis] = None

    conflicts_detected: List[str] = Field(default_factory=list)
    verified_sources: List[SourceRecord] = Field(default_factory=list)
    evidence_score: float = 92.0
    actionable_recommendations: List[str] = Field(default_factory=list)
    markdown_content: str = ""
    generated_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())


class TaskCreateRequest(BaseModel):
    goal: str
    template_id: Optional[str] = "smart_shopping"
    safety_level: SafetyLevel = SafetyLevel.BALANCED
    max_steps: int = 12
    llm_provider: Optional[str] = "heuristic"
    llm_model: Optional[str] = "default"
    api_key: Optional[str] = None
    multi_agent_mode: bool = True
    scoring_weights: Optional[ScoringWeights] = None
    currency: Optional[str] = "INR"
    permitted_sources: Optional[List[str]] = None


class TaskState(BaseModel):
    id: str
    goal: str
    template_id: str = "smart_shopping"
    status: TaskStatus = TaskStatus.IDLE
    safety_level: SafetyLevel = SafetyLevel.BALANCED
    max_steps: int = 12
    multi_agent_mode: bool = True
    llm_provider: str = "heuristic"
    llm_model: str = "default"
    scoring_weights: ScoringWeights = Field(default_factory=ScoringWeights)
    permitted_sources: List[str] = Field(default_factory=lambda: ["Amazon", "Flipkart", "Croma", "BestBuy", "Official Store"])
    
    # 12-Step Pipeline State
    parsed_constraints: Optional[RequirementConstraints] = None
    plan: List[PlanStep] = Field(default_factory=list)
    current_step_index: int = 0
    current_url: Optional[str] = None
    current_screenshot: Optional[str] = None
    
    discovered_products: List[Product] = Field(default_factory=list)
    filtered_products: List[Product] = Field(default_factory=list)
    ranked_products: List[Product] = Field(default_factory=list)
    
    sources: List[SourceRecord] = Field(default_factory=list)
    facts: List[Fact] = Field(default_factory=list)
    thought_logs: List[ThoughtLog] = Field(default_factory=list)
    pending_approval: Optional[ApprovalRequest] = None
    final_report: Optional[FinalReport] = None
    
    stats: Dict[str, Any] = Field(default_factory=lambda: {
        "pages_visited": 0,
        "searches_conducted": 0,
        "products_extracted": 0,
        "candidates_evaluated": 0,
        "facts_extracted": 0,
        "conflicts_flagged": 0,
        "actions_executed": 0,
        "duration_seconds": 0
    })
    
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    error_message: Optional[str] = None


class AgentSettings(BaseModel):
    openai_api_key: Optional[str] = ""
    gemini_api_key: Optional[str] = ""
    anthropic_api_key: Optional[str] = ""
    default_provider: str = "heuristic"
    default_model: str = "auto"
    safety_level: SafetyLevel = SafetyLevel.BALANCED
    headless_browser: bool = True
    max_search_results: int = 6
    enable_screenshots: bool = True
    scoring_weights: ScoringWeights = Field(default_factory=ScoringWeights)
    preferred_currency: str = "INR"
    permitted_sources: List[str] = Field(default_factory=lambda: ["Amazon", "Flipkart", "Croma", "BestBuy", "Official Store"])
