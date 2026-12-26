# Dataset notes — Historical Repair 01

This note documents the first source-backed review of the 17 records in `src/data/languages.js`.
The goal is not to claim that every historical question is settled. It is to distinguish supported facts,
editorial map choices, and missing records from one another.

## Data fields added

- `milestone`: explains what the existing `year` represents for this record. It may be an initial implementation,
  a major development period, a first public announcement, a public/open-source release, a published specification,
  or a stable release. Do not compare years as if every record used the same type of event.
- `releaseYear`: optional additional release date when the timeline anchor is a different event (currently Rust).
- `locationBasis`: classifies how the map pin should be understood: documented development site/institution,
  formative design meeting, company association, creator-associated approximation, organizational association,
  or provisional/unverified pin.
- `locationNote`: explains what the coordinate represents and what it does **not** prove.
- `influenceNote`: records important known ancestry/inspirations that cannot be represented as graph edges because the
  relevant languages are absent from this 17-record dataset, or explains why an edge is only a family-level shorthand.
- `sources`: a list of source title, URL, and a short note describing what that source supports. These are data metadata;
  the current inspector does not yet render a source panel.

## Corrections in this review

| Record | Change | Reason |
|---|---|---|
| FORTRAN | Origin moved from San Jose to the IBM project-office vicinity at 590 Madison Avenue, New York; coordinates updated. | John Backus’s project history places the early offices near IBM headquarters at 590 Madison Avenue and says most of the language was designed in the annex. |
| C | Removed FORTRAN as a parent. | Dennis Ritchie documents C’s direct ancestry as BCPL → B → C. B and BCPL are not included in this dataset. |
| Haskell | Replaced Glasgow pin with Portland, labelled as the 1987 formative design meeting; creator attribution is now the Haskell Committee; removed Lisp parent. | The Haskell history identifies the Portland FPCA meeting as the beginning of the design process and Miranda as a major influence. The language was developed by a committee, not by one individual. |
| Python | Removed C and Lisp parent edges. | The official Python history identifies ABC as Python’s predecessor; ABC is not in the dataset. The use of C to implement CPython does not establish C as a language-design parent. |
| Lua | Creator field now names Roberto Ierusalimschy, Waldemar Celes, and Luiz Henrique de Figueiredo; removed C parent edge. | Lua’s official authors page credits all three. Implementation in C is not enough to claim C as a design ancestor. |
| Ruby | Removed Python parent edge; retained Lisp. | Ruby’s official site lists Perl, Smalltalk, Eiffel, Ada, and Lisp as Matz’s inspirations; Python is not on that list. |
| Go | Removed Python parent edge; retained C as a C-family representative. | Go’s official FAQ names the C family, Pascal/Modula/Oberon, and CSP-related languages as ancestors/influences. |
| Kotlin | Replaced Haskell parent with JavaScript; retained Java. | JetBrains lists Java, C#, JavaScript, Scala, and Groovy as inspirations. |
| TypeScript | Removed Java parent edge; retained JavaScript. | The Microsoft history frames TypeScript as adding types and tooling to JavaScript. Java is useful as a comparison language, but the sources used here do not establish it as a direct design parent. |
| Swift | Removed C++ parent; added Rust; retained Haskell, Python, and Ruby. | Chris Lattner explicitly lists Rust, Haskell, Ruby, Python, Objective-C, C#, and CLU among influences. The latter three are not in this dataset. |
| Rust | Timeline year changed from 2015 to 2010; added `releaseYear: 2015`; changed the milestone text. | The Rust project history says it was conceived as a Mozilla Research project around 2010, while Rust 1.0 arrived in 2015. This makes the Swift → Rust influence edge chronologically representable without pretending 2010 was the stable release. |
| Zig | Removed Rust parent; retained C as a design-reference edge; location marked provisional. | Andrew Kelley’s 2016 introduction describes Zig’s C interoperability and goal of being more pragmatic than C, but does not establish New York as a development site or Rust as a direct parent. |

## How to interpret the influence graph

`influencedBy` is deliberately conservative: an edge should represent a documented design influence or a clearly described language-family relationship.
It is not a list of every language that looks similar, shares syntax, or happens to be used to implement another language.

This is why some records now have no parent in the current 17-language graph:

- C’s direct ancestors B and BCPL are absent.
- Python’s predecessor ABC is absent.
- Haskell’s major predecessor Miranda and other functional-language influences are absent.
- Lua’s creator list and institutional history do not justify an automatic C implementation-language edge.

For Go, C represents the broader C family, not the claim that Go is a direct derivative of C alone. For Kotlin, only the matching Java and JavaScript records are drawn; C#, Scala, and Groovy are not in the dataset. For Swift, only the matching Haskell, Python, Ruby, and Rust records are drawn. The Rust Reference also names Swift as an influence on Rust, but the chronology graph deliberately omits that later/reciprocal relationship because the graph only draws edges from earlier timeline anchors to later ones.

## How to interpret map pins

A map pin is not automatically a birthplace, headquarters, or exact room where a language was designed.
Use `locationBasis` and `locationNote` to distinguish development sites and institutions from formative meetings or approximate company/creator associations.

- **FORTRAN:** pin marks the historical IBM office vicinity near 590 Madison Avenue, New York.
- **Haskell:** pin marks the Portland 1987 meeting that initiated the design process; the committee’s work was collaborative and international.
- **Java, JavaScript, Go, Kotlin, TypeScript, Swift:** pins are organizational associations, not building-level claims.
- **Ruby, Rust, Zig:** the map locations remain approximate or provisional where the sources reviewed do not establish an exact development site. Do not present them as verified addresses.

## Existing timeline semantics

The `year` field is the display anchor selected for each language. It is not a universal "first release" field. The `milestone` text says what happened in that year. Examples:

- FORTRAN: commercial debut in 1957; work began in 1954.
- C++: first commercial implementation in 1985; work began in 1979.
- Haskell: Haskell 1.0 Report in 1990; committee formed in 1987.
- Go: open-source launch in 2009; project began at Google in 2007.
- Swift: 2014 public announcement; work began in July 2010.
- Rust: project conception around 2010; stable 1.0 release in 2015 (`releaseYear`). The influence graph uses the 2010 project-conception anchor and does not represent later reciprocal influences from post-2010 languages.

Do not display a bare year as if every entry means the same kind of event. The next UI pass should show `milestone` next to the year and expose `sources` in a "Historical sources" section.

## Sources and remaining work

The records changed in this pass contain linked source metadata, prioritizing creator statements, official project documentation, original histories, and institutional archives.
This is a first source-backed pass, not a claim that every field in all 17 records has been exhaustively re-audited. Creator names, paradigms, descriptions, code samples, and several geographic associations still deserve a complete record-by-record review.

The source URLs are stored in each language record. They are not yet rendered in the inspector UI.