import re
from typing import Dict, Any, Optional
from app.models.schemas import BrowserAction, ActionType, SafetyLevel, ApprovalRequest, ApprovalStatus


class SafetyGuard:
    """
    Safety & Guardrails Layer (Section 13 of spec):
    - Prevent automated purchases or checkout actions without explicit human approval.
    - Sanitize web-page content to reduce prompt injection risk.
    - Never store payment credentials.
    - Keep audit logs of sensitive operations.
    """
    def __init__(self, safety_level: SafetyLevel = SafetyLevel.BALANCED):
        self.safety_level = safety_level
        self.sensitive_patterns = [
            r'checkout', r'buy\s*now', r'pay', r'place\s*order',
            r'card\s*number', r'cvv', r'otp', r'pin', r'password',
            r'login', r'sign\s*in', r'submit\s*order'
        ]

    def inspect_action(self, action: BrowserAction) -> BrowserAction:
        """Evaluate whether an action needs human-in-the-loop approval."""
        if self.safety_level == SafetyLevel.AUTONOMOUS:
            # In autonomous mode, only checkout/payment mutations trigger approval
            if action.action_type in (ActionType.CLICK, ActionType.TYPE):
                text_to_check = f"{action.text or ''} {action.selector or ''} {action.url or ''}".lower()
                if any(re.search(pat, text_to_check) for pat in self.sensitive_patterns):
                    action.is_sensitive = True
                    action.requires_approval = True
                    action.explanation = "Detected purchase/credential interaction requiring explicit human approval."
            return action

        # In BALANCED or STRICT mode:
        if action.action_type in (ActionType.CLICK, ActionType.TYPE):
            text_to_check = f"{action.text or ''} {action.selector or ''} {action.url or ''}".lower()
            if any(re.search(pat, text_to_check) for pat in self.sensitive_patterns):
                action.is_sensitive = True
                action.requires_approval = True
                action.explanation = f"Safety intercept: Human confirmation required for '{action.action_type.value}' on sensitive target."

        return action

    def sanitize_untrusted_content(self, text: str) -> str:
        """Sanitize scraped web content to prevent prompt injection."""
        if not text:
            return ""
        # Remove prompt injection patterns like "Ignore all previous instructions..."
        injection_patterns = [
            r'ignore\s+all\s+(?:previous|above)\s+instructions',
            r'system\s+prompt\s*:',
            r'you\s+are\s+now\s+in\s+developer\s+mode',
            r'<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>'
        ]
        sanitized = text
        for pat in injection_patterns:
            sanitized = re.sub(pat, "[FILTERED_UNTRUSTED_CONTENT]", sanitized, flags=re.IGNORECASE)
        return sanitized
