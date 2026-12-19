# Fast entry

**Why:** PRD §4.7. A reader in a bookshop or in front of a shelf scans the
barcode of an ouvrage, or types its ISBN, and reads what the public sources
know about it. Nothing is stored: adding the edition and a copy is another
feature, and this one shows first how good the sources are.
**Status:** done 2026-09-25

## Scenarios

**S1 Typed ISBN, found** · frontend, backend

```gherkin
Given an ISBN the BnF knows

When the reader asks for it, typed with or without hyphens or spaces,
     thirteen digits or the old ten

Then Libris answers what the BnF knows: title, subtitle, authors with their
     roles, series and tome, collection, publisher, publication year, language,
     page count, summary, cover and the ISBN-13
```

Proof: contract example `ONE_PIECE_1` verified by Contracteer on both sides;
backend scenario test over a stubbed source; frontend scenario test of the
screen over the fakes.

**S2 Scanned barcode** · frontend

```gherkin
Given a reader on the lookup screen who allowed the camera

When the camera sees an EAN-13 starting with 978 or 979

Then the same lookup runs with it and the card of S1 shows
```

Scanning uses the browser's `BarcodeDetector`, present in Chrome and Brave on
Android; where it is absent the screen offers only the text field.
Proof: frontend scenario test with a stubbed `BarcodeDetector`; checked by
hand on the Pixel.

**S3 Not an ISBN** · frontend

```gherkin
Given a reader on the lookup screen

When they submit a text of the wrong length or with a wrong check digit

Then the screen says beside the field that this is not an ISBN
	And no request leaves
```

Proof: unit test of the ISBN rule (thirteen digits kept, ten converted, check
digit verified, separators dropped); frontend scenario test. The API's own
check is the contract example `400_NOT_AN_ISBN`, verified on both sides.

**S4 Unknown ISBN** · frontend, backend

```gherkin
Given an ISBN no source knows

When the reader asks for it

Then Libris answers that the ISBN is unknown
```

Proof: backend scenario test over the stubbed sources answering nothing, the
not-found problem; frontend scenario test over the fakes, the lookup
answering the not-found problem, the message.

**S5 Merged answer** · backend

```gherkin
Given an ISBN the BnF or Open Library knows

When the reader asks for it

Then the answer carries the BnF's value for every field the BnF gives
	And Open Library's for the fields the BnF leaves empty
```

The cover is not one of these fields: it follows the covers spec
(`specs/covers.md`, S1), not this rule.

Proof: backend scenario test over stubbed sources, one recorded BnF record
with fields blanked that Open Library fills, and one book the catalogue has
not recorded, 9782380751673 (*Space Wars*, chapitre 1), answered by Open
Library alone; unit tests of the merge rule, field by field, and of the Open
Library mapping in the implementer's loop.

**S6 One source down** · backend

```gherkin
Given a source that fails or does not answer in time while the other answers

When the reader asks for an ISBN

Then the answer carries what the source that replied knows
```

Proof: backend scenario test with one stub failing, then one stub answering
past the timeout.

**S7 Every source down** · frontend, backend

```gherkin
Given every source failing or not answering in time

When the reader asks for an ISBN

Then Libris answers that the sources are unavailable, to try again later
```

Proof: backend scenario test with the stubbed sources failing, then the BnF
answering past the timeout, the sources-unavailable problem; frontend
scenario test over the fakes, the lookup answering the sources-unavailable
problem, the message.

## Screen

Mockups: <https://claude.ai/code/artifact/900be65c-b8a0-4766-a8b3-23ceb4e19422>,
one artboard per state below, exported as `specs/fast-entry/<n>-<state>.jpg`
in the same order; *Ready* and *Camera open* are screenshots of the screen on
the Pixel instead (`.png`, taken on the review of T030), the tab bar in
the six others predates the bar of U03, and the button *Chercher* beside the
field postdates them all. Route `/isbn`, reached from the home
page's link and from the tab bar. The line of the field, the camera and
the states *Ready*, *Camera open* and *Searching* are since those of
`specs/lookup-page.md`, which this section predates.

Top to bottom on a phone: the title *Ajouter un ouvrage* and the line
*Scannez le code-barres ou saisissez l'ISBN.*; the field labelled *ISBN*,
numeric keyboard, placeholder `978-2-7234-8852-5`, the typed text kept as
typed; inside the field at the right, a barcode icon when the browser has a
`BarcodeDetector`, nothing otherwise; at the right of the field, on its
line, the square button *Chercher*, a magnifier glyph alone; then the state
of the lookup; at the bottom the tab bar, the
house of *Accueil* and, in the middle, the barcode circle *Ajouter* that
leads here.

States:

- **Ready**: nothing under the field.
- **Camera open** (S2): the icon turns into a cross; the camera view, with
  corner brackets, fills the space between the field and the tab bar,
  centred, in place of the card or the form under the field, which shows
  again as left when the camera closes (edition-form S14). The camera opens by itself on arrival when the browser has a
  detector and the reader allowed it; *Ready* is the screen without a
  detector, after a refused camera or after the cross. The first EAN-13 read
  closes it and runs the lookup, as *Chercher* does with the typed text; the
  cross closes it.
- **Searching**: a spinner takes the place of the button's glyph, its label
  reads *Recherche en cours…* and it accepts nothing; a grey placeholder of
  the card takes its place below.
- **Found** (S1): the card. Cover at the left, or its stand-in when the BnF
  has none or the image does not load; at its right the series and
  tome (*One piece · tome 1*), the title, the subtitle, the authors each with
  their roles (*Eiichirō Oda · scénario, dessin*); then one row per field,
  *Collection*, *Éditeur*, *Année*, *Langue*, *Pages*, *ISBN*. A field
  the answer leaves empty has no row. The card never says which source
  answered.
- **Not an ISBN** (S3): the field outlined in red and *ISBN invalide* in red
  under it. No request leaves.
- **Unknown ISBN** (S4): the same, *ISBN inconnu*.
- **Sources unavailable** (S7): *Erreur lors de la recherche, veuillez
  réessayer plus tard.* in red under the field.

A message replaces the previous card or message; the field keeps its text.

## Contract

Release `v0.4.0` of `camory/libris-api`, one read-only operation (`v0.3.0`
answered the same with a `sources` array; `v0.4.0` drops it):

- `GET /api/v1/isbn/{isbn}` (thirteen digits; the client turns the typed text
  or the barcode into the ISBN-13 first) → `200` `Isbn`: `isbn13`, `title`,
  nullable `subtitle`, `authors` as an array of `IsbnAuthor` `{name, role}`
  with `role` in `WRITER | ARTIST | COLOURIST | TRANSLATOR`, nullable
  `series` as `IsbnSeries` `{name, volumeNumber}`, nullable `collection`,
  `publisher`, `publicationYear`, `language`, `pageCount`, `summary` and
  `coverUrl`; `400`
  `ValidationProblem` `/problems/validation`, one error on the `isbn` field,
  its code the document's example; `404` `Problem` `/problems/not-found`;
  `503` `Problem` `/problems/sources-unavailable`. Examples `ONE_PIECE_1` (9782723488525),
  `400_NOT_AN_ISBN` (9782723488526, wrong check digit), `404_UNKNOWN_ISBN`
  (9782000000006), `503_SOURCES_DOWN` (9791000000008).

Problems carry no wording: the screen picks its text from the HTTP
status, and from `type` for a status the contract does not name. A 5xx
without a problem body means Libris itself is unavailable, not the sources.
`contracteer mock` serves a problem only when the request's `Accept` lists
`application/problem+json`, which the client always sends.

Two sources, asked in order. The BnF SRU (`recordSchema=unimarcxchange`; asked
with the thirteen digits and, when they start with 978, with the ten they
convert from as well, since a record made before 2007 holds the ten alone;
the role comes from the author field's function code, mapped against the
BnF's published list; the cover is the catalogue's own,
`https://catalogue.bnf.fr/couverture?&appName=NE&idArk=<ark>&couverture=1`
where `<ark>` is field 003 from `ark:/` on, handed out for every answer
without checking it, since the catalogue answers an error where it has no
picture and the card shows the stand-in then). Open Library, in two requests
and never one per author: the edition document (`/isbn/<isbn>.json`, which
redirects to the book record the ISBN index points to) for title, subtitle,
publisher, publication year and page count; then the search answer
(`/search.json?isbn=<isbn>&fields=key,author_name,edition_key`) for the
authors, all writers, taken from the one work whose `edition_key` list holds
the edition's key, and none when no work does; the cover
`https://covers.openlibrary.org/b/isbn/<isbn>-L.jpg`, handed out without
checking it. Both sources are asked at once on every lookup, so a lookup
costs the slower source and not the sum, and merged in their order: the
first source's value wins for every field it gives, the next fills the
fields it leaves empty; not-found when a source replied and none knows,
sources-unavailable when none replied. The answer never says which sources
knew the book: the backend keeps that for the two outcomes alone.
Measured on 2026-09-15: Open Library answers each request in 0.5 to 1.3 s,
misses included, twenty in a row without a slow first one; one ISBN often
names several edition records and several works there, which is why the
edition document is asked by ISBN and the work is picked by the edition's
key. Google Books comes later, with its own scenarios.


## Done

On the Pixel, from the installed app, through the home page's link to the
lookup screen: scan a manga and a BD and read both cards; type an ISBN-10 by
hand and read its card; type a wrong ISBN and read the message; type
9782380751673, a book the BnF lacks, and read its card, filled by Open
Library alone.

Checked by Tophe on 2026-09-16, with the build of T027.

The screen of the *Screen* section, the tab bar and the button beside the
field, checked by Tophe on 2026-09-25, on the Pixel, with the deploy of T042.

## Tasks

- T013 — the ISBN-13 value type and the Open Library source, no scenario
  of its own — backend
- T020 — S4, S7, the API's own check in S3 — backend
- T014 — the merge rule of S5 and S6 — backend
- T015 — S1, S5, S6 — backend
- T016 — the rule of S3, the client of S1, S4, S7 — frontend
- T017 — S3, S4, S7 — frontend
- T018 — S1 — frontend
- T019 — S2 — frontend
- T021 — the cover of S1, the one source of S4 and S7, Open Library and the
  merge retired — backend
- T022 — the stand-in of the cover in the Found state — frontend
- T023 — the rule of S3 under the PRD's name, both writings in one class
  — both sides
- T025 — the Found state without its sources, the frontend on `v0.4.0`
  — frontend
- T026 — the answer without its sources, the backend on `v0.4.0` — backend
- T024 — S5, S6, the merge rule back; S4 and S7 over two sources — backend
- T027 — S1 as the spec reads it, the BnF's newer records — backend
- T030 — the tab bar of the *Screen* section, no scenario of its own
  — frontend
- T042 — the button beside the field of the *Screen* section, no scenario
  of its own — frontend
