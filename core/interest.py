"""Decimal calculations for one lump sum, no further cash flows, tax or fees."""
import json
import sys
from decimal import Decimal, InvalidOperation, ROUND_HALF_UP, localcontext


def number(value, low, high):
    try:
        result = Decimal(str(value))
    except InvalidOperation as exc:
        raise ValueError("Invalid decimal") from exc
    if not result.is_finite() or not low <= result <= high:
        raise ValueError("Outside the supported illustration range")
    return result


def money(value):
    return str(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def calculate_interest(principal, annual_rate, inflation=0, years=1,
                       compounds_per_year=1, index_returns=None):
    """Rates in percent. One total return per year for a matching index path."""
    if type(years) is not int or not 1 <= years <= 60:
        raise ValueError("Use 1 to 60 full years")
    if type(compounds_per_year) is not int or compounds_per_year not in (1, 4, 12, 365):
        raise ValueError("Unsupported compounding frequency")
    with localcontext() as ctx:
        ctx.prec = 80
        start = number(principal, Decimal("0.01"), 10**12)
        rate = number(annual_rate, 0, 100) / 100
        prices = (1 + number(inflation, -50, 100) / 100) ** years
        n = compounds_per_year
        end = start * (1 + rate / n) ** (years * n)
        result = dict(interest=money(end - start), balance=money(end),
                      purchasing_power=money(end / prices),
                      real_change=money(end / prices - start))
        if index_returns is not None:
            if not isinstance(index_returns, list) or len(index_returns) != years:
                raise ValueError("Provide one index return for each year")
            value = start
            for change in index_returns:
                value *= 1 + number(change, -100, 200) / 100
            result.update(index_balance=money(value), index_gain=money(value - start),
                          index_purchasing_power=money(value / prices))
        return result


if __name__ == "__main__":
    print(json.dumps(calculate_interest(**json.loads(sys.argv[1]))))
