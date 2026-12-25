import unittest
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from compare_phoible import main, overlap, read_inventories


class InventoryComparisonTest(unittest.TestCase):
    def test_inventory_sets_and_mean(self):
        rows = [
            {"Glottocode": "a", "InventoryID": "1", "Phoneme": p}
            for p in ["p", "t", "k", "p"]
        ]
        rows.append({"Glottocode": "a", "InventoryID": "2", "Phoneme": "z"})
        a = read_inventories(rows)["a"]
        b = [{"p", "t", "m"}]
        self.assertEqual(overlap([a["1"]], b), 0.5)
        self.assertEqual(overlap(a.values(), b), 0.25)
        self.assertEqual(overlap(b, a.values()), 0.25)

    def test_boundaries(self):
        self.assertEqual(overlap([{"p"}], [{"p"}]), 1)
        self.assertEqual(overlap([{"p"}], [{"m"}]), 0)
        self.assertIsNone(overlap([], [{"p"}]))
        self.assertIsNone(overlap([set()], [set()]))

    def test_report_preserves_pair_order_identifiers_and_missing_values(self):
        with TemporaryDirectory() as directory:
            inventories = Path(directory, "test.csv")
            inventories.write_text("Glottocode,InventoryID,Phoneme\nb,1,k\na,2,k\n")
            pairs = Path(directory, "pairs.tsv")
            pairs.write_text("#name\tFixture\nGlottocode A\tGlottocode B\tJaccard\nb\ta\t1.00\na\tc\t0\n")
            with patch("sys.argv", ["compare_phoible", str(inventories), str(pairs)]):
                for _ in range(2):
                    with redirect_stdout(StringIO()) as report:
                        main()
                    self.assertEqual(report.getvalue().splitlines()[1:], ["b\ta\t1.00\t1.0", "a\tc\t0\tNA"])
