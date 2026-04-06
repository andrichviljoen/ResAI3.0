"""Validation service for triangle payloads."""

from __future__ import annotations

from typing import List

from backend.models.schemas import TriangleRequest, ValidationResponse


def validate_triangle(payload: TriangleRequest) -> ValidationResponse:
    """Validate a cumulative triangle and return user-friendly errors/warnings."""
    errors: List[str] = []
    warnings: List[str] = []

    n_origin = len(payload.origin_labels)
    n_dev = len(payload.development_labels)

    if len(set(payload.origin_labels)) != n_origin:
        errors.append("Duplicate origin labels are not allowed.")
    if len(set(payload.development_labels)) != n_dev:
        errors.append("Duplicate development labels are not allowed.")

    if len(payload.values) != n_origin:
        errors.append("Triangle row count must match origin label count.")
    else:
        for row_idx, row in enumerate(payload.values):
            if len(row) != n_dev:
                errors.append(
                    f"Row {payload.origin_labels[row_idx]} must contain {n_dev} development cells."
                )
                continue

            observed = [value for value in row if value is not None]
            if observed and any(value < 0 for value in observed):
                warnings.append(
                    f"Origin {payload.origin_labels[row_idx]} contains negative observed values."
                )

            for col_idx, value in enumerate(row):
                if value is None:
                    continue
                if not isinstance(value, (int, float)):
                    errors.append(
                        f"Cell ({payload.origin_labels[row_idx]}, {payload.development_labels[col_idx]}) must be numeric or blank."
                    )

            if not payload.allow_decreasing:
                prev = None
                for col_idx, value in enumerate(row):
                    if value is None:
                        continue
                    if prev is not None and value < prev:
                        errors.append(
                            "Cumulative values cannot decrease across development "
                            f"for origin {payload.origin_labels[row_idx]} (at {payload.development_labels[col_idx]})."
                        )
                    prev = value

    if all(all(cell is None for cell in row) for row in payload.values):
        errors.append("Triangle must contain at least one observed value.")

    return ValidationResponse(valid=not errors, errors=errors, warnings=warnings)
