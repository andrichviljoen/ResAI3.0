from backend.models.schemas import TriangleRequest
from backend.services.validation import validate_triangle


def test_duplicate_labels_validation_error():
    payload = TriangleRequest(
        triangle_type="Paid",
        development_grain="Annual",
        origin_labels=["2020", "2020"],
        development_labels=["12", "24"],
        values=[[100, 120], [130, None]],
    )
    result = validate_triangle(payload)
    assert not result.valid
    assert any("Duplicate origin" in msg for msg in result.errors)


def test_decreasing_cumulative_validation_error():
    payload = TriangleRequest(
        triangle_type="Paid",
        development_grain="Annual",
        origin_labels=["2020"],
        development_labels=["12", "24", "36"],
        values=[[100, 90, 120]],
    )
    result = validate_triangle(payload)
    assert not result.valid
    assert any("cannot decrease" in msg for msg in result.errors)
