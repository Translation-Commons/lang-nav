"""Check prepared comparison values against a locally supplied PHOIBLE 2.0 CSV."""

import argparse
import csv
from collections import defaultdict
from itertools import product
from statistics import mean


def read_inventories(rows):
    inventories = defaultdict(lambda: defaultdict(set))
    for row in rows:
        code, inventory, phoneme = (row[key] for key in ("Glottocode", "InventoryID", "Phoneme"))
        if code and inventory and phoneme:
            inventories[code][inventory].add(phoneme)
    return inventories


def overlap(first, second):
    scores = [
        len(a & b) / len(a | b)
        for a, b in product(first, second)
        if a and b
    ]
    return mean(scores) if scores else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inventories", help="PHOIBLE data/phoible.csv")
    parser.add_argument("comparisons", help="LangNav phoneme_inventory_overlap.tsv")
    args = parser.parse_args()
    with open(args.inventories, encoding="utf-8-sig", newline="") as source:
        inventories = read_inventories(csv.DictReader(source))
    print("Glottocode A\tGlottocode B\tPrepared\tCalculated")
    with open(args.comparisons, encoding="utf-8", newline="") as source:
        rows = csv.DictReader((line for line in source if not line.startswith("#")), delimiter="\t")
        for row in rows:
            a, b = row["Glottocode A"], row["Glottocode B"]
            score = overlap(inventories.get(a, {}).values(), inventories.get(b, {}).values())
            print(a, b, row["Jaccard"], score if score is not None else "NA", sep="\t")


if __name__ == "__main__":
    main()
