# Bookshelf filter

**Why:** PRD §4.1 and §4.5. From the catalogue, a reader narrows the
ouvrages and the series to one of their bookshelves, and so reads what
sits in the living room without the rest of the house. Now, because the
catalogue lists the copies of every bookshelf at once, and a reader of
several bookshelves has no way to read one alone.
**Status:** done 2027-01-02

## Scenarios

The reader chooses one bookshelf among those they belong to, owner or
viewer, or all of them, which is the choice the catalogue opens with. The
choice decides which rows are listed. On the ouvrages it changes nothing
of what a row says: an ouvrage with copies on two bookshelves keeps both
in its row. On the series it also decides what a row says: a series is
read as it stands on the bookshelf chosen.

The choice and the words of a search narrow together, on both sides of
the switch. It follows the reader from one side of the switch to the
other, which the words still do not (series-search S5). The page of a
series is unchanged and shows every tome of the reader's catalogue,
whatever bookshelf was chosen before opening it.

Not in this spec: several bookshelves chosen at once; the choice on the
catalogue narrowed to a tag (tags S10), which keeps neither the switch,
the search box nor the choice; the choice remembered from one visit to
the next; a way from a bookshelf's screen to the catalogue narrowed to
it; the page of a series narrowed to a bookshelf.

**S1 The catalogue narrowed to a bookshelf** · frontend, backend

```gherkin
Given editions with copies on two bookshelves the reader belongs to,
      one of them with a copy on each

When the reader narrows their catalogue to one of the two

Then Libris answers the editions with a copy on it, in the order and
     the pages of the catalogue
	And each with its copies on every bookshelf of the reader
	And the screen lists them under the bookshelf chosen
	And choosing every bookshelf shows the whole catalogue again
```

The rows, the order and the pages are the catalogue's (catalogue S1, S2).
A bookshelf with no copy reads *Les ouvrages de Salon apparaîtront ici.*,
the bookshelf's name in it, in the rows' place. Libris not answering
reads as the catalogue's own (catalogue S4). Proof: the catalogue's
operation with a bookshelf verified by Contracteer on both sides; backend
scenario test over HTTP, three cases: an edition of the other bookshelf
left out and the edition on both answered with its two copies, fifty-one
editions on the bookshelf in two pages, a bookshelf with no copy
answering an empty page; frontend scenario test over the fakes, three
cases: a bookshelf chosen, every bookshelf chosen again, the sentence of
a bookshelf with no copy.

**S2 The search within a bookshelf** · frontend, backend

```gherkin
Given editions the words find on two bookshelves of the reader

When the reader searches for the words, their catalogue narrowed to one
     of the two

Then Libris answers the editions of that bookshelf the words find, as a
     search answers them
	And the screen lists them
```

The search is the catalogue's (`specs/search.md`), its nearest matches
too, among the editions of the bookshelf alone. Words that find nothing
there read *Aucun ouvrage ne correspond à « astérix » dans Salon.*, the
bookshelf's name after the words; with every bookshelf chosen the
sentence is the search's own. Choosing another bookshelf keeps the words
in the box and searches them there. Proof: backend scenario test over
HTTP, words and a bookshelf at once answering the editions of the
bookshelf the words find; frontend scenario test over the fakes, three
cases: words typed with a bookshelf chosen, the sentence naming the
bookshelf, another bookshelf chosen with the box keeping its words.

**S3 The series of a bookshelf** · frontend, backend

```gherkin
Given a series with editions on two bookshelves of the reader, and
      another with editions on one alone

When the reader opens the series, their catalogue narrowed to a
     bookshelf

Then Libris answers each series with an edition on it, and no other
	And for each the number of its editions on that bookshelf, the cover
	    of the first of them as a shelf reads, and the kind they share
	And the screen lists them, each with that cover and that count
```

The switch keeps the bookshelf chosen, from the ouvrages to the series
and back. The count, its word and the cover follow series-list S2 and S3,
read over the editions of the bookshelf alone: a series of ten tomes, two
of them on the bookshelf, reads *2 tomes* under the cover of the first of
the two. A row leads to the series' page, which shows every tome. The
series' search box narrows the rows listed (`specs/series-search.md`);
words that find nothing read *Aucune série ne correspond à « gaston »
dans Salon.* A bookshelf with no series reads *Les séries de Salon
apparaîtront ici.* Proof: the series' operation with a bookshelf verified
by Contracteer on both sides; backend scenario test over HTTP, three
cases: a series with no edition on the bookshelf left out, the count and
the cover those of the bookshelf, the kind read over its editions on the
bookshelf; frontend scenario test over the fakes, three cases: the switch
keeping the bookshelf, the sentence of a bookshelf with no series, words
typed with a bookshelf chosen and their sentence.

**S4 A bookshelf that is not the reader's** · backend

```gherkin
Given a bookshelf the reader does not belong to

When the reader asks for their catalogue narrowed to it

Then Libris answers an empty page that names no next
```

As for an id that names no bookshelf, the two never told apart; asked for
the series, Libris answers none. Proof: contract example
`200_NOT_MY_BOOKSHELF` verified by Contracteer on both operations;
backend scenario test over HTTP, two cases for each operation: an id that
names no bookshelf, a bookshelf the reader does not belong to, holding
editions the reader also has on their own.

**S5 The selector lists the reader's bookshelves** · frontend

```gherkin
Given a reader of several bookshelves, one of them their default

When they open their catalogue

Then the screen shows every bookshelf as the choice made
	And offers every bookshelf first, then their default, then the others
	    by name
```

The names are ordered ignoring case and accents, as the home page orders
them (bookshelves S1). A reader of one bookshelf has no selector. The
selector is there once the reader's bookshelves have arrived: while they
come, and when Libris does not answer them, the catalogue shows whole
with no selector and no message. While the answer to a choice comes, the
rows shown stay, with no skeleton, until it replaces them. Proof:
frontend scenario test over the fakes, four cases: the order of the
choices, one bookshelf and no selector, the bookshelves not answered and
the whole catalogue with no selector, the rows staying until the answer.

**S6 The choice survives a visit** · frontend

```gherkin
Given a catalogue narrowed to a bookshelf

When the reader opens one of its ouvrages and comes back

Then the selector shows the bookshelf
	And the screen lists its ouvrages
```

The address carries the bookshelf chosen, `/catalogue?bibliotheque=<id>`,
beside the words when there are some, and nothing for every bookshelf; a
choice replaces the address in the history instead of adding one. An
address with a bookshelf of the reader opens narrowed to it, on either
side of the switch. One with an id that is not a bookshelf of the reader
reads as none: the whole catalogue, every bookshelf shown as the choice,
and Libris is not asked for it. The *Catalogue* tab opens the ouvrages of
every bookshelf. Proof: frontend scenario test over the router and the
fakes, four cases: back from an ouvrage's page, the bookshelf and the
rows as left; the *Catalogue* tab, every bookshelf; an address with a
bookshelf of the reader, opened narrowed; an address with an id that is
not theirs, the whole catalogue and no request with it.

## Screen

Mockups: <https://claude.ai/artifact/7rhD6bSTcTqBfhQNpHRkGz>, one
artboard per state marked *drawn* below, exported as
`specs/bookshelf-filter/<n>-<state>.jpg` in the same order.
No route of its own: the catalogue's, `/catalogue` and
`/catalogue/series`, the bookshelf in `?bibliotheque=`.

Top to bottom on a phone: the header of the catalogue, its line now *Les
ouvrages de vos bibliothèques.*; the selector; the switch; the search
box; the list, or what stands in its place; the tab bar. The selector is
not sticky: it scrolls away with the list.

The selector is a list that drops under the line showing the choice made:
closed, one line reading *Toutes les bibliothèques* or the bookshelf's
name, with no label, its accessible name *Bibliothèque*; a tap opens the
choices under it, *Toutes les bibliothèques* then the bookshelves in the
order of S5; a tap on one chooses it and closes the list. It is the same
on both sides of the switch.

`docs/DESIGN.md` changes with this spec, proposed here and written with
its task: U04 gains the choice of one value among a few with one always
made, which is neither the *Choice among many*, a block that adds to a
list, nor the *List of several choices*; the *No match* and empty state
paragraphs of U05 gain the sentences that name a bookshelf.

States:

- **Closed** (S5), drawn: the selector reading *Toutes les
  bibliothèques* under the header, over the switch, the search box and
  the rows.
- **Open** (S5), drawn: the choices under the line, over the switch,
  the search box and the first rows, the one made marked.
- **Narrowed** (S1), drawn: the selector reading a bookshelf's name,
  the rows of its ouvrages, one of them naming two bookshelves.
- **Empty bookshelf** (S1), drawn: *Les ouvrages de Bureau apparaîtront
  ici.* under the search box.
- **Nothing in the bookshelf** (S2), drawn: words in the box, *Aucun
  ouvrage ne correspond à « dune » dans Salon.* in the rows' place.
- **Series narrowed** (S3), drawn: the switch on *Séries*, the
  selector reading the bookshelf, the rows with the counts of the
  bookshelf.
- **No series in the bookshelf** (S3): *Les séries de Salon apparaîtront
  ici.*, as the empty bookshelf, not drawn again.
- **No selector** (S5): the catalogue as it is today, for a reader of
  one bookshelf and while the bookshelves are not there, not drawn again.

## Contract

Release `v1.3.0` of `camory/libris-api`, after the wish list's `v1.2.0`.
Nothing changes in an existing answer:
one query parameter is added to two operations, and a request without it
is answered as today.

- `GET /api/v1/editions`: query parameter `bookshelf`, optional, a uuid,
  the id of a bookshelf the reader belongs to; the editions with a copy
  on it, each with its copies on every bookshelf of the reader. With `q`,
  `tag` and `after`, they narrow together. → `200` `CataloguePage` as
  today, an empty page for an id that names no bookshelf or one the
  reader does not belong to (example `200_NOT_MY_BOOKSHELF`); `400` for
  one that is not an id.
- `GET /api/v1/series`: the same parameter; the series with an edition on
  the bookshelf. → `200` as today, no series for such an id; `400` for one
  that is not an id, which the operation did not answer before.
- `Series`: no field changes. With `bookshelf`, `editionCount`,
  `coverUrl` and `kind` are read over the editions of the series on that
  bookshelf; their descriptions say so.

## Done

On the Pixel, from the installed app on staging, as a reader of two
bookshelves: open *Catalogue* and read *Toutes les bibliothèques* over
the switch. Open the selector and choose a bookshelf: its ouvrages alone,
one of them still naming the other bookshelf. Search a title that sits on
the other bookshelf: the sentence naming the bookshelf chosen. Empty the
box and choose *Séries*: the selector still on the bookshelf, the series
with a tome on it, each counted there. Open one: every tome of the
series. Come back with the phone's button: the series of the bookshelf.
Tap the *Catalogue* tab: *Toutes les bibliothèques* and the whole
catalogue. As a reader of one bookshelf: no selector.

## Tasks

- T335 — S1, S4 the catalogue — backend
- T336 — S2 — backend
- T337 — S3 the series and the kind, S4 the series — backend
- T338 — S3 the count and the cover — backend
- T339 — S5 the order, one bookshelf — frontend
- T340 — S1 a bookshelf chosen, every bookshelf again, S5 the rows staying —
  frontend
- T341 — S6, S5 the bookshelves not answered — frontend
- T342 — S1 a bookshelf with no copy — frontend
- T343 — S2 words typed — frontend
- T344 — S2 the sentence, another bookshelf chosen — frontend
- T345 — S3 a bookshelf with no series — frontend
- T346 — S3 the switch — frontend
- T347 — S3 words that find none — frontend
