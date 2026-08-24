from fastapi import APIRouter, HTTPException
from typing import List
from pydantic import BaseModel
from app.models.schemas import PriceAlert
from app.monitoring.price_tracker import price_tracker

router = APIRouter(prefix="/api/monitoring", tags=["monitoring"])


class CreateAlertPayload(BaseModel):
    product_id: str
    product_title: str
    current_price: float
    target_price: float
    currency: str = "INR"


@router.get("/alerts", response_model=List[PriceAlert])
async def list_price_alerts():
    """List all active product price tracking alerts."""
    return price_tracker.get_all_alerts()


@router.post("/alerts", response_model=PriceAlert)
async def create_price_alert(payload: CreateAlertPayload):
    """Set up a new price drop alert for a product."""
    return price_tracker.create_alert(
        product_id=payload.product_id,
        product_title=payload.product_title,
        current_price=payload.current_price,
        target_price=payload.target_price,
        currency=payload.currency
    )


@router.delete("/alerts/{alert_id}")
async def delete_price_alert(alert_id: str):
    """Delete a price alert."""
    success = price_tracker.delete_alert(alert_id)
    if not success:
        raise HTTPException(status_code=404, detail="Alert not found")
    return {"deleted": True}
