"""Offline checks from the 5 July 2024 and 1 January 2027 exchange reports."""

from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
import zipfile

from scripts.prices import BENCHMARKS, read_day


class ClosingReports(unittest.TestCase):
    NEW = "2027-01-01"
    CATALOGUE = {
        "AADHARHFC": {"ticker": "AADHARHFC", "isin": "INE883F01010"},
        "ETERNAL": {"ticker": "ETERNAL", "isin": "INE758T01015"},
    }
    # Trimmed, reordered UDiFF columns. The three prices are all different.
    HEADER = "ISIN,TradDt,TckrSymb,SctySrs,LastPric,ClsPric,PrvsClsgPric,SttlmPric\n"
    RECORD = "INE883F01010,2027-01-01,AADHARHFC,EQ,401.95,401.75,397.40,401.73\n"

    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.report(self.NEW, self.HEADER + self.RECORD)
        self.bench(self.NEW, [25275.5, 23613.1, 22262.35])

    def report(self, day, text):
        with zipfile.ZipFile(self.folder / f"{day}.zip", "w") as z:
            z.writestr("bhav.csv", text)

    def bench(self, day, values):
        date = "-".join(reversed(day.split("-")))
        path = self.folder / f"{day}.csv"
        path.write_text(
            "Index Name,Index Date,Closing Index Value\n"
            + "".join(f"{n},{date},{v}\n" for n, v in zip(BENCHMARKS, values))
        )
        return path

    def test_exchange_close_not_last_trade_or_settlement(self):
        stocks, indices = read_day(self.folder, self.NEW, self.CATALOGUE)
        self.assertEqual(stocks["AADHARHFC"], [401.75, 397.4])
        self.assertEqual(indices["Nifty 500"], 23613.1)

    def test_legacy_symbol_and_close(self):
        day = "2024-07-05"
        self.report(
            day,
            "SYMBOL,SERIES,CLOSE,LAST,PREVCLOSE,TIMESTAMP,ISIN\n"
            "ZOMATO,EQ,207.57,207.80,207.44,05-JUL-2024,INE758T01015\n",
        )
        self.bench(day, [24323.85, 22987.65, 21352.5])
        stocks, _ = read_day(self.folder, day, self.CATALOGUE)
        self.assertEqual(stocks["ETERNAL"], [207.57, 207.44])

    def test_malformed_reports_rejected(self):
        valid = self.HEADER + self.RECORD
        for content in (
            valid + self.RECORD,
            valid.replace("ClsPric", "NoPrice"),
            valid.replace("LastPric", "ClsPric"),
            valid.replace("401.75", "NaN"),
            valid.replace(self.NEW, "2026-12-31"),
            valid.replace("INE883F01010", "INE758T01015"),
        ):
            with self.subTest(content=content):
                self.report(self.NEW, content)
                with self.assertRaises(ValueError):
                    read_day(self.folder, self.NEW, self.CATALOGUE)

    def test_missing_or_duplicate_benchmark_rejected(self):
        self.bench(self.NEW, [25275.5, 23613.1])
        with self.assertRaises(ValueError):
            read_day(self.folder, self.NEW, self.CATALOGUE)
        path = self.bench(self.NEW, [25275.5, 23613.1, 22262.35])
        with path.open("a") as f:
            f.write("Nifty 50,01-01-2027,25275.5\n")
        with self.assertRaises(ValueError):
            read_day(self.folder, self.NEW, self.CATALOGUE)


if __name__ == "__main__":
    unittest.main()
