"""Example data service."""

from backend.models.schemas import TriangleRequest


def get_example_triangle() -> TriangleRequest:
    """Return a default cumulative triangle payload."""
    return TriangleRequest(
        triangle_type="Paid",
        development_grain="Annual",
        data_format="Cumulative",
        currency_label="USD",
        number_format="en-US",
        origin_labels=["2019", "2020", "2021", "2022"],
        development_labels=["12", "24", "36", "48"],
        values=[
            [100.0, 150.0, 180.0, 190.0],
            [110.0, 160.0, 200.0, None],
            [120.0, 170.0, None, None],
            [130.0, None, None, None],
        ],
    )
