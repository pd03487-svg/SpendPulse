from app.models.schemas import ScoringWeights


DEFAULT_SCORING_WEIGHTS = ScoringWeights(
    requirement_match=0.40,
    value_price=0.25,
    technical_specs=0.20,
    review_signal=0.10,
    availability=0.05
)


def normalize_weights(weights: ScoringWeights) -> ScoringWeights:
    """Ensure sum of weights equals 1.0."""
    total = (
        weights.requirement_match +
        weights.value_price +
        weights.technical_specs +
        weights.review_signal +
        weights.availability
    )
    if total <= 0:
        return DEFAULT_SCORING_WEIGHTS

    return ScoringWeights(
        requirement_match=weights.requirement_match / total,
        value_price=weights.value_price / total,
        technical_specs=weights.technical_specs / total,
        review_signal=weights.review_signal / total,
        availability=weights.availability / total
    )
