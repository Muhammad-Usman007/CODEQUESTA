# Historical Data & Research Notes

CodeQuesta Atlas contains a curated archive of 17 programming languages, covering the period from 1957 to 2016.

This document explains how the historical data is organized, how timeline dates were selected, how geographic locations should be understood, and how influence relationships are represented.

The goal is to make historical information useful without presenting uncertain details as established facts.

## 1. Dataset Structure

The main dataset is stored in:

`src/data/languages.js`

Each language record contains the following information:

| Field | Description |
|---|---|
| `id` | Unique identifier used internally by the application. |
| `name` | Programming language name. |
| `year` | Historical timeline anchor. |
| `milestone` | Explains the historical event represented by the year. |
| `releaseYear` | Optional additional release date when different from the timeline anchor. |
| `creator` | Creator, research team, or committee responsible for the language. |
| `origin` | Geographic or institutional context. |
| `lat` / `lng` | Coordinates used to position the language marker. |
| `locationBasis` | Describes the type of evidence behind the mapped location. |
| `locationNote` | Explains what the location represents and its limitations. |
| `paradigm` | Broad programming paradigm or classification. |
| `influencedBy` | Links to documented influences represented in the archive. |
| `influenceNote` | Additional context about ancestry and influences. |
| `description` | Short historical and technical introduction. |
| `runtime` | Determines whether an example can be executed in the playground. |
| `code` | Example code associated with the language. |
| `sources` | References supporting historical information. |

## 2. Timeline and Historical Milestones

The `year` field is not a universal first-release date.

Different programming languages have different development histories. A language may have been developed over several years before its first announcement, publication, or stable release.

The `milestone` field explains what happened during the selected timeline year.

Some examples:

| Language | Timeline year | Milestone |
|---|---:|---|
| FORTRAN | 1957 | First commercial debut; development began in 1954. |
| C++ | 1985 | First commercial implementation; work began in 1979. |
| Haskell | 1990 | Haskell 1.0 Report; the committee formed in 1987. |
| Go | 2009 | Public open-source launch; development began at Google in 2007. |
| Swift | 2014 | Public announcement; development began in 2010. |
| Rust | 2010 | Project conception; stable 1.0 release followed in 2015. |

Rust therefore has an additional `releaseYear` value of 2015.

Comparing every timeline year as though it represented the same type of release would be misleading.

## 3. Historical Data Corrections

The dataset has undergone a source-backed historical review to correct questionable locations, creator details, timeline anchors, and influence relationships.

| Language | Research correction |
|---|---|
| FORTRAN | Updated the origin to the vicinity of IBM's historical project offices near 590 Madison Avenue, New York. |
| C | Removed FORTRAN as a parent. Its documented ancestry follows BCPL → B → C. |
| Haskell | Updated the map location to Portland, associated with the formative 1987 design meeting. Creator attribution now recognizes the Haskell Committee. |
| Python | Removed unsupported C and Lisp parent relationships. ABC is identified as its predecessor. |
| Lua | Added all three credited creators: Roberto Ierusalimschy, Waldemar Celes, and Luiz Henrique de Figueiredo. |
| Ruby | Removed Python as a parent while retaining the documented Lisp inspiration. |
| Go | Removed Python as a parent and retained C as a representative of the broader C family. |
| Kotlin | Removed Haskell as a parent and retained Java and JavaScript as dataset relationships. The JavaScript design-influence relationship needs stronger source verification. |
| TypeScript | Removed Java as a direct parent and retained JavaScript. |
| Swift | Removed C++ as a direct parent and added Rust while retaining Haskell, Python, and Ruby. |
| Rust | Changed the timeline anchor to its approximate 2010 conception and recorded the 2015 stable release separately. |
| Zig | Removed Rust as a parent and marked the geographic location as provisional. |

These corrections are intended to make the archive more historically defensible, not to claim that every question about programming-language history has been settled.

### Kotlin relationship review

The current dataset includes Java and JavaScript as Kotlin influences.

However, the Kotlin language specification identifies Java, Scala, C#, and Groovy as inspirations. The JavaScript relationship should not be treated as firmly established without a more direct supporting source.

This relationship remains a research item rather than a settled historical conclusion.

## 4. Understanding Language Influence

The `influencedBy` field represents documented design influence or a clearly described language-family relationship.

It should not be treated as a complete ancestry database.

A language can be implemented using another language without being directly influenced by it as a language design.

For example, CPython being implemented in C does not establish C as a direct design parent of Python.

Some important historical languages are also absent from the current 17-language collection:

- BCPL and B are part of C's documented ancestry.
- ABC is an important predecessor of Python.
- Miranda was a major influence on Haskell.
- C#, Scala, Groovy, Objective-C, and other influences are not all represented in the current archive.

For that reason, `influenceNote` provides additional context where a relationship cannot be represented accurately by a graph edge.

The graph is deliberately conservative. It favors documented relationships over visual similarity, shared syntax, or assumptions.

The displayed graph also follows the archive's chronological timeline anchors rather than attempting to represent every historical influence in both directions.

## 5. Geographic Locations

The globe gives visitors a geographic way to explore programming-language history.

However, a marker does not automatically identify the exact birthplace of a language.

Different records use different types of geographic evidence:

- **Documented development sites:** Locations supported by historical accounts of development.
- **Institutions:** Universities, research laboratories, and organizations associated with development.
- **Formative meetings:** Locations of important collaborative design meetings.
- **Organizational associations:** Locations connected to a company or development organization.
- **Approximate or provisional locations:** Geographic context where an exact development site has not been established.

Some important examples:

**FORTRAN:** The marker represents the historical IBM office vicinity near 590 Madison Avenue in New York.

**Haskell:** The marker represents the 1987 Portland meeting that initiated the design process, not the birthplace of an individual creator.

**Java, JavaScript, Go, Kotlin, TypeScript, and Swift:** Their mapped locations are organizational associations rather than claims about exact buildings where the languages originated.

**Ruby, Rust, and Zig:** Their locations remain approximate or provisional where the research does not establish a definitive development site.

The `locationBasis` and `locationNote` fields preserve this context within each record.

## 6. Historical Sources

Historical references are stored directly in each language record through the `sources` array.

Each source contains:

- A descriptive title.
- A URL.
- A note explaining which historical information it supports.

The source metadata is intended to make historical claims traceable and easier to review.

The research prioritizes original histories, creator statements, official language documentation, institutional archives, and other relevant primary sources.

The presence of a source does not automatically mean every detail in a language record has been independently established by that source. Its accompanying note identifies the intended support.

## 7. Current Scope and Limitations

The current archive contains 17 selected languages. It is an educational introduction, not an exhaustive database of every programming language.

Historical details can also be interpreted differently depending on whether a source refers to initial development, public announcement, publication, or stable release.

Paradigm classifications are broad categories and cannot always capture the full nature of a language.

Geographic markers are intended to provide useful historical context rather than precise historical coordinates for every development team.

The influence graph represents only relationships included in the current dataset.

The current research review is not an exhaustive verification of every creator, paradigm, description, code sample, or geographic association.

These limitations are intentional and help keep the project transparent about what its information can and cannot establish.

## 8. Updating the Dataset

When adding or modifying a language record:

1. Use reliable historical references for creator names, dates, and development history.
2. Explain the selected timeline year through `milestone`.
3. Add `releaseYear` when a meaningful release date differs from the timeline anchor.
4. Record the basis of each geographic location.
5. Avoid adding influence edges based only on implementation language or similar syntax.
6. Include relevant information in `influenceNote` when the complete ancestry is outside the current dataset.
7. Add source titles, URLs, and supporting notes to the record.
8. Run the automated tests after modifying the dataset.

The dataset should remain understandable, traceable, and cautious about historical uncertainty.

---

**CodeQuesta Atlas**

*Programming languages have histories, and understanding those histories means understanding the people, places, and ideas behind them.*