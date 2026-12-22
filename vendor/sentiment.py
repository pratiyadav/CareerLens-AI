def _classify_label(compound: float) -> str:
    """Classify sentiment label from a compound score."""
    if compound >= 0.05:
        return 'positive'
    elif compound <= -0.05:
        return 'negative'
    return 'neutral'
