"""API routes for reserving endpoints."""

from fastapi import APIRouter

from backend.models.schemas import ChainLadderResponse, ExampleTriangleResponse, TriangleRequest, ValidationResponse
from backend.services.chainladder import run_chain_ladder
from backend.services.example_data import get_example_triangle
from backend.services.validation import validate_triangle

router = APIRouter()


@router.get("/health")
def health() -> dict:
    return {"status": "ok"}


@router.post("/example-triangle", response_model=ExampleTriangleResponse)
def example_triangle() -> ExampleTriangleResponse:
    return ExampleTriangleResponse(payload=get_example_triangle())


@router.post("/validate-triangle", response_model=ValidationResponse)
def validate(payload: TriangleRequest) -> ValidationResponse:
    return validate_triangle(payload)


@router.post("/run-chainladder", response_model=ChainLadderResponse)
def run(payload: TriangleRequest) -> ChainLadderResponse:
    return run_chain_ladder(payload)
