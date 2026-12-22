# Related Languages widget

## ASJP lexical distance comparisons

LangNav includes the complete four-language Kartvelian subset of the published
[Jäger (2018) distance matrix](https://doi.org/10.17605/OSF.IO/CUFV7), licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cite Gerhard Jäger,
[Global-scale phylogenetic linguistic inference from lexical resources](https://doi.org/10.1038/sdata.2018.189),
Scientific Data 5, 180189 (2018). This is Jäger's published ASJP v17-based PMI distance,
not LDND or a recalculation of the research workbook.

To reproduce the TSV, select the `Krt` entries from `pmiPipeline/dataset.tab` in the data
deposit that appear in `pmiPipeline/pmiWorld.csv`. These are GEORGIAN, LAZ, MINGRELIAN,
and SVAN. Use their source ISO 639-3 identifiers (`kat`, `lzz`, `xmf`, `sva`).
Check the matrix values agree in both directions, then retain one cell per unordered pair
and omit the diagonal. The [TSV](../public/data/tc/asjp_lexical_distance.tsv)
keeps the original decimals and uses `#key<TAB>value` provenance lines.

The PMI-based word-list distance is on a 0–1 scale; smaller values indicate less
lexical dissimilarity under the study's method. A comparison is not evidence of mutual
intelligibility. Supplemental loading uses `getLanguage()` on both endpoints and
indexes the same observation in each entity. The widget renders a separate ASJP group,
without scores, ranking, or a cutoff. The section count uses unique language IDs.

All six source rows loaded in the browser and resolved to six unordered pairs across
four entities, with all three partners visible from each language. No rows were invalid,
missing, unresolved, duplicates, conflicts, self-comparisons, or deferred.

Run `npm run dev`, then open
`/details?id=kat#details-Related%20Languages` for Georgian
or the same route with `id=lzz` for Laz. The citation is under **Input databases**
on `/data-sources`.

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

This is intentionally not a general relationship or proximity model. CLDR matching is a fallback
signal, not a measurement of mutual intelligibility, and this widget does not infer reverse
relationships or import the language-proximity research dimensions. Future evidence can be added
beside `languageMatch` without changing the card-list integration.

## UI sketch

```text
Language Details
----------------
Dialects
[existing dialect mini cards]

Related Languages (CLDR match count)
[related language mini card] [related language mini card]
```

Languages with no resolved outgoing CLDR matches do not render this section, preserving the
distinction between missing relationship data and a claim that no related languages exist.
