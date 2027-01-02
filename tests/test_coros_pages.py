import unittest

from run_page.coros_pages import read_page


class TestCorosPages(unittest.TestCase):
    def test_short_page_ends_without_extra_request(self):
        full = {"data": {"dataList": list(range(20))}}
        short = {"data": {"dataList": list(range(19))}}
        self.assertFalse(read_page(full, 40)[1])
        self.assertTrue(read_page(short, 41)[1])

    def test_full_last_page(self):
        for body in ({}, {"dataList": None}, {"dataList": []}):
            self.assertEqual(read_page({"data": body}, 42), ([], True))

    def test_metadata(self):
        body = {"data": {"dataList": [1], "totalPage": "41"}}
        self.assertFalse(read_page(body, 40)[1])
        self.assertTrue(read_page(body, 41)[1])

    def test_failures(self):
        with self.assertRaises(TypeError):
            read_page({"data": None}, 42)
        for response, number in [
            ({"data": {}}, 1),
            ({"data": {"dataList": []}}, 1),
            ({"result": "401", "data": {}}, 42),
            ({"data": {"dataList": "invalid"}}, 42),
            ({"data": {"totalPage": 45}}, 42),
        ]:
            with self.assertRaises(RuntimeError):
                read_page(response, number)
