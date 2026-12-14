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
