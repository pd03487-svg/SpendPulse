from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.models.schemas import Product, RequirementConstraints
from app.agent.parser import RequirementParser
from app.search.multi_search import multi_search
from app.scoring.scoring_engine import scoring_engine
from app.config import settings

router = APIRouter(prefix="/api/products", tags=["products"])
parser = RequirementParser()


@router.get("/search")
async def quick_product_search(
    query: str = Query(..., description="Natural language search query e.g. laptop under 70000 16GB RAM"),
    category: Optional[str] = None
):
    """Direct product discovery and scoring endpoint without long-running task."""
    constraints = await parser.parse_requirements(query)
    if category:
        constraints.category = category

    products, sources = await multi_search.discover_products(query, constraints, settings.default_sources)
    surviving, rejected = scoring_engine.filter_and_score_products(products, constraints)
    
    return {
        "query": query,
        "parsed_constraints": constraints,
        "total_discovered": len(products),
        "total_qualified": len(surviving),
        "products": surviving,
        "rejected": rejected,
        "sources": sources
    }
