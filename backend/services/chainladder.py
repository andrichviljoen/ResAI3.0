"""Basic chain ladder calculations."""

from __future__ import annotations

from typing import Dict, List, Optional, Tuple

import numpy as np
import pandas as pd

from backend.models.schemas import ChainLadderResponse, OriginResult, TriangleRequest
from backend.services.validation import validate_triangle


def _build_triangle_df(payload: TriangleRequest) -> pd.DataFrame:
    return pd.DataFrame(payload.values, index=payload.origin_labels, columns=payload.development_labels)


def _calculate_link_ratios(df: pd.DataFrame) -> Tuple[Dict[str, List[Optional[float]]], Dict[str, float]]:
    link_ratio_table: Dict[str, List[Optional[float]]] = {}
    selected_factors: Dict[str, float] = {}

    for idx in range(len(df.columns) - 1):
        age = str(df.columns[idx])
        next_age = str(df.columns[idx + 1])

        curr_col = df.iloc[:, idx]
        next_col = df.iloc[:, idx + 1]

        mask = curr_col.notna() & next_col.notna() & (curr_col != 0)
        ratios = np.where(mask, next_col / curr_col, np.nan)
        link_ratio_table[f"{age}-{next_age}"] = [None if np.isnan(v) else float(v) for v in ratios]

        if mask.any():
            selected = float(next_col[mask].sum() / curr_col[mask].sum())
        else:
            selected = 1.0
        selected_factors[f"{age}-{next_age}"] = selected

    return link_ratio_table, selected_factors


def _calculate_cdfs(selected_factors: Dict[str, float], development_labels: List[str]) -> Dict[str, float]:
    cdf: Dict[str, float] = {}
    dev_pairs = [f"{development_labels[i]}-{development_labels[i + 1]}" for i in range(len(development_labels) - 1)]

    running = 1.0
    cdf[development_labels[-1]] = 1.0
    for pair_idx in range(len(dev_pairs) - 1, -1, -1):
        running *= selected_factors[dev_pairs[pair_idx]]
        cdf[development_labels[pair_idx]] = float(running)

    return cdf


def run_chain_ladder(payload: TriangleRequest) -> ChainLadderResponse:
    """Run basic volume-weighted chain ladder and return detailed outputs."""
    validation = validate_triangle(payload)
    if not validation.valid:
        return ChainLadderResponse(
            validation=validation,
            link_ratio_table={},
            selected_factors={},
            cdf_table={},
            by_origin=[],
            totals={"latest": 0.0, "ultimate": 0.0, "reserve": 0.0},
        )

    df = _build_triangle_df(payload)
    link_ratio_table, selected_factors = _calculate_link_ratios(df)
    cdf_table = _calculate_cdfs(selected_factors, payload.development_labels)

    by_origin: List[OriginResult] = []
    latest_total = 0.0
    ultimate_total = 0.0

    for origin in payload.origin_labels:
        row = df.loc[origin]
        observed = row.dropna()
        latest_age = str(observed.index[-1])
        latest_value = float(observed.iloc[-1])
        cdf_to_ultimate = float(cdf_table[latest_age])
        ultimate = latest_value * cdf_to_ultimate
        reserve = ultimate - latest_value

        by_origin.append(
            OriginResult(
                origin=origin,
                latest_age=latest_age,
                latest_value=latest_value,
                cdf_to_ultimate=cdf_to_ultimate,
                ultimate=ultimate,
                reserve=reserve,
            )
        )
        latest_total += latest_value
        ultimate_total += ultimate

    totals = {
        "latest": float(latest_total),
        "ultimate": float(ultimate_total),
        "reserve": float(ultimate_total - latest_total),
    }

    if totals["reserve"] < 0:
        validation.warnings.append(
            "Total reserve is negative. Check triangle quality and selected factors."
        )

    return ChainLadderResponse(
        validation=validation,
        link_ratio_table=link_ratio_table,
        selected_factors=selected_factors,
        cdf_table=cdf_table,
        by_origin=by_origin,
        totals=totals,
    )
