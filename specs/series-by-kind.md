# Series by kind

**Why:** PRD §4.5 and §3. A name the house holds as a manga and as a
livre, *Les Carnets de l'apothicaire*, reads as two series, each with its
row, its page, its cover and its count, where today one row mixes the
tomes of both and counts them together. Now, because the house already
holds such names, and the gaps and the missing tomes of §4.5 are numbered
by kind: they read wrong on a mixed series.
**Status:** planned

## Scenarios

A series is matched by its name and its kind: the name as PRD §3 says,
ignoring case, accents and the spaces at its ends, and the kind of the
edition that names it. Two series of the house may therefore bear one
name, under two kinds, and every edition of a series has the series'
kind. A name is still spelled one way in the house, whatever the kind.

This spec amends the rule of PRD §3, *Series … matched by name*;
`specs/series-list.md` S2, whose series of mixed kinds, answered with no
kind and counted in tomes, no longer exists; and
`specs/held-edition-edit.md` S5, whose "no two series of the house match
so" no longer holds (S3). `docs/ARCHITECTURE.md` D12 gains the kind in a
series and in what keeps two series apart; `docs/GLOSSARY.md` gains the
kind in *Series*.

Out of scope: merging two series, or moving a whole series to another
kind, in one gesture, which is done edition by edition; a filter of the
series list by kind; the missing tomes and the highest tome published,
which stay in §4.5; two series of the same name and the same kind. The
series search (`specs/series-search.md`) is unchanged: it reads names, so
two series of one name are found together.

**S1 An ouvrage lands on the series of its name and its kind** · backend

```gherkin
Given a series of the house under one kind

When a reader adds an ouvrage naming that series, of that kind

Then the edition is in that series

When a reader adds an ouvrage naming that series, of another kind

Then the house holds a second series of that name, of that other kind
	And the edition is in it
	And the first series keeps its editions
```

Two cases: the kind the house holds, the kind it lacks. Proof: backend
scenario test over HTTP, one per case: the house holding tomes of *One
Piece* as a manga, a manga added in *One Piece*: the series' page of the
manga answering it too; a livre added in *One Piece*: the series of the
reader's catalogue answering *One Piece* twice, a manga and a livre, the
manga's count unchanged.

**S2 An ouvrage whose kind changes changes series** · backend

```gherkin
Given an edition in a series

When a reader saves it with another kind and the same series' name

Then the edition is in the series of that name and that kind, the one
     the house holds or a new one
	And it has left the series it was in
```

Two cases: the house holds the name under the new kind; it does not.
Proof: backend scenario test over HTTP, one per case: the house holding
*Astérix* as a BD and one album of it saved as a livre by mistake, that
album saved as a BD: the BD's page answering it, the series of the
reader's catalogue answering *Astérix* once; a tome of a manga saved as a
livre, the house holding no livre of that name: the series answered
twice.

**S3 A name is spelled one way whatever the kind** · backend

```gherkin
Given two series of the house bearing one name, under two kinds

When a reader saves an edition of one with that name in other capitals,
     other accents or spaces at the ends

Then both series take the spelling sent, for every edition of each

Given a series of the house under one kind

When a reader adds an ouvrage of another kind, naming it in other
     capitals or other accents

Then the new series bears the house's spelling
```

The respelling of held-edition-edit S5 is the name's, not the series':
matching the edition's own series' name before the save, the name sent
respells every series of the house that bears it. An add under a kind the
house lacks creates a series under the spelling the house holds, as an
add lands on a held name without respelling it. No two series of the
house differ by their spelling alone. Two adds at the same moment of one
new name, under two kinds and in two spellings, are not guarded against:
they may leave two spellings, which the next respelling of the name puts
right. Proof: backend scenario test over
HTTP, one per case: the house holding *One Piece* as a manga and as a
livre, a tome of the manga saved with *ONE PIECE*: the series of the
reader's catalogue answering *ONE PIECE* twice, and the series' names
*ONE PIECE* alone; the house holding *One Piece* as a manga, a livre
added in *one piece*: its series answered as *One Piece*.

**S4 A name under several kinds is listed once per kind** · frontend, backend

```gherkin
Given editions of one series' name on the reader's bookshelves, under
      two kinds

When the reader opens the series of their catalogue

Then Libris answers two series of that name, one per kind
	And each with its kind, the count of its own editions and the cover
	    of its own first edition
	And the screen lists one row for each
```

A series always has a kind: the answer of series-list S2 with no kind is
gone, and so is its count in tomes for a mixed series. The words of the
count follow the series' kind:

| Kind of the series | One | More |
|---|---|---|
| BD | *1 album* | *6 albums* |
| MANGA, BOOK | *1 tome* | *3 tomes* |

Proof: the shape of the answer, its kind never null, verified by
Contracteer on both sides; backend scenario test over HTTP, three tomes
of a manga and two livres under one name, the tome 1 of each with its own
cover: two series answered, 3 and 2, each its cover; frontend scenario
test over the fakes, the two rows shown.

**S5 A series says whether its name is shared** · backend

```gherkin
Given a series' name on the reader's bookshelves under two kinds

When the reader asks the series of their catalogue, or one of the two

Then Libris answers each as sharing its name

When the reader asks the series of one bookshelf, which holds one of the
     two kinds alone

Then Libris answers that series as sharing its name still

Given a series on the reader's bookshelves, and a series of the same name
      and another kind on a bookshelf they do not belong to

When the reader asks the series of their catalogue

Then Libris answers the series as not sharing its name
```

A name is shared when the reader's catalogue, every bookshelf they belong
to, holds it under more than one kind. The bookshelf asked
(`specs/bookshelf-filter.md`) narrows the series answered, never what
*shared* reads, so a row is written the same with and without the filter;
what another reader holds out of the reader's sight changes nothing.
Three cases: shared; shared and filtered; not shared, the other kind out
of sight. Proof: backend scenario test over HTTP, one per case, the first
asking the list and the page of one series.

**S6 The kind is written under a shared name** · frontend

```gherkin
Given a series that shares its name, and one that does not

When the reader opens the series of their catalogue

Then the row of the first shows its kind before its count, under its name
	And the row of the second shows its count alone

When the reader opens the page of each

Then the hint of the first shows its kind before its count
	And the hint of the second shows its count alone
```

The name stands alone on both, as today. The kind in the words of the
glossary, with a capital, *Livre*, *BD*, *Manga*, then a middle dot and
the count: *Manga · 3 tomes*. Nowhere else: an ouvrage's row and its page already show its kind. Proof:
frontend scenario test over the fakes, the list and the page, one shared
and one not; the look is checked by hand on the Pixel.

**S7 Series of one name are listed by kind** · frontend

```gherkin
Given series of one name under three kinds

When the reader opens the series of their catalogue

Then the screen lists them by name, as before
	And those of one name as livre, BD, then manga
```

Proof: frontend unit test of the order.

**S8 The page of a series shows the editions of its kind** · frontend, backend

```gherkin
Given a series' name on the reader's bookshelves under two kinds

When the reader opens the page of one of the two series

Then Libris answers the editions of that series alone, with its kind, its
     count and its cover
	And the gaps are read over those editions alone
```

Each series has its own address; series-page S1 to S4 hold of each,
unchanged. Proof: the shape verified by Contracteer on both sides;
backend scenario test over HTTP, tomes 1 and 3 of a manga and tomes 1 and
2 of livres under one name: the manga's page answering its two tomes, the
livres' theirs.

**S9 The series field follows the kind of the form** · frontend, backend

```gherkin
Given a series of the house held under one kind

When the reader types its name in the series' field of a form of that
     kind

Then the name is suggested, once
	And the field says Existante

When the reader changes the kind of the form

Then the field says Nouvelle
	And the name is suggested still

Given a name the house holds under two kinds

When the reader types it in the series' field

Then the name is suggested once
```

The suggestions of edition-form S7 stay the names of the whole house,
under every kind, each once: a name the house has written is proposed to
the livre as to the manga, and lands under the house's spelling (S3).
*Existante* and *Nouvelle* say what the add will do: the first when the
house holds a series of that name and of the form's kind, the second when
the add creates one, read again when the kind of the form changes. Libris
answers each name of a series some held edition carries with the kinds it
is carried under. Proof: the names with their kinds verified by
Contracteer on their shape on both sides; backend scenario test over
HTTP, a name held as a manga and as a livre answered once with both
kinds, a name no edition carries not answered; unit test of the rule,
*Existante* for a held name and kind, *Nouvelle* for a held name under
another kind and for an unknown name; frontend scenario test over the
fakes, the field read before and after the kind changes.

**S10 A series of mixed kinds becomes one series per kind** · backend

```gherkin
Given a series the house holds with editions of two kinds, before this
      release

When Libris starts on this release

Then the house holds one series of that name per kind, each with the
     editions of its kind
	And the series of the kind with the most editions keeps the address
	    of the series there was
	And on a tie the first of livre, BD, manga keeps it
```

Nothing corrects a kind: an album saved as a livre by mistake makes a
series of livres with one ouvrage, which shows the mistake, and saving it
as a BD brings it back (S2). A series of one kind is untouched, address
included. Two cases: a majority, a tie. Proof: backend persistence test
of the migration, one per case; then, checked by hand on staging after
the deploy, its three series of mixed kinds on 2027-01-02: *Les Carnets
de l'apothicaire* (3 livres, 3 mangas, the livres keeping the address),
*Les Aventures de Tintin* (1 BD, 3 livres), *Une aventure d'Astérix*
(2 BD, 1 livre).

## Screen

Mockups: <https://claude.ai/artifact/T2PR8yQS8akpj8Xu7tH1Aw>, one
artboard per state below, exported as
`specs/series-by-kind/<n>-<state>.jpg` in the same order. Routes
unchanged: `/catalogue/series`, the series list, and
`/catalogue/series/{id}`, the series page.

The series list (`specs/series-list.md`) changes in one place: the row of
a series that shares its name shows, on the line under the name and
before the count, its kind with a capital and a middle dot, *Manga · 3
tomes*, *Livre · 3 tomes*, *BD · 6 albums*, the whole line in `muted` as
the count is today. The name is unchanged. The rows of one name follow
each other, livre, BD, manga (S7).

The series page (`specs/series-page.md`) changes in one place: the hint
of a series that shares its name opens with its kind the same way,
*Manga · 3 tomes dans vos bibliothèques.* The title and the band's
*Couverture de* name the series' name alone.

The form (`specs/edition-form.md`) changes no word: *Existante* and
*Nouvelle* as today, read with the kind of the form (S9).

States:

- **Listed, a shared name** (S4, S6, S7): the series list with two rows
  of one name, each with its kind before its count and its own cover,
  among rows that show their count alone.
- **Page, a shared name** (S6, S8): the page of one of the two, its kind
  opening the hint, its own tomes and gaps.

## Contract

Release `v1.4.0` of `camory/libris-api`, after `v1.3.0`; nothing in it
breaks an answer a side reads today, so the backend moves first, then the
frontend.

- `Series.kind`: always a `Kind`, never null; the kind the editions share
  goes. `SeriesWithEditions` follows, being a `Series`.
- `Series` gains `sharesName`, a required boolean, true when the reader's
  catalogue holds a series of this name under another kind (S5), whatever
  `bookshelf` is asked.
- `GET /api/v1/series` and `GET /api/v1/series/{id}`: unchanged but for
  the schema; a name may be answered by two series.
- `GET /api/v1/series-name-kinds`, beside `GET /api/v1/series-names`: the
  names of the series some held edition carries, each once, with the
  kinds it is carried under → `200`, an array of `SeriesNameKinds`,
  `name` and `kinds`, one at least, in no promised order.
  `GET /api/v1/series-names` stays as it is and is removed later, by a
  task of its own, once nothing reads it.

No operation gains an example: none takes an input for one to fix, and
Contracteer verifies an answer's shape, never its values.

## Done

On staging, from the phone: the series list shows *Les Carnets de
l'apothicaire* twice, *Livre · 3 tomes* and *Manga · 3 tomes*, each row
with its own cover, each opening its own page with its kind in the hint
and its own tomes. An album of *Les Aventures de Tintin* kept as a livre,
saved as a BD from its form, leaves the row of livres for the row of BD;
once the last has moved, one row is left, its count alone. On the form of
a new livre, a name held as a manga alone is suggested and reads
*Nouvelle*.

## Tasks

- T349 — S9 the names with their kinds, S5 not shared — backend
- T350 — S1, S2, S4, S10 — backend
- T351 — S3 — backend
- T352 — S5 shared, shared and filtered, S8 — backend
- T353 — S4, S7 — frontend
- T354 — S6 the list — frontend
- T355 — S6 the page, S8 — frontend
- T356 — S9 — frontend
