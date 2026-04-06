"""Formatting helpers for export-friendly outputs."""

from __future__ import annotations

from typing import Optional


def format_number(value: Optional[float], decimals: int = 2) -> str:
    """Format nullable numeric values for display."""
    if value is None:
        return ""
    return f"{value:,.{decimals}f}"
