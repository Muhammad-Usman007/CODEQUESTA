# Dataset notes

`src/data/languages.js` holds the 17 original records. Nothing was removed and no historical fact was added.

## The one change made
| Record | Field | Was | Now | Why |
|---|---|---|---|---|
| C++ | lat / lng | 40.7128, -74.006 (Manhattan) | 40.6834, -74.4012 (the same point as the C record) | The record's own origin text says "Murray Hill, NJ", the same place as C. The coordinates contradicted the text. `tests/data.test.js` checks they agree. |

## What "origin" means here
`lat`/`lng` mark the *listed origin* of a language. That is not the same thing as the creator's birthplace, the headquarters of the company that released it,
or the institution that sponsored it. For several records the dataset appears to use an organisation's office location. This project keeps that value
and does not try to resolve it.

## Records and relationships flagged for verification (all left unchanged)
I could not check sources from the build environment (no internet), so these are doubts, not corrections.
- **FORTRAN (San Jose, CA):** the IBM effort is usually associated with New York; confirm the development site before relying on this pin.
- **Rust (San Francisco), Zig (New York):** both began as individual projects before or alongside organisations; the pin is a convenience, not a development site.
- **Haskell (Glasgow):** a committee language developed across several institutions; one city is a simplification.
- **Lua:** the creator field names one author; the language is generally credited to a small team at PUC-Rio.
- **Java, JavaScript, Go, Swift, TypeScript, Kotlin:** pins look like company office locations rather than documented places of development.
- **Influence edges worth a second look:** C ← FORTRAN, Ruby ← Python, Go ← Python, Kotlin ← Haskell, TypeScript ← Java, Swift ← C++. Influence is a judgement and the strength varies; the edges are shown as the dataset states them.

## How the interface uses the data
The marginal note on the globe shows only counts of the currently visible records per paradigm. It makes no historical claims.
The era names in the index ("Early computing", "The web era", ...) are editorial groupings of year ranges, not statements about individual languages.
