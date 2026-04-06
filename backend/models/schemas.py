"""Pydantic schemas for reserving API."""

from __future__ import annotations

from typing import Dict, List, Optional

from pydantic import BaseModel, Field, field_validator


class TriangleRequest(BaseModel):
    """Triangle payload used for validation and chain ladder calculations."""

    triangle_type: str = Field(pattern="^(Paid|Incurred)$")
    development_grain: str = Field(pattern="^(Annual|Quarterly|Monthly)$")
    data_format: str = Field(default="Cumulative", pattern="^Cumulative$")
    currency_label: Optional[str] = None
    number_format: Optional[str] = None
    allow_decreasing: bool = False
    origin_labels: List[str]
    development_labels: List[str]
    values: List[List[Optional[float]]]

    @field_validator("origin_labels", "development_labels")
    @classmethod
    def non_empty_labels(cls, labels: List[str]) -> List[str]:
        if not labels:
            raise ValueError("Labels cannot be empty.")
        cleaned = [str(label).strip() for label in labels]
        if any(not value for value in cleaned):
            raise ValueError("Labels cannot contain blanks.")
        return cleaned


class ValidationResponse(BaseModel):
    valid: bool
    errors: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)


class OriginResult(BaseModel):
    origin: str
    latest_age: str
    latest_value: float
    cdf_to_ultimate: float
    ultimate: float
    reserve: float


class ChainLadderResponse(BaseModel):
    validation: ValidationResponse
    link_ratio_table: Dict[str, List[Optional[float]]]
    selected_factors: Dict[str, float]
    cdf_table: Dict[str, float]
    by_origin: List[OriginResult]
    totals: Dict[str, float]


class ExampleTriangleResponse(BaseModel):
    payload: TriangleRequest
