"""COROS activity pagination. Never log activity payloads or tokens."""

PAGE_SIZE = 20


def read_page(response, number):
    data = response.get("data")
    result = response.get("result")
    if result is not None and str(result) not in ("0", "0000", "200"):
        raise RuntimeError(f"COROS rejected activity request on page {number}")
    if not isinstance(data, dict):
        raise RuntimeError(f"Missing COROS page data on page {number}")
    rows = data.get("dataList")
    pages = data.get("totalPage")
    last = int(pages) if str(pages).isdigit() and int(pages) > 0 else None
    if rows is None and number > 1 and (last is None or number > last):
        return [], True
    if not isinstance(rows, list) or (
        not rows and (number == 1 or last and number <= last)
    ):
        raise RuntimeError(f"Invalid COROS activity list on page {number}")
    return rows, number >= last if last else len(rows) < PAGE_SIZE
