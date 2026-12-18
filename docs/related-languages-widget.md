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

## Phoneme inventories compared (PHOIBLE)

The Data Sources page (`/data-sources`, under **Input databases**) cites the online
database using PHOIBLE's requested citation at the date of access. The workbook cites
the 2019 release; the website citation year is not a new inventory release.

Jingyi's Phonological Inventory Overlap table
derives comparisons from Steven Moran and Daniel McCloy (eds.), [PHOIBLE 2.0](https://phoible.org/)
(2019). Each value is the size of the intersection of two phoneme sets divided by the size of
their union. Where several inventories exist, the workbook averages across inventory combinations.
LangNav preserves that supplied number (0–1); it does not recompute, rank, or threshold it.

**Status:** no production TSV is included or requested at runtime. The PHOIBLE website lists
[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/); the development repository's
[data license](https://github.com/phoible/dev/blob/master/LICENSE-DATA) lists CC BY 4.0.
Neither establishes the terms of Jingyi's prepared table. Confirm the inventory release used,
the applicable terms, permission to redistribute the derived rows, and the requested credit
before importing them.

### Import after permission

1. Add one UTF-8 TSV at `public/data/tc/phoneme_inventory_overlap.tsv`. Use the existing
   metadata convention: one `#key<TAB>value` line per field above the header. Use `#name`,
   `#url`, `#documentName`, and `#notes` to identify the prepared table, cite the original
   inventory source and version, and record attribution, license links and derivation. Metadata
   is for provenance; the loader skips these lines rather than treating them as measurements.
2. Use the literal header `Glottocode A<TAB>Glottocode B<TAB>Jaccard` (actual tab characters).
   Copy the two source Glottocodes and the supplied decimal value from each observation,
   preserving dialect granularity and source row order. Do not add ISO columns.
3. Register `loadPhonemeInventoryOverlap(dataContext.getLanguage)` in the supplemental load
   alongside technology support, after the core language dictionary exists. The loader uses
   the existing lookup for both endpoints. One observation is indexed from each language by
   its partner's canonical ID; a reverse or repeated row does not add another card.
4. Reconcile source rows with loader counts on a fresh application data context. Count unique
   resolved entities and unordered displayable pairs. Missing/invalid measurements, unresolved
   endpoints, self-comparisons and duplicate rows are not indexed. Both unresolved-endpoint
   counts can include the same row. Investigate conflicting measurements rather than treating
   them as exact duplicates. Document deferred rows and reasons before publication.

The group lists measured partners without a cutoff: a comparison is not a finding of high
similarity or mutual intelligibility. Scores are not displayed. A partner supported by both
sources appears once in each labeled context but only once in the section count. The entire
section is hidden when neither source supplies a partner. Only synthetic comparison rows have
been tested; production resolution counts and a research-data demo await the authorized import.
