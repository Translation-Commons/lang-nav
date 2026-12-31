# Related Languages widget

## Design

The first widget uses the existing `LanguageData.CLDR.languageMatch` records loaded from CLDR's
`written-new` language matching data. Each record is an outgoing fallback relationship from the
current language (`desired`) to a supported language (`supported`). The existing CLDR lookup
resolves the supported identifier to a LangNav language entity; unresolved records are omitted.

```mermaid
erDiagram
    LANGUAGE ||--o{ LANGUAGE_MATCH : desired
    LANGUAGE_MATCH }o--|| LANGUAGE : supported
```

## PHOIBLE phoneme inventory comparisons

The [comparison TSV](../public/data/tc/phoneme_inventory_overlap.tsv) contains derived
measurements, not phoneme inventories. The underlying source is Moran & McCloy (eds.),
[PHOIBLE 2.0 (2019)](https://github.com/phoible/dev/releases/tag/v2.0). The Data Sources
page cites the online database separately.

**Measurement.** For one pair of inventories, Jaccard similarity is the number of shared
phoneme symbols divided by the number of distinct symbols in their union. Zero means no
shared symbols; one means identical sets. For languages with several inventories, the
documented comparison averages the scores for all cross-language inventory combinations.
Different transcriptions can affect overlap.

**Loading and display.** Each row contains `Glottocode A`, `Glottocode B`, and the supplied
`Jaccard` decimal, separated by tabs. Lines starting with `#` carry source metadata.
Supplemental loading resolves each endpoint with `getLanguage` after core data loads.
Both endpoints index the same observation by the partner's canonical ID. Missing, invalid,
unresolved, self, duplicate and conflicting rows do not create additional observations.

In Related Languages, MiniCardList shows measured partners without a cutoff, ranking or
numeric score. A comparison does not imply high similarity or mutual intelligibility.
CLDR fallbacks remain directional and separate: a partner in both groups counts only once
in the section total. Empty groups are hidden.

All 295 rows resolve to distinct unordered pairs across 30 LangNav entities. To inspect the
result, run `npm run dev` and open `/explore?view=Details&cmpID=cmn` (Mandarin Chinese).
Under **Related Languages**, select Cantonese; its full details are at
`/explore?view=Details&cmpID=cant1236`. This is the measured variety, not the broader
Yue language. Cebuano (`cmpID=ceb`) shows the outgoing Filipino CLDR fallback without a
PHOIBLE group. The database citation is under **Input databases** at `/data-sources`.

### Check the derivation

Download [the tagged inventory CSV](https://raw.githubusercontent.com/phoible/dev/v2.0/data/phoible.csv)
outside the checkout. From the repository root, run:

```sh
python scripts/compare_phoible.py /path/to/phoible.csv public/data/tc/phoneme_inventory_overlap.tsv
```

This offline reference prints both values for each pair in TSV order. It uses exact
`Phoneme` strings, deduplicated within each `InventoryID` for a `Glottocode`, without
category filters or symbol normalization. Every nonempty inventory combination has equal
weight. A missing inventory yields `NA`, not zero.

Of 295 prepared pairs, 258 have both Glottocodes in the tagged inputs. None of those
reference values is numerically identical before rounding; 120 agree within 0.00005
(four-decimal rounding tolerance), 138 differ by more, and the largest absolute difference
is 0.338108. The other 37 cannot be calculated by exact Glottocode. The original inventory
selections and preprocessing for the discrepant pairs are not established. This is a
cross-check, not an exact reconstruction; it does not overwrite the supplied measurements.
