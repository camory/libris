# Reading

**Why:** PRD §4.4. On an ouvrage's page a reader says where they are with
it, *À lire*, *En cours*, *Lu* or *Abandonné*, gives it stars and writes
what they thought, sees what the rest of the household thought, and finds
on the home page what they are reading and what they mean to read next.
Now, because the family uses Libris and §1 promises "who is reading what,
and what did they think of it", which nothing answers yet.
**Status:** draft

## Scenarios

A reading is one reader's part in one edition, never in a copy: two copies
of the same edition in the house make one reading per reader, and a reading
outlives the copies it was set on, as the edition does (PRD §3). It holds a
state, a rating from 1 to 5 whole stars and a note, each optional and none
depending on another; a reading with none of the three is no reading. A
reader sets their own reading alone, and sees the readings of the whole
household on every ouvrage of their catalogue, notes included. Dates, a
history of readings, private notes, the catalogue filtered or marked by
reading state, another reader's lists, the readings of borrowed books and
of wishes, and a reading set from anywhere but the ouvrage's page are not
in this spec.

**S1 A reader sets their reading** · frontend, backend

```gherkin
Given an ouvrage of the reader's catalogue they have no reading of

When they choose a state, give it stars and write a note

Then Libris answers their reading with each change
	And the ouvrage's page shows it under *Ma lecture*
	And Libris answers it with the ouvrage from then on
```

Each change is saved on its own: a tap on a state or a star saves it, the
note is saved by its check, and the screen shows the new value once Libris
answers, not before. A save sends the whole reading, the two values not
changed as they stand. A note keeps its line breaks; a note of spaces alone
is no note. Proof: the set operation verified by Contracteer on both sides,
its `200` case; backend scenario test over HTTP, the ouvrage then answered
with the reading as the reader's; frontend scenario test over the fakes,
three cases: the state, the stars, the note.

**S2 A reader clears their reading** · frontend, backend

```gherkin
Given a reader with a reading of an ouvrage

When they tap the chosen state, tap the shown stars and empty the note

Then the ouvrage's page shows no state, no stars and no note
	And Libris answers the ouvrage with no reading of theirs
```

A tap on the chosen state clears the state, a tap on the star of the shown
rating clears the rating, and an emptied note saved by its check clears
the note; each is saved on its own, as in S1. The save that leaves none of
the three makes Libris forget the reading. Proof: the set operation
verified by Contracteer on both sides, its `204` case; backend scenario
test over HTTP, the ouvrage then answered with no reading of the reader's;
frontend scenario test over the fakes, three cases: the state, the stars,
the note.

**S3 A reading Libris refuses** · backend

```gherkin
Given a reader and an ouvrage of their catalogue

When they set a reading Libris cannot keep

Then Libris answers that the reading is refused, naming the field
	And their reading stays as it was
```

Three cases: a rating outside 1 to 5, a note over 2000 characters, a state
Libris does not know. The screen sends none of them: its stars are five,
its states four, and its note field holds 2000 characters at most. Proof:
contract example `400_RATING_OUT_OF_RANGE` verified by Contracteer on both
sides; backend scenario test over HTTP, one per case, the refusal and its
field asserted, no code; the note field's bound by the field's own test.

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
race with an owner removing the last copy, which reads as S8. Proof:
contract example `404_NOT_IN_MY_CATALOGUE` verified by Contracteer on both
sides; backend scenario test over HTTP, one per case.

**S5 The household's readings** · frontend, backend

```gherkin
Given an ouvrage of Léa's catalogue,
      and readings of it by Léa, by Tom and by Zoé

When Léa opens it

Then Libris answers Léa's reading as hers, and Tom's and Zoé's as the
     household's
	And the page shows under *Lectures de la maison* one row for Tom and
	    one for Zoé, in the order of their names
```

A row shows the reader's name, their state, their stars and their note
whole, each when it has one. A reader with no reading of the ouvrage has no
row, and with no other reading the block is not shown. The viewer's
catalogue decides: Tom's reading shows to Léa even when the ouvrage has
left Tom's own catalogue. Proof: the shape of the ouvrage's answer verified
by Contracteer on both sides; backend scenario test over HTTP, Léa's
reading not among the household's; frontend scenario test over the fakes,
two cases: with the household's readings, with none.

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
change of state moves an ouvrage to the top of its list: a rating or a note
does not. Each list is whole, with no limit. Proof: the list operation
verified by Contracteer on both sides; backend scenario test over HTTP on a
fixed clock, the order and the rating that does not move a row; frontend
scenario test over the fakes, three cases: both blocks, the block *À lire*
alone, a row opening the ouvrage's page.

**S8 Libris unavailable** · frontend

```gherkin
Given a reader on an ouvrage's page or on the home page

When they ask Libris something and Libris does not answer

Then the screen says to try again later
	And nothing changes
```

Four cases: choosing a state, choosing the stars, saving the note, the home
page's readings. On the ouvrage's page the message sits under the block
*Ma lecture* and the reading shows as it was; the note keeps what was
typed. A refusal the screen never provokes (S3, S4) reads the same way.
Proof: frontend scenario test with the API failing, one per case.

## Screen

Mockups: <https://claude.ai/artifact/XuMEeZqKuR4sBhDchAb6fY>, one artboard
per state below, exported as `specs/reading/<n>-<state>.jpg` in the same
order.

**Ouvrage's page**, route `/catalogue/ouvrages/{id}`, as today; under the
card, top to bottom:

- **Ma lecture**, a block with its label: the four states *À lire*,
  *En cours*, *Lu*, *Abandonné* as one choice, the chosen one pressed;
  under it five stars, *Note : 1 étoile* to *Note : 5 étoiles* their names,
  filled up to the rating; under them the note field, boxed, *Mes notes*
  its placeholder, growing with its text, with at its right the check
  *Enregistrer*, absent while the text is the one saved. While a state, a
  star or the note is sent, a spinner takes the place of the tapped
  state's word, of the star or of the check, and the block accepts nothing
  until Libris answers.
- **Lectures de la maison**, a block with its label, one row per other
  reader with a reading: the name in the row title step, under it the
  state and the stars, then the note whole in `body`.

**Home page**, route `/`, as today; between the header and
*Mes bibliothèques*: the block *En cours*, then the block *À lire*, each
with its label and one catalogue row per ouvrage.

States:

- **No reading** (S1): *Ma lecture* with no state pressed, five empty
  stars, the empty field; no *Lectures de la maison*.
- **Set** (S1): a state pressed, three stars filled, a note of two lines.
- **Saving** (S1): *Lu* tapped on the reading *Set*, a spinner in its
  part, *En cours* still pressed.
- **Note typed** (S1): the field changed, the check *Enregistrer* at its
  right.
- **The household's** (S5): *Lectures de la maison* with two rows, one
  with a note, one with a state alone.
- **Refused** (S8): *Erreur lors de l'enregistrement, veuillez réessayer
  plus tard.* under *Ma lecture*, the reading as it was.
- **Home with readings** (S7): *En cours* with two rows, *À lire* with one.
- **Home without** (S7): neither block, the home page as today.

## Contract

Release `v0.20.0` of `camory/libris-api`, after `v0.19.0`, written with
Tophe. Two operations are added, one changes its answer.

- `PUT /api/v1/me/readings/{bookId}`, body `Reading` → `200` `Reading`;
  `204` when the body holds no state, no rating and no note, the reading
  forgotten; `400` `Problem` `/problems/validation` on the field refused,
  its code not enumerated, for a rating outside 1 to 5, a note over 2000
  characters or an unknown state, and for an id that is not one; `404`
  `Problem` `/problems/not-found` when no copy of the edition sits on a
  bookshelf the reader belongs to. Keys `400_RATING_OUT_OF_RANGE`,
  `404_NOT_IN_MY_CATALOGUE`.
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
  notes: string | null          # at most 2000 characters
```

The catalogue's `Book` stays as it is: its pages carry no reading.

## Done

On the Pixel, from the installed app on staging: open *One Piece* tome 1,
choose *En cours*, give four stars, write a note of two lines and save it;
go home and read it under *En cours*. On the second account of the
family, open the same ouvrage and read the first account's reading under
*Lectures de la maison*; choose *À lire* and read it on the home page.
Back on the first account, choose *Lu*: the ouvrage leaves *En cours*.
Then tap *Lu* again, the shown star and empty the note: the page shows no
reading.

## Tasks

Filled by the planner.
