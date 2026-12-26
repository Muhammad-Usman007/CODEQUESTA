/**
 * CodeQuesta dataset: programming languages with milestone and provenance metadata.
 *
 * Core fields retained: id, name, year, creator, origin, lat/lng, paradigm, influencedBy,
 * description, runtime, and code. Additional historical fields: milestone, optional releaseYear,
 * locationBasis, locationNote, influenceNote, and sources.
 *
 * `year` is the timeline anchor explained by `milestone`; it is not a universal first-release year.
 * Coordinates are documented or clearly marked as approximate/provisional in the location metadata.
 * See docs/DATA_NOTES.md for the source and methodology notes.
 */
export const LANGUAGES = [
  {
    id: "fortran",
    name: "FORTRAN",
    year: 1957,
    milestone: "First commercial debut (1957); the project began in 1954.",
    creator: "John Backus & IBM",
    origin: "IBM project offices near 590 Madison Avenue, New York, NY, USA",
    lat: 40.76217,
    lng: -73.97265,
    locationBasis: "documented-development-site",
    locationNote: "John Backus recalled that the team began work near IBM headquarters at 590 Madison Avenue and that most of the language was designed in the office annex there. The pin marks this historical office vicinity.",
    paradigm: "Systems",
    influencedBy: [],
    influenceNote: "No direct parent language is asserted in this dataset.",
    description: "Early high-level compiled language designed for numerical and scientific computing on IBM mainframes.",
    runtime: "static",
    code: "PROGRAM VECTOR_NORM\n  REAL :: V(3) = [3.0, 4.0, 12.0]\n  PRINT *, \"Magnitude:\", SQRT(SUM(V**2))\nEND PROGRAM VECTOR_NORM",
    sources: [
      { title: "The History of FORTRAN I, II, and III", url: "https://softwarepreservation.computerhistory.org/FORTRAN/paper/p165-backus.pdf", note: "Backus describes the New York project offices and where most of the language was designed." },
      { title: "Fortran | IBM", url: "https://www.ibm.com/history/fortran", note: "IBM dates FORTRAN’s creation to 1954 and its debut to 1957." }
    ]
  },
  {
    id: "lisp",
    name: "Lisp",
    year: 1958,
    milestone: "LISP implementation began at MIT in fall 1958; foundational ideas developed during 1956–1958.",
    creator: "John McCarthy",
    origin: "Cambridge, MA, USA",
    lat: 42.3601,
    lng: -71.0942,
    locationBasis: "documented-development-site",
    locationNote: "John McCarthy’s retrospective places the implementation at MIT in Cambridge; the pin is campus-level, not an exact room.",
    paradigm: "Functional",
    influencedBy: [],
    influenceNote: "No direct parent from the current 17-language dataset is asserted.",
    description: "Introduced list processing, automatic memory management, and code represented as data structures.",
    runtime: "static",
    code: "(defun factorial (n)\n  (if (<= n 1) 1 (* n (factorial (- n 1)))))\n\n(factorial 6)",
    sources: [
      { title: "History of LISP — John McCarthy", url: "https://pages.cs.wisc.edu/~horwitz/CS704-NOTES/PAPERS/mccarthy.pdf", note: "McCarthy describes the 1956–1958 development of the ideas and the implementation beginning at MIT in fall 1958." }
    ]
  },
  {
    id: "c",
    name: "C",
    year: 1972,
    milestone: "Core development period (1969–1973); Dennis Ritchie identifies 1972 as the most creative period.",
    creator: "Dennis Ritchie",
    origin: "Murray Hill, NJ, USA",
    lat: 40.6834,
    lng: -74.4012,
    locationBasis: "documented-development-site",
    locationNote: "Bell Labs in Murray Hill is the documented institutional setting for C’s development.",
    paradigm: "Systems",
    influencedBy: [],
    influenceNote: "Dennis Ritchie documents the direct ancestry as BCPL → B → C. B and BCPL are not in this dataset, so FORTRAN is not shown as a parent.",
    description: "Systems language created for the UNIX kernel with pointers, structs, and low-level memory access.",
    runtime: "static",
    code: "#include <stdio.h>\n\nint main(void) {\n    int arr[] = {2, 4, 8, 16};\n    for (size_t i = 0; i < 4; i++) {\n        printf(\"%d\\n\", *(arr + i));\n    }\n    return 0;\n}",
    sources: [
      { title: "The Development of the C Language — Dennis M. Ritchie", url: "https://www.bell-labs.com/usr/dmr/www/chist.pdf", note: "Ritchie describes C’s development period and its ancestry through B and BCPL." }
    ]
  },
  {
    id: "sql",
    name: "SQL",
    year: 1974,
    milestone: "The SEQUEL research paper was published in 1974; the language later became SQL.",
    creator: "Donald Chamberlin & Raymond Boyce",
    origin: "IBM San Jose Research Laboratory, San Jose, CA, USA",
    lat: 37.3382,
    lng: -121.8863,
    locationBasis: "documented-development-site",
    locationNote: "IBM sources associate SEQUEL’s development with its San Jose research laboratory. The 1974 paper is the date anchor used here.",
    paradigm: "Query",
    influencedBy: [],
    influenceNote: "The key documented foundation is E. F. Codd’s relational model, rather than a parent programming language in this dataset.",
    description: "Declarative language for querying, filtering, and joining rows in relational databases.",
    runtime: "static",
    code: "SELECT paradigm, COUNT(*) AS total\nFROM languages\nWHERE year >= 1990\nGROUP BY paradigm\nORDER BY total DESC;",
    sources: [
      { title: "SEQUEL: A Structured English Query Language — IBM Research", url: "https://research.ibm.com/publications/sequel-a-struciured-english-query-language", note: "IBM Research records the Chamberlin and Boyce paper as a 1974 conference paper." },
      { title: "IBM Redbooks: A short look at the history of SQL", url: "https://www.redbooks.ibm.com/redbooks/pdfs/sg246393.pdf", note: "Describes SEQUEL’s development in IBM’s San Jose laboratory in 1974." }
    ]
  },
  {
    id: "cpp",
    name: "C++",
    year: 1985,
    milestone: "First commercial implementation released in 1985; work began in 1979.",
    creator: "Bjarne Stroustrup",
    origin: "Murray Hill, NJ, USA",
    // Corrected: was lat 40.7128, lng -74.006 (Manhattan) while the record states "Murray Hill, NJ". See docs/DATA_NOTES.md.
    lat: 40.6834,
    lng: -74.4012,
    locationBasis: "documented-development-site",
    locationNote: "C++ was developed by Bjarne Stroustrup while he worked at AT&T Bell Labs; the Murray Hill pin represents that institutional site.",
    paradigm: "Object-Oriented",
    influencedBy: ["c"],
    influenceNote: "C++ began as “C with Classes” and was deliberately built on C. Stroustrup also drew on Simula’s class concepts, but Simula is not a record in this dataset.",
    description: "Extends C with classes, RAII resource lifetimes, templates, and standard library containers.",
    runtime: "static",
    code: "#include <iostream>\n#include <vector>\n#include <numeric>\n\nint main() {\n    std::vector<int> v = {10, 20, 30};\n    std::cout << std::accumulate(v.begin(), v.end(), 0) << \"\\n\";\n}",
    sources: [
      { title: "Bjarne Stroustrup — FAQ: When was C++ invented?", url: "https://www.stroustrup.com/bs_faq.html", note: "Stroustrup dates the start of work to 1979 and the first commercial implementation to October 1985." }
    ]
  },
  {
    id: "haskell",
    name: "Haskell",
    year: 1990,
    milestone: "Haskell 1.0 Report published on 1 April 1990; the design committee formed after a 1987 meeting.",
    creator: "Haskell Committee",
    origin: "Portland, OR, USA (1987 FPCA design meeting)",
    lat: 45.5152,
    lng: -122.6784,
    locationBasis: "formative-design-meeting",
    locationNote: "The September 1987 FPCA meeting in Portland initiated the Haskell design process. The language was subsequently designed by an international committee; this pin marks the formative meeting, not a single development office.",
    paradigm: "Functional",
    influencedBy: [],
    influenceNote: "The Haskell history identifies Miranda as a particularly strong influence, alongside a wider lazy-functional-language research community. Miranda, ML, KRC, Hope, and related languages are not represented in this dataset; Lisp is not used as a proxy parent.",
    description: "Statically typed functional language using lazy evaluation, pattern matching, and type classes.",
    runtime: "static",
    code: "fibs :: [Integer]\nfibs = 0 : 1 : zipWith (+) fibs (tail fibs)\n\nmain :: IO ()\nmain = print (take 8 fibs)",
    sources: [
      { title: "A History of Haskell: Being Lazy With Class", url: "https://www.microsoft.com/en-us/research/wp-content/uploads/2016/07/history.pdf", note: "The authors document the 1987 Portland meeting, Miranda’s strong influence, and the Haskell 1.0 report in 1990." }
    ]
  },
  {
    id: "python",
    name: "Python",
    year: 1991,
    milestone: "The first Python release series (0.9.0–1.2) began in 1991.",
    creator: "Guido van Rossum",
    origin: "Amsterdam, Netherlands",
    lat: 52.3676,
    lng: 4.9041,
    locationBasis: "documented-development-institution",
    locationNote: "Python’s official history identifies CWI in the Netherlands as the place where Guido van Rossum created it; Amsterdam is the institutional city marker.",
    paradigm: "Scripting",
    influencedBy: [],
    influenceNote: "Python’s official history describes it as a successor to ABC. ABC is not in this dataset; C is the implementation language of CPython, not a parent edge, and no Lisp parent is asserted.",
    description: "General-purpose language with indentation-based syntax and a large standard and scientific library.",
    runtime: "python",
    code: "def primes_up_to(n):\n    sieve = [True] * (n + 1)\n    for p in range(2, int(n**0.5) + 1):\n        if sieve[p]:\n            sieve[p*p : n+1 : p] = [False] * len(range(p*p, n+1, p))\n    return [i for i in range(2, n + 1) if sieve[i]]\n\nprint(\"Primes < 40:\", primes_up_to(40))",
    sources: [
      { title: "Python — History and License", url: "https://docs.python.org/3/license.html", note: "The official documentation identifies CWI in the Netherlands, ABC as Python’s predecessor, and dates the first release series to 1991." }
    ]
  },
  {
    id: "lua",
    name: "Lua",
    year: 1993,
    milestone: "Lua was created at PUC-Rio in 1993.",
    creator: "Roberto Ierusalimschy, Waldemar Celes & Luiz Henrique de Figueiredo",
    origin: "Rio de Janeiro, Brazil",
    lat: -22.9068,
    lng: -43.1729,
    locationBasis: "documented-development-institution",
    locationNote: "Lua’s official authors page says the language has been designed, implemented, and maintained at PUC-Rio in Brazil since 1993.",
    paradigm: "Scripting",
    influencedBy: [],
    influenceNote: "The current dataset does not assert a direct parent language. Lua being implemented in C does not, by itself, establish C as a design ancestor.",
    description: "Small embeddable scripting language built around tables and a compact virtual machine.",
    runtime: "static",
    code: "local function counter()\n  local n = 0\n  return function() n = n + 1; return n end\nend\n\nlocal next_id = counter()\nprint(next_id(), next_id())",
    sources: [
      { title: "Lua Authors — official project site", url: "https://lua.org/authors.html", note: "The official project credits Roberto Ierusalimschy, Waldemar Celes, and Luiz Henrique de Figueiredo, and identifies PUC-Rio since 1993." }
    ]
  },
  {
    id: "java",
    name: "Java",
    year: 1995,
    milestone: "Public debut at SunWorld in 1995; the Green Project began in 1991.",
    creator: "James Gosling",
    origin: "Sun Microsystems, Silicon Valley, CA, USA (approximate association)",
    lat: 37.453,
    lng: -122.1817,
    locationBasis: "company-association-approximation",
    locationNote: "The year marks Java’s public debut. The map pin is an approximate Sun Microsystems association, not a verified building-level development location.",
    paradigm: "Object-Oriented",
    influencedBy: ["cpp"],
    influenceNote: "The C++ edge represents a broad documented syntax/design influence, not a claim that Java is a direct C++ derivative.",
    description: "Class-based language compiled to bytecode for the JVM with garbage collection and JIT compilation.",
    runtime: "static",
    code: "import java.util.List;\n\npublic class Main {\n    public static void main(String[] args) {\n        List.of(\"JVM\", \"JIT\", \"GC\").forEach(System.out::println);\n    }\n}",
    sources: [
      { title: "A Brief History of Java — Oracle", url: "https://www.oracle.com/a/ocom/docs/dc/ww-brief-history-java-infographic.pdf", note: "Oracle dates the Green Project to 1991 and Java’s public debut to 1995." }
    ]
  },
  {
    id: "javascript",
    name: "JavaScript",
    year: 1995,
    milestone: "The first engine prototype was built in May 1995; JavaScript was announced under that name on 4 December 1995.",
    creator: "Brendan Eich",
    origin: "Netscape, Mountain View, CA, USA (company association)",
    lat: 37.3861,
    lng: -122.0839,
    locationBasis: "company-association-approximation",
    locationNote: "The pin represents the Netscape development context, not a confirmed building-level location for the ten-day prototype work.",
    paradigm: "Scripting",
    influencedBy: ["java"],
    influenceNote: "Brendan Eich describes Java as a direct influence on JavaScript’s required look and feel. He separately identifies Scheme-like first-class functions and Self-like prototypes; Scheme and Self are not records in this dataset, so Lisp is not used as a proxy.",
    description: "Prototype-based scripting language running natively in web browsers and server runtimes.",
    runtime: "javascript",
    code: "const languages = [\"C\", \"Python\", \"Rust\", \"Zig\"];\nconst lengths = languages.map(name => ({ name, len: name.length }));\nconsole.log(JSON.stringify(lengths, null, 2));",
    sources: [
      { title: "JavaScript: the first 20 years — Brendan Eich et al.", url: "https://www.cs.tufts.edu/comp/150FP/archive/brendan-eich/js-hopl.pdf", note: "The history records the 1995 prototype and 4 December announcement, and discusses the Java branding relationship." },
      { title: "Brendan Eich: Popularity", url: "https://brendaneich.com/2008/04/popularity/", note: "Eich describes Scheme-like functions, Self-like prototypes, and the Java look-and-feel requirement." }
    ]
  },
  {
    id: "ruby",
    name: "Ruby",
    year: 1995,
    milestone: "First public release in 1995.",
    creator: "Yukihiro Matsumoto",
    origin: "Matsue, Japan",
    lat: 35.4681,
    lng: 133.0484,
    locationBasis: "creator-associated-approximation",
    locationNote: "Matsue is retained as the project’s creator-associated pin, but the sources cited here do not establish a precise development address. Treat this as an approximate association.",
    paradigm: "Object-Oriented",
    influencedBy: ["lisp"],
    influenceNote: "Matz explicitly lists Lisp among Ruby’s inspirations. Perl, Smalltalk, Eiffel, and Ada are also named by him but are not records in this dataset; Python is not listed as a design inspiration.",
    description: "Dynamic object-oriented language with blocks, iterators, and conventions used by Ruby on Rails.",
    runtime: "static",
    code: "[1, 2, 3, 4, 5]\n  .select(&:odd?)\n  .map { |n| n ** 2 }\n  .each { |sq| puts sq }",
    sources: [
      { title: "About Ruby — official Ruby project", url: "https://www.ruby-lang.org/en/about/", note: "The Ruby project identifies Matz’s stated language inspirations and says Ruby was publicly released in 1995." }
    ]
  },
  {
    id: "go",
    name: "Go",
    year: 2009,
    milestone: "The Go project began at Google in 2007 and launched publicly as open source on 10 November 2009.",
    creator: "Griesemer, Pike & Thompson",
    origin: "Google, Mountain View, CA, USA (company association)",
    lat: 37.422,
    lng: -122.0841,
    locationBasis: "company-association-approximation",
    locationNote: "The source confirms the project began at Google; the Mountain View pin is an organizational association, not a verified room or building where all design work occurred.",
    paradigm: "Systems",
    influencedBy: ["c"],
    influenceNote: "Go’s FAQ identifies the C family for basic syntax, plus Pascal/Modula/Oberon and CSP-inspired languages for other ideas. C is used here as a family representative; Python is not listed as an ancestor.",
    description: "Compiled language with goroutines, channels, static binaries, and fast build times.",
    runtime: "static",
    code: "package main\nimport \"fmt\"\n\nfunc main() {\n    ch := make(chan string, 2)\n    ch <- \"ping\"\n    ch <- \"pong\"\n    fmt.Println(<-ch, <-ch)\n}",
    sources: [
      { title: "Go FAQ — What are Go’s ancestors?", url: "https://go.dev/doc/faq", note: "The official FAQ describes Go’s C-family, Pascal/Modula/Oberon, and CSP-related influences." },
      { title: "Go: one year ago today", url: "https://go.dev/blog/1year", note: "The Go project’s blog dates the public open-source launch to 10 November 2009." }
    ]
  },
  {
    id: "kotlin",
    name: "Kotlin",
    year: 2011,
    milestone: "Publicly unveiled at the JVM Language Summit in July 2011; project work had begun about a year earlier.",
    creator: "JetBrains",
    origin: "JetBrains, Saint Petersburg, Russia (approximate company association)",
    lat: 59.9343,
    lng: 30.3351,
    locationBasis: "company-association-approximation",
    locationNote: "The 2011 announcement confirms Kotlin as a JetBrains project, but does not establish Saint Petersburg as the exact development site. The pin is a provisional company association.",
    paradigm: "Object-Oriented",
    influencedBy: ["java", "javascript"],
    influenceNote: "JetBrains lists Java, C#, JavaScript, Scala, and Groovy as inspirations. Java and JavaScript are the matching records in this dataset; the other named languages are not included.",
    description: "Statically typed language targeting JVM, Android, and native platforms with nullable types.",
    runtime: "static",
    code: "data class Node(val id: String, val year: Int)\n\nfun main() {\n    val n = Node(\"Kotlin\", 2011)\n    println(\"${n.id} (${n.year})\")\n}",
    sources: [
      { title: "Hello World — JetBrains Kotlin announcement", url: "https://blog.jetbrains.com/kotlin/2011/07/hello-world-2/", note: "JetBrains publicly unveiled Kotlin at the JVM Language Summit in July 2011." },
      { title: "Kotlin FAQ", url: "https://kotlinlang.org/docs/faq.html", note: "JetBrains states the project began in 2010 and lists its language inspirations." }
    ]
  },
  {
    id: "typescript",
    name: "TypeScript",
    year: 2012,
    milestone: "Publicly unveiled on 1 October 2012.",
    creator: "Anders Hejlsberg",
    origin: "Microsoft, Redmond, WA, USA (company association)",
    lat: 47.674,
    lng: -122.1215,
    locationBasis: "company-association-approximation",
    locationNote: "Redmond marks the Microsoft association; the cited announcement establishes the public release date, not a specific office where all TypeScript design took place.",
    paradigm: "Scripting",
    influencedBy: ["javascript"],
    influenceNote: "TypeScript is described by Microsoft as adding static types and tooling for JavaScript. Java and C# are useful comparison languages, but this dataset does not treat that alone as proof of direct Java ancestry.",
    description: "Adds static type annotations and compile-time checks that compile down to JavaScript.",
    runtime: "static",
    code: "interface Language {\n  readonly name: string;\n  readonly year: number;\n}\n\nconst ts: Language = { name: \"TypeScript\", year: 2012 };\nconsole.log(ts.name, ts.year);",
    sources: [
      { title: "Ten Years of TypeScript — Microsoft", url: "https://devblogs.microsoft.com/typescript/ten-years-of-typescript/", note: "Microsoft dates TypeScript’s first public unveiling to 1 October 2012 and describes its JavaScript motivation." }
    ]
  },
  {
    id: "swift",
    name: "Swift",
    year: 2014,
    milestone: "Publicly announced in 2014; Chris Lattner began work on Swift in July 2010.",
    creator: "Chris Lattner & Apple",
    origin: "Apple, Cupertino, CA, USA (company association)",
    lat: 37.323,
    lng: -122.0322,
    locationBasis: "company-association-approximation",
    locationNote: "Chris Lattner says Swift became a major focus for Apple’s Developer Tools group in 2013. Cupertino is an Apple association, not a verified development-room location.",
    paradigm: "Object-Oriented",
    influencedBy: ["haskell", "python", "ruby", "rust"],
    influenceNote: "Chris Lattner explicitly lists Rust, Haskell, Ruby, and Python among languages whose ideas influenced Swift. Objective-C, C#, and CLU are also named but are not in this dataset; C++ is not on his cited list.",
    description: "Compiled language for Apple platforms featuring value types, protocols, and ARC memory management.",
    runtime: "static",
    code: "struct Point { var x: Double; var y: Double }\nlet origin = Point(x: 0, y: 0)\nprint(\"Origin: (\\(origin.x), \\(origin.y))\")",
    sources: [
      { title: "Chris Lattner — Swift project history and influences", url: "https://nondot.org/~sabre/", note: "Lattner dates the start of Swift work to July 2010 and lists its language influences." }
    ]
  },
  {
    id: "rust",
    name: "Rust",
    year: 2010,
    milestone: "Originally conceived as a Mozilla Research project around 2010; Rust 1.0 was released in May 2015.",
    releaseYear: 2015,
    creator: "Graydon Hoare & Mozilla",
    origin: "Mozilla Research (United States; approximate association)",
    lat: 37.7749,
    lng: -122.4194,
    locationBasis: "organizational-association-approximation",
    locationNote: "The Rust project history confirms the Mozilla Research association and 2010 conception, but does not establish San Francisco as the development site. The existing California pin is provisional and should not be read as an exact origin.",
    paradigm: "Systems",
    influencedBy: ["cpp", "haskell"],
    influenceNote: "The Rust Reference explicitly lists C++ and Haskell among its design influences. It also lists SML, OCaml, ML Kit, Cyclone, Newsqueak, Alef, Limbo, Erlang, Swift, Scheme, C#, Ruby, NIL, and Hermes. Swift is not drawn as a Rust parent here because the timeline graph only encodes influences with an earlier timeline anchor; later reciprocal influence is not represented.",
    description: "Systems language enforcing memory safety and data-race freedom at compile time via ownership rules.",
    runtime: "static",
    code: "fn main() {\n    let nums = [1, 2, 3, 4];\n    let sum: i32 = nums.iter().map(|x| x * 2).sum();\n    println!(\"Doubled sum: {}\", sum);\n}",
    sources: [
      { title: "Laying the foundation for Rust’s future — Rust Blog", url: "https://blog.rust-lang.org/2020/08/18/laying-the-foundation-for-rusts-future/", note: "The Rust team says the project was originally conceived in 2010 as a Mozilla Research project." },
      { title: "Influences — The Rust Reference", url: "https://doc.rust-lang.org/reference/influences.html", note: "The official reference lists C++ and Haskell among Rust’s design influences." },
      { title: "Announcing Rust 1.0 — Rust Blog", url: "https://blog.rust-lang.org/2015/05/15/Rust-1.0.html", note: "The official Rust blog dates the 1.0 release to May 2015." }
    ]
  },
  {
    id: "zig",
    name: "Zig",
    year: 2016,
    milestone: "An early public introduction to Zig was published on 8 February 2016.",
    creator: "Andrew Kelley",
    origin: "New York, NY, USA (provisional pin; development site unverified)",
    lat: 40.7128,
    lng: -74.006,
    locationBasis: "provisional-unverified",
    locationNote: "The cited introduction establishes the project and creator, but not New York as its development site. Keep this coordinate as a provisional map placeholder until a reliable geographic source is found.",
    paradigm: "Systems",
    influencedBy: ["c"],
    influenceNote: "Kelley describes Zig as a more pragmatic alternative to C and emphasizes C ABI compatibility and C interoperability. C is represented as its design reference; no Rust parent is asserted by the cited introduction.",
    description: "Systems language with explicit allocators, no hidden control flow, and comptime evaluation.",
    runtime: "static",
    code: "const std = @import(\"std\");\npub fn main() void {\n    const x: u32 = comptime 1024 * 64;\n    std.debug.print(\"Buffer: {}\\n\", .{x});\n}",
    sources: [
      { title: "Introduction to the Zig Programming Language — Andrew Kelley", url: "https://andrewkelley.me/post/intro-to-zig.html", note: "Kelley’s 8 February 2016 introduction describes Zig’s goals and its C compatibility/interoperability." }
    ]
  }
];