# Reading

**Why:** PRD §4.4. On an ouvrage's page a reader says where they are with
it, *À lire*, *En cours*, *Lu* or *Abandonné*, and gives it stars, sees
what the rest of the household thought, and finds on the home page what
they are reading and what they mean to read next.
Now, because the family uses Libris and §1 promises "who is reading what,
and what did they think of it", which nothing answers yet.
**Status:** done 2026-12-02

## Scenarios

A reading is one reader's part in one edition, never in a copy: two copies
of the same edition in the house make one reading per reader, and a reading
outlives the copies it was set on, as the edition does (PRD §3). It holds a
state and a rating from 1 to 5 whole stars, each optional and neither
depending on the other; a reading with neither is no reading. A reader sets
their own reading alone, on the ouvrage's page or on the card of its ISBN,
and sees the readings of the whole household on every ouvrage of their
catalogue. Notes, dates, a history of readings, the catalogue filtered or
marked by reading state, another reader's lists, and the readings of
borrowed books and of wishes are not in this spec.

**S1 A reader sets their reading** · frontend, backend

```gherkin
Given an ouvrage of the reader's catalogue they have no reading of

When they choose a state and give it stars

Then Libris answers their reading with each change
	And the ouvrage's card shows the state chosen and the stars given
	And Libris answers it with the ouvrage from then on
```

Each change is saved on its own: a tap on a state or a star saves it, and
the screen shows the new value once Libris answers, not before. A save
sends the whole reading, the value not changed as it stands. Proof: the set
operation verified by Contracteer on both sides, its `200` case; backend
scenario test over HTTP, the ouvrage then answered with the reading as the
reader's; frontend scenario test over the fakes, two cases: the state, the
stars.

**S2 A reader clears their reading** · frontend, backend

```gherkin
Given a reader with a reading of an ouvrage

When they tap the chosen state and tap the shown stars

Then the ouvrage's card shows no state and no stars
	And Libris answers the ouvrage with no reading of theirs
```

A tap on the chosen state clears the state, and a tap on the star of the
shown rating clears the rating; each is saved on its own, as in S1. The
save that leaves neither makes Libris forget the reading. Proof: the set
operation verified by Contracteer on both sides, its `204` case; backend
scenario test over HTTP, the ouvrage then answered with no reading of the
reader's; frontend scenario test over the fakes, two cases: the state, the
stars.

**S3 A reading Libris refuses** · backend

```gherkin
Given a reader and an ouvrage of their catalogue

When they set a reading Libris cannot keep

Then Libris answers that the reading is refused, naming the field
	And their reading stays as it was
```

Two cases: a rating outside 1 to 5, a state Libris does not know. The
screen sends neither: its stars are five and its states four. An id that
is not one is refused as everywhere and is not a case here. Proof: contract
example `400_RATING_OUT_OF_RANGE` verified by Contracteer on both sides;
backend scenario test over HTTP, one per case, the refusal and its field
asserted, no code.

**S4 An ouvrage outside the reader's catalogue** · backend

```gherkin
Given an edition none of whose copies sits on a bookshelf the reader
      belongs to

When they set a reading of it

Then Libris answers that there is no such ouvrage
	And keeps no reading
```

Two cases: an edition Libris does not know, one whose copies sit only on
bookshelves the reader does not belong to. The screen offers it only in a
race with an owner removing the last copy, which reads as S9. Proof:
contract example `404_NOT_IN_MY_CATALOGUE` verified by Contracteer on both
sides; backend scenario test over HTTP, one per case.

**S5 The household's readings** · frontend, backend

```gherkin
Given an ouvrage of Léa's catalogue,
      and readings of it by Léa, by Tom and by Zoé

When Léa opens it

Then Libris answers Léa's reading as hers, and Tom's and Zoé's as the
     household's
	And the ouvrage's card shows under Léa's reading one line for Tom and
	    one for Zoé, in the order of their names
```

A line shows the reader's name, their state and their stars, each when it
has one. The order of the names ignores case and accents. A reader with no
reading of the ouvrage has no line. The viewer's catalogue decides: Tom's
reading shows to Léa even when the ouvrage has left Tom's own catalogue.
Proof: the shape of the ouvrage's answer verified by Contracteer on both
sides; backend scenario test over HTTP, Léa's reading not among the
household's; frontend scenario test over the fakes, two cases: with the
household's readings, with none.

**S6 A reading kept out of the catalogue** · backend

```gherkin
Given a reader with a reading of an ouvrage, its one copy on their
      bookshelves

When an owner removes that copy

Then the reader's lists no longer show the ouvrage
	And when a copy of it is added again, Libris answers their reading as
	    it was
```

Leaving a bookshelf is not a capability yet and is not a case. Proof:
backend scenario test over HTTP: the copy removed, the lists answered
without the ouvrage; a copy added from its ISBN, the ouvrage answered with
the reading unchanged.

**S7 The reader's current readings** · frontend, backend

```gherkin
Given a reader with two ouvrages *En cours*, one *À lire* and one *Lu*

When they open the home page

Then Libris answers the ouvrages *En cours*, the last state set first,
     and the ouvrage *À lire*
	And the home page shows the block *En cours* then the block *À lire*,
	    above *Mes bibliothèques*
	And a row opens the ouvrage's page
```

A row reads as a row of the catalogue. A block with no ouvrage is not
shown, and nor is one ouvrage outside the reader's catalogue (S6). Only a
change of state moves an ouvrage to the top of its list: a rating does
not. Libris answers each list whole, with no limit. The home page shows
*En cours* whole, and of *À lire* the three last set: past three, *Voir
tout* under them shows the whole list in place, for as long as the reader
stays on the home page. Proof: the list operation verified by Contracteer
on both sides; backend scenario test over HTTP on a fixed clock, the order
and the rating that does not move a row; frontend scenario test over the
fakes, four cases: both blocks, the block *À lire* alone, five ouvrages
*À lire* showing three until *Voir tout*, a row opening the ouvrage's
page.

**S8 A reading set from the card of an ISBN** · frontend

```gherkin
Given the card of an ISBN, a copy of it on a bookshelf the reader
      belongs to

When they choose a state and give it stars

Then the card shows the state chosen and the stars given
	And the ouvrage's page shows the same reading
	And the card shows the household's readings as the page does
```

The card carries the state, the stars and the household's lines as the
ouvrage's page does, set and cleared as in S1 and S2, once it shows a copy
of the reader's catalogue: one already there, or the one just added. The
card of an ISBN with no such copy carries none of them. Proof: frontend
scenario test over the fakes, three cases: the card of an ouvrage already
there showing its reading and the household's, a state set after an add,
the card with no copy carrying none, which runs before the reading does.

**S9 Libris unavailable** · frontend

```gherkin
Given a reader on an ouvrage's page, on the card of an ISBN or on the
      home page

When they ask Libris something and Libris does not answer

Then the screen says to try again later
	And nothing changes
```

Four cases: choosing a state, choosing the stars, the readings of the
card of an ISBN, the home page's readings. On a card the message sits
under the stars and the reading shows as it was. On the card of an ISBN
whose readings Libris does not answer, the message takes the place of the
states, the stars and the household's lines, and the rest of the card
shows as it does without them. On the home page one message takes the
place of the two blocks, and *Mes bibliothèques* shows as it does without
them. A refusal the
screen never provokes (S3, S4) reads the same way. Proof: frontend
scenario test with the API failing, one per case.

## Screen

Mockups: <https://claude.ai/artifact/XuMEeZqKuR4sBhDchAb6fY>, one artboard
per state below, exported as `specs/reading/<n>-<state>.jpg` in the same
order.

**Ouvrage's page**, route `/catalogue/ouvrages/{id}`, as today, with in
the card, right under the bookshelves' rows, with no label:

- **The reader's reading**: the four states *À lire*, *En cours*, *Lu*,
  *Abandonné* as four chips, the chosen one pressed; under it five stars,
  *Note : 1 étoile* to *Note : 5 étoiles* their names, filled up to the
  rating. While a state or a star is sent, a spinner takes the place of
  the tapped state's word or of the star, and neither the states nor the
  stars accept anything until Libris answers.
- **The household's readings**, under the stars: one line per other
  reader with a reading, the name, then the state and the stars.

**Card of an ISBN**, route `/isbn`, as today, with the same two at the
same place in the card, when it shows a copy of the reader's catalogue.

On both, the summary moves above the publisher's fields, which become the
card's last part.

**Home page**, route `/`, as today; between the header and
*Mes bibliothèques*: the block *En cours*, then the block *À lire*, each
with its label and one catalogue row per ouvrage. *À lire* shows three
rows at most, then the text button *Voir tout* right under them, its word
on the label's left edge; a tap shows every row and the button goes.

States:

- **No reading** (S1): the card with no state pressed and five empty
  stars; no line of the household.
- **Set** (S1): a state pressed, three stars filled.
- **Saving** (S1): *Lu* tapped on the reading *Set*, a spinner in its
  chip, *En cours* still pressed.
- **The household's** (S5): under the stars two lines, one with a state
  and stars, one with a state alone.
- **Unavailable** (S9): *Erreur lors de l'enregistrement, veuillez
  réessayer plus tard.* under the stars, above the household's lines, the
  reading as it was.
- **Card added** (S8): the card of an ISBN after an add, its copy's row,
  no state pressed and five empty stars.
- **Home with readings** (S7): *En cours* with two rows, *À lire* with one.
- **Home with more** (S7): *En cours* with two rows, *À lire* with three
  of its five and *Voir tout*.
- **Home without** (S7): neither block, the home page as today.
- **Home unavailable** (S9): *Erreur lors du chargement, veuillez
  réessayer plus tard.* above *Mes bibliothèques*.

Not drawn: the card of an ISBN whose readings Libris does not answer (S9),
the message of the home page in the place of the states, the stars and the
household's lines.

## Contract

Release `v0.20.0` of `camory/libris-api`, after `v0.19.0`, written with
Tophe. Two operations are added, one changes its answer.

- `PUT /api/v1/me/readings/{bookId}`, body `Reading` → `200` `Reading`;
  `204` when the body holds no state and no rating, the reading
  forgotten; `400` `Problem` `/problems/validation` on the field refused,
  its code not enumerated, for a rating outside 1 to 5 or an unknown
  state, and for an id that is not one; `404` `Problem`
  `/problems/not-found` when no copy of the edition sits on a bookshelf
  the reader belongs to. Keys `200_SET_READING`, `204_FORGET_READING`,
  `400_RATING_OUT_OF_RANGE`, `404_NOT_IN_MY_CATALOGUE`.
- `GET /api/v1/books/{id}` → `200` `BookWithReadings` in place of `Book`:
  a `Book` with `myReading`, the reader's `Reading` or null, and
  `readings`, an array of `HouseholdReading`, a `Reading` with its
  `reader` `{id, displayName}`, the other readers' alone, in no promised
  order: the screen sorts them (S5). Its problems are unchanged.
- `GET /api/v1/me/readings?state=READING|TO_READ` → `200` an array of
  `Book`, the ouvrages of the reader's catalogue whose reading has that
  state, the last state set first; `400` `Problem` `/problems/validation`
  for a state absent or unknown.

```yaml
Reading:
  state: ReadingState | null    # TO_READ, READING, FINISHED, ABANDONED
  rating: integer 1..5 | null
```

The catalogue's `Book` stays as it is: its pages carry no reading. The
lookup and the add are unchanged: the card of an ISBN asks
`GET /api/v1/books/{id}` for the reading of the ouvrage it shows. The add
answers a copy with no id of its ouvrage: after an add, the card looks its
ISBN up again and reads the id there.
The edit, `PUT /api/v1/books/{id}`, still answers a `Book`: the ouvrage's
page keeps the readings it shows across an edit.

## Done

On the Pixel, from the installed app on staging: scan a book the house
lacks, add it, and on its card choose *À lire*; go home and read it under
*À lire*. Open *One Piece* tome 1, choose *En cours* and give four stars;
go home and read it under *En cours*. On the second account of the family,
open the same ouvrage and read the first account's reading under the
stars; choose *À lire* and read it on the home page.
Back on the first account, choose *Lu*: the ouvrage leaves *En cours*.
Then tap *Lu* again and the fourth star: the card shows no reading.
Checked by Tophe on staging, recorded on 2026-12-02.

## Tasks

- T192 — S4, the backend on `v0.20.0` — backend
- T193 — S1, S3 — backend
- T194 — S2 — backend
- T195 — S5 — backend
- T196 — S7 — backend
- T197 — S6 — backend
- T198 — S1 the state, the frontend on `v0.20.0` — frontend
- T199 — S1 the stars — frontend
- T200 — S2 — frontend
- T201 — S5 — frontend
- T202 — S9 a state and the stars — frontend
- T203 — S8 — frontend
- T204 — S7 but *Voir tout* — frontend
- T205 — S7 *Voir tout* — frontend
- T206 — S9 the home page — frontend
