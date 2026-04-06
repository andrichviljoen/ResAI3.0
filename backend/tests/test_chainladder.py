from math import isclose

from backend.models.schemas import TriangleRequest
from backend.services.chainladder import run_chain_ladder


def sample_payload() -> TriangleRequest:
    return TriangleRequest(
        triangle_type="Paid",
        development_grain="Annual",
        origin_labels=["2019", "2020", "2021", "2022"],
        development_labels=["12", "24", "36", "48"],
        values=[
            [100, 150, 180, 190],
            [110, 160, 200, None],
            [120, 170, None, None],
            [130, None, None, None],
        ],
    )


def test_link_ratio_calculation():
    result = run_chain_ladder(sample_payload())
    assert isclose(result.link_ratio_table["12-24"][0], 1.5)
    assert isclose(result.link_ratio_table["24-36"][1], 1.25)


def test_selected_factor_calculation():
    result = run_chain_ladder(sample_payload())
    assert isclose(result.selected_factors["12-24"], (150 + 160 + 170) / (100 + 110 + 120))


def test_cdf_calculation():
    result = run_chain_ladder(sample_payload())
    assert result.cdf_table["48"] == 1.0
    assert result.cdf_table["12"] > result.cdf_table["24"] > result.cdf_table["36"]


def test_ultimate_and_reserve_calculation():
    result = run_chain_ladder(sample_payload())
    by_origin = {row.origin: row for row in result.by_origin}
    assert isclose(by_origin["2019"].ultimate, 190.0)
    assert isclose(by_origin["2019"].reserve, 0.0)
    assert result.totals["ultimate"] >= result.totals["latest"]
