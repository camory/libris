# Rename

**Why:** `docs/GLOSSARY.md`. The contract, the backend and the frontend each
named the same things their own way; once this exists the three say the
glossary's words, and a reader sees nothing of it but the addresses of two
pages. Now, because a rename breaks the wire, and the photo scan would
otherwise release its contract on the old names.
**Status:** done 2026-12-23

## What does not change

- What Libris does: no scenario of another spec changes, and none is added.
- The words on screen, *ouvrage* included.
- The database: its tables and columns already say the glossary's words.
- The archives, the briefs and the specs marked `done`: they keep the words
  of their day.

## Slices

A slice is realised when its side's gate passes and no name it lists is left
in the side's sources. Test names are sentences and follow: none says
household or house, and a scenario test bears its scenario's title as
*Scenario titles* below gives it. The slices come in this order;
the first three change no byte on the wire and each may be deployed alone,
the last two may not.

**S1 The frontend says the glossary's words** · frontend

The names of *Names, frontend* below, on the contract release already
pinned.

**S2 The pages have English addresses** · frontend

`/bibliotheques/:id` becomes `/bookshelves/:id` and
`/catalogue/ouvrages/:id` becomes `/catalogue/editions/:id`. The old
addresses are no longer known and nothing redirects from them.

**S3 The backend says the glossary's words** · backend

The names of *Names, backend* below, on the contract release already
pinned.

**S4 The backend answers the contract v1.0.0** · backend

The pin, the paths and the properties. Proof: Contracteer verifies v1.0.0.

**S5 The frontend asks the contract v1.0.0** · frontend

The pin, the paths and the properties. Proof: the frontend's tests pass
against the Contracteer mock of v1.0.0.

Staging is deployed once S4 and S5 are both merged, never between them.

## Names

On both sides, beyond the names listed: an identifier that says `Book` says
`Edition`, and none says household or house; where the contract v1.0.0 has
a name for the thing, the identifier takes it. A type or a class that
carries a schema of the contract bears the schema's name, on the backend
followed by `Response` or `Request`. `Bookshelf`, the kind `BOOK` and the
icon `BookOpen` keep their names.

### Names, frontend

| Today | After |
|---|---|
| `Reader` | `CurrentReader` |
| `KnownReader` | `Reader` |
| `Membership` (a bookshelf and the reader's role on it) | `ReaderBookshelf` |
| `Role` | `ReaderRole` |
| `SourceEdition`, `SourceEditionCard` | `EditionPreview`, `EditionPreviewCard` |
| `SourceSeries` | `SeriesEntry` |
| `SourceAuthor` | `Contribution` |
| `AuthorRole` | `ContributionRole` |
| `Author` (a name and its roles, as shown) | `EditionAuthor` |
| `Book` | `Edition` |
| `BookPage` | `CataloguePage` |
| `SeriesWithBooks` | `SeriesWithEditions` |
| `BookReadings` | `EditionReadings` |
| `HouseholdReading` | `ReaderReading` |
| `EditionReadings`'s `household` | `others` |
| the fakes' `householdHasSet`, `householdHasPut` | `anotherReaderHasSet`, `anotherReaderHasPut` |
| `useAddBookToBookshelf` | `useAddCopyToBookshelf` |
| `EditionDraft`'s `volume`, `year`, `pages` | `volumeNumber`, `publicationYear`, `pageCount` |
| `theOuvrageOpen`, `shownOuvrages`, `noSuchOuvrage` | the same with `Edition` |

### Names, backend

| Today | After |
|---|---|
| `AddBookToBookshelf`, `AddBookResult` | `AddCopyToBookshelf`, `AddCopyResult` |
| `NewBook`, `NewBookRequest` | `NewEdition`, `NewEditionRequest` |
| `BookResponse` | `EditionResponse` |
| `BookDetailsResponse` | `AnnotatedEditionResponse` |
| `BookPage`, `BookPageResponse` | `CataloguePage`, `CataloguePageResponse` |
| `SeriesWithBooks`, `SeriesWithBooksResponse` | `SeriesWithEditions`, `SeriesWithEditionsResponse` |
| `HouseholdReading`, `HouseholdReadingResponse` | `ReaderReading`, `ReaderReadingResponse` |
| `householdReadingsOf` | `readerReadingsOf` |
| `HouseholdTag` | `Tag` |
| `householdTagsOf` | `readersTagsOf` |
| the web `Role` | `ReaderRole` |

The application layer keeps `Found(held, readersView)` and gains no
`AnnotatedEdition` class.

### Scenario titles

Nine scenarios of other specs took a new title with this one; their
scenario tests, on each side their side line names, take it in S1 and S3.

| Spec | Before | Now |
|---|---|---|
| `authors-edit` | An author of the house is matched by name | An author Libris knows is matched by name |
| `authors-edit` | The authors of the house are suggested | The authors Libris knows are suggested |
| `edition-form` | The series of the house are suggested | The series Libris knows are suggested |
| `catalogue` | The catalogue lists the house's editions | The catalogue lists the reader's editions |
| `home` | The latest ouvrages of the house | The latest ouvrages of the catalogue |
| `held-edition-edit` | Its own name is respelled for the house | Its own name is respelled for every edition |
| `reading` | The household's readings | The other readers' readings |
| `tags` | The household's tags | The readers' tags |
| `tags` | A tag lands on the name the house has | A tag lands on the name Libris has |

## Contract

Release v1.0.0 of `camory/libris-api`, 2026-12-22: names only, no byte of an
answer changes but them, and no old name is kept.

- Paths: `/api/v1/books` and `/api/v1/books/{id}` become `/api/v1/editions`
  and `/api/v1/editions/{id}`; `/api/v1/me/latest-books` becomes
  `/api/v1/me/latest-editions`; `/api/v1/me/readings/{bookId}` and
  `/api/v1/me/tags/{bookId}` take `{editionId}`;
  `POST /api/v1/bookshelves/{id}/books` becomes
  `POST /api/v1/bookshelves/{id}/copies`.
- Properties: `books` becomes `editions` on `CataloguePage` and
  `SeriesWithEditions`; `bookId` becomes `editionId` on `AddedCopy`;
  `authors` becomes `contributions` on `EditionDetails`; `volumeCount`
  becomes `editionCount` on `Series`.
- Schemas: `Edition` becomes `EditionPreview`, `Book` `Edition`, `NewBook`
  `NewEdition`, `BookDetails` `AnnotatedEdition`, `BookPage`
  `CataloguePage`, `SeriesWithBooks` `SeriesWithEditions`, `Author`
  `Contribution`, `HouseholdReading` `ReaderReading`; new `ReadersView`,
  `ReaderRole` and `ContributionRole`.

## Done

On staging, once S4 and S5 are deployed together, from the phone: the home
page, the catalogue and a search in it, the page of an ouvrage at its new
address, a bookshelf at its new address, a series; an ISBN looked up and its
copy added, a reading and a tag set on it, its form saved. Each answers as
before. An old address shows the page of an address Libris does not know.
Checked by Tophe on staging, recorded on 2026-12-23.

## Tasks

- T257 — S1, the readers and their bookshelves — frontend
- T258 — S1, the edition preview — frontend
- T259 — S1, a held edition's types — frontend
- T266 — S1, the code's other names of a held edition — frontend
- T267 — S1, the tests' names of a held edition — frontend
- T260 — S1, household and house, the scenario titles — frontend
- T261 — S2 — frontend
- T262 — S3, a held edition — backend
- T263 — S3, household and house, the scenario titles — backend
- T264 — S4, the backend on `v1.0.0` — backend
- T265 — S5, the frontend on `v1.0.0` — frontend
