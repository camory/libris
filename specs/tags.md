# Tags

**Why:** PRD §4.1 and §4.2. On an ouvrage's card a reader puts the tags
they file it under, *manga*, *à prêter*, sees those of the rest of the
household, taps one to read the ouvrages of their catalogue that carry
it, and finds an ouvrage by a tag's name from the search.
Now, because the house's ouvrages are found only by what their cover
says, and nothing lets the family sort them its own way.
**Status:** done 2026-12-12

## Scenarios

A tag is a name a reader puts on an edition, never on a copy: it outlives
the copies it was put on, as a reading does (PRD §3). Each reader has
their own tags on an edition, at most ten, and puts and removes theirs
alone, on the ouvrage's page or on the card of its ISBN; every reader
sees the tags of the whole household on every ouvrage of their catalogue,
a name once, with nothing saying who put it. A name is 1 to 30
characters once trimmed, spaces and hyphens included. No tag comes from a
lookup. Renaming or merging names, a screen of all the tags, tags on the
form of an add, on the rows of the catalogue or on the series view, a
screen that combines a tag with the search's words or with another
filter, private tags, and the tags of borrowed books and of wishes are
not in this spec.

PRD §3 changes with this spec: a tag is a reader's on an edition, in
place of an edition's own. `docs/ARCHITECTURE.md` D03 changes with it:
the tag names an edition is searched by are those any reader put on it,
rewritten each time one is put or removed, and no part of the edition's
aggregate.

**S1 A reader puts a tag on an ouvrage** · frontend, backend

```gherkin
Given an ouvrage of the reader's catalogue with no tag

When they put a tag on it

Then Libris answers the ouvrage's tags, theirs among them
	And the ouvrage's card shows the tag as theirs
	And Libris answers it with the ouvrage from then on
```

The plus opens a field; the check, the keyboard's key or a tap on a
suggested name (S6) puts the name, trimmed by the screen before it is
sent. Each change is saved on its own and the screen shows the tag once
Libris answers, not before; the field then closes. A field left empty
closes too. A save sends the reader's whole list on the ouvrage. Proof:
the set operation verified by Contracteer on both sides, its `200` case;
backend scenario test over HTTP, the ouvrage then answered with the tag
as the reader's; frontend scenario test over the fakes, two cases: a
name typed and checked, a suggested name tapped.

**S2 A reader removes their tag** · frontend, backend

```gherkin
Given a reader with a tag on an ouvrage

When they tap its cross

Then the ouvrage's card no longer shows the tag
	And Libris answers the ouvrage without it
```

At once, with no question asked. A name another reader put too stays on
the card, no longer the reader's. Proof: backend scenario test over HTTP,
two cases: the tag gone, the name another reader put staying as not the
reader's; frontend scenario test over the fakes.

**S3 The household's tags** · frontend, backend

```gherkin
Given an ouvrage of Léa's catalogue,
      *manga* put on it by Léa and by Tom, and *pirates* by Tom

When Léa opens it

Then Libris answers *manga* once, as Léa's, and *pirates* as not hers
	And the ouvrage's card shows the two in the order of their names,
	    a cross on *manga* alone
```

The order of the names ignores case and accents. The viewer's catalogue
decides, as for the readings: Tom's tag shows to Léa even when the
ouvrage has left Tom's own catalogue. Proof: the shape of the ouvrage's
answer verified by Contracteer on both sides; backend scenario test over
HTTP, a name put by two readers answered once, as the reader's; frontend
scenario test over the fakes, two cases: the household's tags sorted
with the cross on the reader's alone, an ouvrage with none.

**S4 A tag lands on the name the house has** · backend

```gherkin
Given *shōnen* on an ouvrage of the house

When a reader puts *Shonen* on another

Then Libris answers the tag as *shōnen*
```

The house has one vocabulary: a name is matched ignoring case and
accents, and the first spelling stays (PRD §3). Names of one save that
match count as one, under the house's spelling when it has one, else
under the first of the list: so a name the reader already has on the
ouvrage changes nothing. Proof: backend scenario test over HTTP, two
cases: a name put under the spelling the house has, a list carrying a
name under two spellings answered with it once.

**S5 A name nobody uses is forgotten** · backend

```gherkin
Given a name on one ouvrage alone, put by one reader

When they remove it

Then Libris no longer answers the name among those it suggests
	And the next reader to type it spells it their way
```

Proof: backend scenario test over HTTP: the tag removed, the names
answered without it; the name put again with other capitals, answered
as typed.

**S6 The names suggested** · frontend, backend

```gherkin
Given names on the ouvrages of the reader's catalogue, some theirs,
      and a name on an ouvrage outside it, put by another reader

When they type in the field of an ouvrage

Then Libris answers the names they can see: theirs, wherever they put
     them, and those on the ouvrages of their catalogue
	And the field suggests up to five that contain the text, in the
	    order of their names, without those they have on this ouvrage
```

The match ignores case and accents, as the suggestions of a series do
(edition-form S7). When Libris does not answer the names, the field
suggests nothing and says nothing, and puts what is typed as before.
Proof: the names operation verified by Contracteer on both sides; backend
scenario test over HTTP, the name on the ouvrage outside the reader's
catalogue not answered; frontend scenario test over the fakes, three
cases: the names containing the text without the reader's own on the
ouvrage, more than five names matching, the names failing.

**S7 A tag Libris refuses** · backend

```gherkin
Given a reader and an ouvrage of their catalogue

When they set tags Libris cannot keep

Then Libris answers that the tags are refused, naming the field
	And their tags stay as they were
```

Four cases: a blank name, a name over 30 characters, a name with a
space first or last, an eleventh tag. The screen sends none: its field
holds 30 characters, puts nothing when blank, trims what it sends, and
is not offered at ten (S13). The field named is `tags` in the four
cases. An id that is not one is refused as everywhere and is not a case
here. Proof: contract example
`400_TAG_NAME_TOO_LONG` verified by Contracteer on both sides; backend
scenario test over HTTP, one per case, the refusal and its field
asserted, no code.

**S8 An ouvrage outside the reader's catalogue** · backend

```gherkin
Given an edition none of whose copies sits on a bookshelf the reader
      belongs to

When they set tags on it

Then Libris answers that there is no such ouvrage
	And keeps no tag
```

Two cases, as reading S4: an edition Libris does not know, one whose
copies sit only on bookshelves the reader does not belong to. Proof:
contract example `404_NOT_IN_MY_CATALOGUE` verified by Contracteer on
both sides; backend scenario test over HTTP, one per case.

**S9 A tag kept out of the catalogue** · backend

```gherkin
Given a reader with a tag on an ouvrage, its one copy on their
      bookshelves

When an owner removes that copy

Then the catalogue narrowed to the tag no longer shows the ouvrage
	And when a copy of it is added again, Libris answers the tag as it
	    was
```

Proof: backend scenario test over HTTP: the copy removed, the narrowed
catalogue answered without the ouvrage; a copy added from its ISBN, the
ouvrage answered with the tag as the reader's.

**S10 The catalogue narrowed to a tag** · frontend, backend

```gherkin
Given ouvrages of the reader's catalogue carrying *manga*, put by them
      or by another reader, and one outside it carrying *manga* too

When they tap *manga* on a card

Then Libris answers the ouvrages of their catalogue that carry it,
     in the order and the pages of the catalogue
	And the screen names the tag above their rows
	And the cross beside it shows the whole catalogue again
```

Anyone's tag counts; the name is matched ignoring case and accents. The
rows, the order and the pages are the catalogue's (catalogue S1, S2).
The narrowed catalogue has neither the switch to the series nor the
search box: a tag is not combined with words on the screen; asked for a
tag and for words at once, Libris searches the words among the ouvrages
that carry the tag. A tag that no ouvrage of the reader's catalogue
carries reads *Aucun ouvrage ne correspond à « manga ».* in the rows'
place, as a search that finds nothing (search S3). A `?tag=` that is
not a name once trimmed, empty or over 30 characters, reads as no tag:
the whole catalogue, and Libris is not asked for it. Libris not
answering reads as the catalogue's own (catalogue S4). Proof: the
catalogue's operation with a tag and contract example
`400_TAG_TOO_LONG` verified by Contracteer on both sides; backend
scenario test over HTTP, four cases: another reader's tag counting and
the ouvrage outside the catalogue left out, fifty-one ouvrages carrying
the tag in two pages, a tag nobody put answering none, a tag and words
at once answering the tagged ouvrages the words find; frontend scenario
test over the fakes, four cases: a tag tapped, the cross back to the
whole catalogue, the sentence when none carries it, a `?tag=` that is
not a name showing the whole catalogue.

**S11 The search finds a tag's name** · backend

```gherkin
Given an ouvrage of the reader's catalogue carrying *policier*,
      whatever reader put it

When they search their catalogue for *poli*

Then Libris answers the ouvrage
	And no longer answers it once the tag is removed
```

A tag's name is one more field the search's words are found in, by the
rule of search S1, and near matches reach it as they reach a title
(search S3). The search's operation, its rows and its screen are
unchanged: a row carries no tag. Proof: backend scenario test over HTTP,
three cases: a word beginning the name, a near match, the tag removed
and the ouvrage no longer found.

**S12 Tags from the card of an ISBN** · frontend

```gherkin
Given the card of an ISBN, a copy of it on a bookshelf the reader
      belongs to

When they put a tag on it

Then the card shows the tag as theirs
	And the ouvrage's page shows the same tags
```

The card carries the tags as the ouvrage's page does, put and removed as
in S1 and S2, once it shows a copy of the reader's catalogue: one already
there, or the one just added (reading S8). The card of an ISBN with no
such copy carries none. Proof: frontend scenario test over the fakes,
three cases: the card of an ouvrage already there showing its tags, a tag
put after an add, the card with no copy carrying none.

**S13 Ten tags on an ouvrage** · frontend

```gherkin
Given a reader with ten tags on an ouvrage

When they open it

Then the card shows no plus
	And shows it again once they remove one
```

The household's tags do not count: the ten are the reader's own. Proof:
frontend scenario test over the fakes.

**S14 Libris unavailable** · frontend

```gherkin
Given a reader on an ouvrage's page or on the card of an ISBN

When they put or remove a tag and Libris does not answer

Then the screen says to try again later
	And the tags show as they were
```

Two cases: a put, the field keeping its text; a removal. The message
sits last in the tags' piece. A refusal the screen never provokes (S7,
S8) reads the same way. Proof: frontend scenario test with the API
failing, one per case.

## Screen

Mockups: <https://claude.ai/artifact/1BHqUJAdiHMpccRMyraghR>, one artboard
per state below, exported as `specs/tags/<n>-<state>.jpg` in the same
order.

**Ouvrage's page**, route `/catalogue/ouvrages/{id}`, as `specs/reading.md`
leaves it, with in the card, right under the household's readings, under
the label *Tags*:

- **The tags**: one per name, the reader's with the cross *Retirer le tag
  <nom>*; a tap on a name opens the catalogue narrowed to it. The row ends
  with the plus *Ajouter un tag*.
- **The field**, under the row once the plus is tapped, the plus gone
  while it is open: its placeholder and its name *Ajouter un tag*, at
  most 30 characters, the check *Ajouter le tag* in the box once it holds
  text, and its suggestions under it. While a tag is sent, a spinner
  takes the place of the check or of the tag's cross, and neither the
  tags, the plus nor the field accept anything until Libris answers.

**Card of an ISBN**, route `/isbn`, with the same piece at the same place
in the card, when it shows a copy of the reader's catalogue.

**Catalogue narrowed to a tag**, route `/catalogue`, the tag in `?tag=`:
the header of the catalogue, unchanged; *Tag : <nom>* with the cross *Tous
les ouvrages* at its right; the rows of the catalogue.

States:

- **No tags** (S1): the label and the plus alone.
- **Listed** (S3): two tags of the reader's, with their cross, among
  three of the household's.
- **Adding** (S6): the field open on *po*, three names suggested, the
  check in the box.
- **Saving an add** (S1): the check tapped, a spinner in its place.
- **Saving a removal** (S2): a cross tapped, a spinner in its place, the
  tag still there.
- **Full** (S13): ten tags of the reader's, no plus.
- **Unavailable** (S14): *Erreur lors de l'enregistrement, veuillez
  réessayer plus tard.* last in the piece, the row as it was, the field
  keeping its text.
- **Card added** (S12): the card of an ISBN after an add, no tag, the
  plus.
- **Catalogue of a tag** (S10): *Tag : manga* and the cross above three
  rows.

Not drawn: the narrowed catalogue with no ouvrage, the sentence of S10 in
the rows' place as the search draws its own; the search finding a tag's
name, its screen unchanged.

`docs/DESIGN.md` changes with this spec: U04 gains a *Tag* entry.

## Contract

Release `v0.21.0` of `camory/libris-api`, after `v0.20.0`, written with
Tophe. Two operations are added, two change. A name is a `TagName`
wherever the contract carries one: 1 to 30 characters, the first and the
last not a space.

- `PUT /api/v1/me/tags/{bookId}`, body an array of at most 10 `TagName`,
  the reader's whole list on the ouvrage, names that match ignoring case
  and accents counting as one → `200` an array of `Tag`, the ouvrage's
  tags, each name once, in no promised order, for an empty list too;
  `400` `Problem` `/problems/validation` on the field refused, its code
  not enumerated, for a text that is not a name, for more than 10 names,
  and for an id that is not one; `404` `Problem` `/problems/not-found`
  when no copy of the edition sits on a bookshelf the reader belongs to.
  Keys `400_TAG_NAME_TOO_LONG`, `404_NOT_IN_MY_CATALOGUE`; the `200`
  case is generated.
- `GET /api/v1/tag-names` → `200` an array of `TagName`, those the reader
  can see (S6), each once, in no promised order.
- `GET /api/v1/books/{id}` → `BookDetails`, the `BookWithReadings`
  renamed, with `tags`, an array of `Tag`, each name once, in no promised
  order: the screen sorts them (S3). Its problems are unchanged.
- `GET /api/v1/books` gains `tag`, a `TagName` matched ignoring case and
  accents: the ouvrages of the reader's catalogue that carry it, in the
  catalogue's order and pages, none when no ouvrage carries it. With `q`
  too, the words search among the ouvrages that carry the tag, and `near`
  says what it says of any search; without `q`, `near` is false. `400`
  `Problem` `/problems/validation` on `tag` for a text that is not a
  name. Key `400_TAG_TOO_LONG`.

```yaml
Tag:
  name: TagName
  mine: boolean
TagName: string, pattern ^\S(.{0,28}\S)?$
```

The search's operation is unchanged, and so are the lookup and the add:
the card of an ISBN asks `GET /api/v1/books/{id}` for the tags of the
ouvrage it shows, as it does for its readings.
Since `specs/card-answers.md` the lookup and the add answer the tags: the
card no longer asks.

## Done

On the Pixel, from the installed app on staging: scan a book the house
lacks, add it, and on its card put the tag *à prêter*; open *One Piece*
tome 1, type *prê* and tap *à prêter* among the names suggested. On the
second account of the family, open the same ouvrage and read *à prêter*
with no cross; put *Manga* on it. Back on the first account, read
*Manga* on the card, tap it and read the ouvrage in the catalogue
narrowed to it; tap the cross, search the catalogue for *prê* and read
the two ouvrages. Then open one, tap the cross of *à prêter*: the tag
leaves the card.
Checked by Tophe on staging, recorded on 2026-12-12.

## Tasks

- T212 — S8, the backend on `v0.21.0` — backend
- T213 — S1, S2 the tag gone, S7 — backend
- T214 — S3, S2 the name another reader put — backend
- T215 — S6 — backend
- T216 — S4, S5 — backend
- T229 — no scenario, T216's vocabulary under concurrent writes — backend
- T217 — S10 a tag alone, S9 — backend
- T218 — S10 a tag and words at once — backend
- T219 — S11 — backend
- T220 — S1 a name typed, the frontend on `v0.21.0` — frontend
- T221 — S2 — frontend
- T222 — S3 — frontend
- T223 — S6, S1 a suggested name tapped — frontend
- T224 — S13 — frontend
- T225 — S14 — frontend
- T226 — S12 — frontend
- T227 — S10 a tag tapped, the cross, a `?tag=` that is not a name — frontend
- T228 — S10 none carrying it — frontend
