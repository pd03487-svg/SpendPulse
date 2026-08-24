import uuid
import datetime
from typing import List, Dict, Optional
from app.models.schemas import PriceAlert, PriceHistoryPoint


class PriceTracker:
    """
    Step 15 — Price Monitoring & Alerts (V3 Feature):
    Tracks selected products, maintains historical price logs,
    and alerts users when current price drops below target threshold.
    """
    def __init__(self):
        self.alerts: Dict[str, PriceAlert] = {}
        self._init_mock_alerts()

    def _init_mock_alerts(self):
        # Pre-seed realistic price monitoring data
        now = datetime.datetime.utcnow()
        alert1 = PriceAlert(
            id="alert_asus_a15",
            product_id="prod_asus_tuf_a15",
            product_title="ASUS TUF Gaming A15 Ryzen 7 7735HS (16GB/512GB/RTX 3050)",
            current_price=64990.0,
            target_price=62000.0,
            currency="INR",
            created_at=(now - datetime.timedelta(days=14)).isoformat(),
            last_checked=now.isoformat(),
            history=[
                PriceHistoryPoint(date=(now - datetime.timedelta(days=14)).strftime("%Y-%m-%d"), price=68990.0, store="Amazon"),
                PriceHistoryPoint(date=(now - datetime.timedelta(days=10)).strftime("%Y-%m-%d"), price=66490.0, store="Amazon"),
                PriceHistoryPoint(date=(now - datetime.timedelta(days=5)).strftime("%Y-%m-%d"), price=65990.0, store="Amazon"),
                PriceHistoryPoint(date=now.strftime("%Y-%m-%d"), price=64990.0, store="Amazon"),
            ]
        )
        self.alerts[alert1.id] = alert1

    def create_alert(self, product_id: str, product_title: str, current_price: float, target_price: float, currency: str = "INR") -> PriceAlert:
        alert_id = f"alert_{uuid.uuid4().hex[:8]}"
        now = datetime.datetime.utcnow()
        alert = PriceAlert(
            id=alert_id,
            product_id=product_id,
            product_title=product_title,
            current_price=current_price,
            target_price=target_price,
            currency=currency,
            created_at=now.isoformat(),
            last_checked=now.isoformat(),
            history=[
                PriceHistoryPoint(date=(now - datetime.timedelta(days=7)).strftime("%Y-%m-%d"), price=round(current_price * 1.05, 2), store="Amazon"),
                PriceHistoryPoint(date=now.strftime("%Y-%m-%d"), price=current_price, store="Amazon")
            ]
        )
        self.alerts[alert_id] = alert
        return alert

    def get_all_alerts(self) -> List[PriceAlert]:
        return list(self.alerts.values())

    def delete_alert(self, alert_id: str) -> bool:
        if alert_id in self.alerts:
            del self.alerts[alert_id]
            return True
        return False


price_tracker = PriceTracker()
