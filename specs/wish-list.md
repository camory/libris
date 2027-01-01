# Wish list

**Why:** PRD §4.6. A reader says which ouvrages they want, from the scan in
a bookshop or from a form, and every reader who shares a bookshelf with
them reads those wishes on one page, before a birthday or in front of a
shelf; the wish becomes a copy in one tap. Now, because the family asks
"what do we get next" outside Libris, and the page is where the missing
tomes of the series (§4.5) will later stand beside the wishes.
**Status:** done 2027-01-01
Checked by Tophe on staging, recorded on 2027-01-01.

## Scenarios

A wish is one reader's, for one edition, with the instant it was made: a
fact of its own, not an edition with no copy. Any edition can be wished,
one Libris holds or not, with or without ISBN, and one the reader has a
copy of. Wishing an edition Libris does not hold makes Libris hold it,
with no copy. A wish is seen by its reader and by the readers who share
with them: those who belong to at least one bookshelf its reader belongs
to. It ends by its reader alone: taken back by hand, or gone when that
reader adds a copy of the edition.

The lookup, its card, its form and the add are those of
`specs/fast-entry.md`, `specs/edition-form.md`, `specs/lookup-page.md`,
`specs/photo-scan.md` and `specs/card-answers.md`; the ouvrage's page is
that of `specs/edition-page.md`, its pencil that of
`specs/held-edition-edit.md`. Four sentences of those specs stop holding
with this one: in `specs/edition-page.md`, that an ouvrage with no copy on
the reader's bookshelves is not found, and that the page has no button
under its card; in `specs/fast-entry.md`, that the add's button reads
*Ajouter à ma bibliothèque*; in `specs/bookshelf.md` and
`specs/edition-form.md`, that the add's button is gone once the ouvrage
is added.

The two buttons, wherever they show, are one line: the add, wide, and the
wish, a square at its right. They show under the lookup's card, always;
under the form of an ouvrage, in the place of the add's button; and on
the page of an ouvrage the reader has no copy of. On the page of an
ouvrage the reader has a copy of, nothing shows, as today, but the wish's
square alone when the reader wishes it.

Not in this spec: saying to the others, and not to the wisher, that a
wish is being bought; a note, a priority or a quantity on a wish; a wish
for a series or for a title Libris cannot describe; the reading and the
tags of a wished ouvrage the reader has no copy of; anything about the
wishes on the home page, a count included; choosing the bookshelf at the
add; a second copy of a book without ISBN from the lookup; a notice when
a reader wishes; a view of every reader's wishes for the admin; a search
in the wishes; a switch between rows and covers; the missing tomes, which
belong to series tracking; a page of the reader's own.

**S1 A reader wishes an ouvrage Libris holds** · frontend, backend

```gherkin
Given an edition Libris holds, with no copy on a bookshelf the reader
      belongs to
	And the reader does not wish it

When the reader wishes it

Then the reader has a wish for the edition, made now
	And the edition has no copy more than before
	And the wish's square shows as wished
	And the card says the reader wishes it
```

Two cases: from the lookup's card, from the ouvrage's page reached through
another reader's wish. Proof: contract examples of the wish, verified by
Contracteer on both sides; backend scenario test over HTTP, the wish then
read on the wishes' page; frontend scenario test over the fakes, one per
case.

**S2 A reader wishes an ouvrage Libris does not hold** · frontend, backend

```gherkin
Given what a lookup or a photo scan says of an edition Libris does not
      hold

When the reader wishes it

Then Libris holds the edition, as the reader sent it, with no copy
	And the reader has a wish for it
	And the screen shows its card, *Dans aucune de vos bibliothèques*,
	    the wish's square as wished
	And a later lookup of its ISBN answers the held edition and the wish
```

Three cases: from the card of an ISBN; from the form, the fields as
corrected; from a form with no ISBN, where the last line does not apply.
The edition is written as the add writes it, its cover the one chosen;
the form is refused as the add's is (edition-form). Proof: contract
example of the wish of an edition sent whole, verified by Contracteer on
both sides; backend scenario test over HTTP, one with an ISBN and one
without, the edition then read from its page; frontend scenario test over
the fakes, one per case.

**S3 Wishing twice keeps the first wish** · backend

```gherkin
Given a reader's wish for an edition, made yesterday

When the reader wishes the edition again

Then the reader has one wish for it, made yesterday
```

Proof: backend scenario test over HTTP.

**S4 The reader takes their wish back** · frontend, backend

```gherkin
Given a reader's wish for an edition

When the reader taps the wish's square

Then the reader has no wish for the edition
	And nothing is asked first
	And the square shows as before a wish
	And the card no longer names the reader among those who wish it
	And the edition stays held
```

A reader takes back their own wish alone: nothing on a screen acts on
another reader's. Proof: contract example verified by Contracteer on both
sides; backend scenario test over HTTP, the wish gone from the wishes'
page and the edition still answered by its ISBN; frontend scenario test
over the fakes, from the lookup's card and from the ouvrage's page.

**S5 Wishing an ouvrage of the catalogue asks first** · frontend

```gherkin
Given the lookup's card of an ouvrage with a copy on a bookshelf the
      reader belongs to

When the reader taps the wish's square

Then the question *Vous avez déjà cet ouvrage. L'ajouter à vos
     souhaits ?* takes the place of the two buttons
	And the check makes the wish, and the buttons come back, the square
	    as wished
	And the cross makes no wish, and the buttons come back as they were
```

Two cases: the check, the cross. The question is the screen's alone:
Libris accepts a wish for any edition. Taking the wish back asks nothing
(S4). Proof: frontend scenario test over the fakes, one per case, no wish
asked of Libris before the check.

**S6 A wish ends when its reader adds a copy** · frontend, backend

```gherkin
Given a reader's wish for an edition
	And another reader's wish for it

When the reader adds a copy of the edition

Then the reader has no wish for it
	And the other reader's wish stays
	And the card shows the copy, the square as before a wish
```

Four cases on the backend: the add from the lookup on the default
bookshelf, the same on another bookshelf the reader owns, the add by the
edition's id (S7); and a copy added by another reader on a bookshelf the
first belongs to, which ends nothing. The add's answer says the wish is
gone, so the card asks nothing more. Proof: backend scenario test over
HTTP, one per case; frontend scenario test over the fakes, the card after
the add.

**S7 A wish becomes a copy from the ouvrage's page** · frontend, backend

```gherkin
Given the page of an ouvrage the reader has no copy of, reached from the
      wishes' page

When the reader taps the add

Then the edition has one copy more, on the reader's default bookshelf
	And no second edition is held, with or without ISBN
	And the page shows the copy's row, and no button under the card
```

The add is asked by the edition's id, nothing of the edition sent: the
one way to add a copy of a held edition that has no ISBN. The reader's
own wish goes with it (S6); another reader's stays, and the card still
names them. Proof: contract example of the add by the edition's id,
verified by Contracteer on both sides; backend scenario test over HTTP,
an edition without ISBN, held once after the add; frontend scenario test
over the fakes, my wish and another reader's.

**S8 The card names who wishes the ouvrage** · frontend, backend

```gherkin
Given an edition Libris holds
	And the wishes for it of readers who share a bookshelf with the reader

When the reader looks its ISBN up or opens its page

Then Libris answers whether the reader wishes it, and the others who do
	And the card says it in one line, the reader last
```

Libris answers it with or without a copy of the reader's. The line, by
who wishes:

| Who wishes | The line |
|---|---|
| nobody | no line |
| the reader alone | *Dans mes souhaits* |
| Camille | *Souhaité par Camille* |
| Camille and David | *Souhaité par Camille et David* |
| Camille and the reader | *Souhaité par Camille et moi* |
| Camille, David and the reader | *Souhaité par Camille, David et moi* |

The others are named by name, ignoring case and accents. Proof: the
contract's example of the lookup of a held edition, carrying a wish of
each kind, verified by Contracteer on both sides; backend scenario test
over HTTP, with a copy and without; frontend scenario test over the
fakes, one per line of the table.

**S9 A wish is seen by the readers who share with its reader** · backend

```gherkin
Given a reader's wish for an edition
	And a second reader who belongs to one bookshelf the first belongs to
	And a third who belongs to none

When each looks the edition's ISBN up and asks for the wishes

Then Libris answers the wish to the second
	And answers the third no wish, and names the first nowhere
```

The membership role does not count: a guest sees an owner's wishes and
an owner a guest's. A wish whose reader stops sharing with another is
kept and no longer seen by them; Libris has no way to end a sharing yet
(PRD §4.3), and that case is proven with it. Proof: backend scenario test
over HTTP.

**S10 The ouvrage's page opens through a wish** · frontend, backend

```gherkin
Given an edition with no copy on a bookshelf the reader belongs to

When the reader opens its page

Then Libris answers the edition, with no copy, when the reader wishes it
     or a reader who shares with them does
	And the page shows its card, *Dans aucune de vos bibliothèques*, who
	    wishes it, the pencil and the two buttons
	And shows no reading and no tag
	And Libris answers that there is no such ouvrage otherwise
```

Three cases: the reader's wish, the wish of a reader who shares with
them, the wish of a reader who does not. The pencil opens the form of
`specs/held-edition-edit.md`: while it shows, *Enregistrer* stands in the
place of the two buttons, which come back once the form is saved or
closed. The reader's reading and the tags of an ouvrage are still read
and set through a copy alone. A reader who removes their last copy leaves
the page as today (remove-copy S2), wished or not. Proof: contract
example of an edition answered with no copy, verified by Contracteer on
both sides; backend scenario test over HTTP, one per case; frontend
scenario test over the fakes, the page and its form.

**S11 The wishes of everyone newest first** · frontend, backend

```gherkin
Given the wishes of the reader and of the readers who share with them
	And an edition wished by two of them

When the reader opens the wishes' page

Then Libris answers every wished edition once, with who wishes it and
     since when
	And the page shows one row per ouvrage, the latest wish first
	And the row of the edition wished by two names both, the reader last,
	    and stands at the later of the two wishes
	And each row says since when, in the words of the table below
```

The list is whole: no limit and no pages. A row's ouvrage reads as a row
of the catalogue does (row-title). Since when, counted in calendar days
on the phone's clock, the number rounded down:

| The wish was made | The row says |
|---|---|
| today | *aujourd'hui* |
| yesterday | *hier* |
| 2 to 6 days ago | *il y a 3 jours* |
| 7 to 29 days ago | *il y a 1 semaine*, *il y a 2 semaines*, up to 4 |
| 30 to 364 days ago | *il y a 1 mois*, up to 12, a month being 30 days |
| 365 days ago or more | *il y a 1 an*, *il y a 2 ans*, a year being 365 days |

Proof: contract example of the wishes, verified by Contracteer on both
sides; backend scenario test over HTTP, the order and the edition wished
by two; frontend scenario test over the fakes, the rows and their words;
unit test of the words since when, one case per line of the table and
its edges.

**S12 The reader chooses whose wishes show** · frontend, backend

```gherkin
Given the wishes' page, showing everyone's wishes

When the reader opens the reader's line and chooses Camille

Then the line reads *Camille* and its list is closed
	And the page shows the ouvrages Camille wishes alone
	And each row stands at Camille's own wish and says since when she
	    made it, still naming everyone who wishes the ouvrage
	And the address holds the choice
```

The list reads *Tous les lecteurs*, *Moi*, then every reader who shares
with the reader, by name, one with no wish included, with no count; the
chosen one carries a check. The tab opens on *Tous les lecteurs*, each
time; the phone's back button, from an ouvrage's page, comes back to the
reader chosen. An address naming a reader who does not share with the
reader shows everyone's wishes. Proof: backend scenario test over HTTP,
the readers answered: one with no wish there, one who shares nothing
absent; frontend scenario test over the fakes, four cases: Camille,
*Moi*, back to *Tous les lecteurs*, the tab tapped again.

**S13 A row says the ouvrage is in the catalogue** · frontend, backend

```gherkin
Given a wish for an edition with a copy on a bookshelf the reader belongs
      to

When the reader opens the wishes' page

Then Libris answers the edition with its copies on the reader's
     bookshelves
	And its row says *Dans* and the bookshelf's name, under who wishes it
	And the rows of the other ouvrages say nothing of the kind
```

One line per bookshelf holding a copy, by name, as the card's rows.
Proof: backend scenario test over HTTP; frontend scenario test over the
fakes.

**S14 A row opens the ouvrage's page** · frontend

```gherkin
Given the wishes' page

When the reader taps a row

Then the ouvrage's page shows, the wishes' tab still the one shown
	And the two buttons stand under its card when the reader has no copy
	    of it
	And the wish's square alone, as wished, when the reader has a copy
	    and wishes it
	And nothing when the reader has a copy and does not wish it
```

Three cases. The wishes' page has no button on a row: a wish is taken
back from the ouvrage's page (S4). Coming back to the wishes' page asks
the wishes anew. Proof: frontend scenario test over the fakes, one per
case.

**S15 No wish to show** · frontend

```gherkin
Given nobody whose wishes show wishes anything

When the reader opens the wishes' page

Then the page keeps the reader's line
	And says under it what will fill the page
```

Three cases: everyone, *Les souhaits des lecteurs de vos bibliothèques
apparaîtront ici.*; *Moi*, *Vos souhaits apparaîtront ici.*; Camille,
*Ses souhaits apparaîtront ici.*, the line over it naming her. Proof: frontend scenario test
over the fakes, one per case.

**S16 Libris does not answer** · frontend

```gherkin
Given a reader on the wishes' page, or tapping the wish's square

When Libris does not answer

Then the screen says to try again later, where the answer would stand
	And the wish's square stays as it was
```

Three cases: the wishes' page, which shows its title and nothing of the
wishes; a wish; a wish taken back. Proof: frontend scenario test with the
API failing, one per case.

**S17 Nothing starts while a wish is sent** · frontend

```gherkin
Given a wish, or a wish taken back, on its way to Libris

When the reader taps the add, the square, the magnifier or a way in

Then nothing starts until the answer
```

The rule of lookup-page S4, with the wish beside the add; the add
running holds the square too. Proof: frontend scenario test over the
fakes, a wish held unanswered.

**S18 Four tabs** · frontend

```gherkin
Given any screen

When the reader looks at the tab bar

Then it shows four tabs: home, the scan, the catalogue, the wishes
	And none stands in a circle
	And the one of the screen shown is in accent, the others not
```

The wishes' tab is the one way to the wishes: the home page says nothing
of them. Proof: unit test of the tab bar, one case per tab.

**S19 The add names the default bookshelf** · frontend

```gherkin
Given a reader whose default bookshelf is *Bibliothèque de Chloé*

When the two buttons show

Then the add reads *Bibliothèque de Chloé*
	And a name too long for its line is cut, with an ellipsis
```

The add puts the copy on the default bookshelf, as today; the button now
says which. Proof: frontend scenario test over the fakes, the name read
from the reader's default bookshelf; the cut checked by hand on the
Pixel, with *Bibliothèque de Christophe* at 360.

**S20 A wish from the lookup and what follows it are one ouvrage** · frontend

```gherkin
Given a book with no ISBN, wished from the lookup's form
	And its card, which took the form's place

When the reader adds it from the card

Then Libris is asked for a copy of the edition it holds, by its id
	And nothing of the edition is sent again
	And the card shows the copy, the square as before a wish
```

Five cases: the add; the wish taken back then made again from the card,
asked by the edition's id as from the ouvrage's page (S1); the wish after
an add, asked by the id the add answered, once the question of S5 is
answered; the add after an add, a second copy of the one edition, asked
by that id too; and the pencil, which the card loses. Once a wish or an add has
made Libris hold the edition, the card stands for that edition: sent
whole a second time, a book with no ISBN would be held twice, its wish
left on the first. The same holds with an ISBN, where it changes nothing
a reader sees. The card of an edition Libris holds has no pencil
(edition-form), and this one has none either: what is left to correct is
corrected from the ouvrage's page. The wish ends with the add (S6).
Proof: frontend scenario test over the fakes, what is asked of Libris and
the pencil gone, one per case.

## Screen

Mockups: <https://claude.ai/artifact/Boy4uPpkSUNbGWFtknV21Q>, the group
*The design as decided*, artboards D1 to D14, exported as
`specs/wish-list/<n>-<state>.jpg` in the same order. The groups under it
are the explorations that led there and bind nothing.

### What `docs/DESIGN.md` gains with this spec

Written into the document on the feature's branch, to reach `main` with
the feature:

- **U03, the tab bar**: four equal columns in place of three, in this
  order: *Accueil* (`House`), *Ajouter* (`ScanBarcode`), *Catalogue*
  (`Library`), *Souhaits* (`Gift`). Every tab is its icon alone, `accent`
  when its screen shows and `muted` otherwise; the circle on `accent` is
  gone, and the scan is a tab as the others.
- **U03, the dock**: the line of buttons under a card or a form stays
  docked above the tab bar, as the form's primary button does today.
- **U04, the primary button**: it may share its line with one square
  button at its right, 8 apart, and its label may be a name in place of a
  verb in the infinitive, the name of where the action puts the thing: a
  glyph at 22 before it, the name cut with an ellipsis when the line is
  too short. *One per card or form, and never two side by side* becomes:
  one primary button, with at most one square button beside it.
- **U04, a new control, the square button**: a second action of the
  card, beside the primary button: a 50 square, radius 12, its glyph at
  22, named by its `aria-label`. It has two states. Before, it is filled
  as the primary button, on `accent` with its glyph in white. Done, it
  is outlined in `accent`, 1.5, on a faint tint of `accent`, its glyph in
  `accent`, and it is `aria-pressed`; a tap undoes the action, with no
  question. While it is sent, a spinner takes the glyph's place.
- **U04, a mark on a glyph**: the glyph of a button that adds is the icon
  of the tab the thing goes to, with a small plus on its top right
  corner, bare, with no disc; the plus becomes a check once done.
- **U04, a question in the place of the buttons**: the line of buttons
  turns into a question as a row does (row action): the sentence, the
  cross *Annuler* in `muted`, the check in `accent`, since nothing is
  destroyed.
- **U04, a new control, the list of one choice**: shaped as the list of
  several choices, a line 50 tall on `surface` that reads the value
  chosen, the chevron at its right; its list opens 4 under it, over the
  content, one row per value, the check in `accent` on the chosen one; a
  tap chooses and closes the list.
- **U06, the card**: one line more under the bookshelf rows, of their
  shape, the gift before the words, who wishes the ouvrage; the gift in
  `accent` when the reader is among them.
- **U07**: `Gift` joins the icons.
- **U08**: *souhait* joins the words; the words since when (S11).

### The two buttons

One line, docked above the tab bar.

- **The add**: the primary button, as wide as the line leaves, the
  library with its plus before the name of the reader's default
  bookshelf; named *Ajouter à* and the bookshelf's name for a screen
  reader. Busy, it reads *Ajout en cours…*, as today.
- **The wish**: the square button, the gift with its plus, named *Ajouter
  à mes souhaits*; once wished, the gift with a check, named *Retirer de
  mes souhaits*.
- **The question** (S5): in the place of both, *Vous avez déjà cet
  ouvrage. L'ajouter à vos souhaits ?*, the cross *Annuler*, the check
  *Ajouter à mes souhaits*.
- **A wish or a wish taken back that fails** (S16): *Erreur lors de
  l'enregistrement, veuillez réessayer plus tard.* as a message over the
  line of buttons, which stays as it was. D14.

Where the line shows:

- **The lookup, `/isbn`**: under the card, with or without a copy of the
  reader's, and under the form, of an ouvrage Libris holds or not. The
  card gains the line of who wishes (S8), under its bookshelf rows.
- **The ouvrage's page** with no copy of the reader's (S10, S14): under
  the card. With a copy and the reader's wish: the square alone, at the
  right of its line. With a copy and no wish of the reader's: no line.
  While the pencil's form shows, *Enregistrer* alone.

### The wishes' page

Route `/wishes`, the wishes' tab in `accent`; the reader chosen is in the
address, `/wishes?reader={id}`, *Moi* being the reader's own id. The page
of an ouvrage opened from a row is `/wishes/editions/{id}`, the same page
as `/catalogue/editions/{id}`, the wishes' tab in `accent`.

Top to bottom on a phone:

- the title *Souhaits*, with no hint;
- the reader's line, a list of one choice named *Lecteur*, reading *Tous
  les lecteurs*;
- the rows, one per ouvrage, each a link to its page: the cover, small,
  or its stand-in; the overline, série · tome, when the ouvrage has a
  series; the title; the authors; a line, the gift, who wishes and since
  when joined by a middle dot (*Camille, David et moi · aujourd'hui*),
  the reader named *moi*; under it, on the rows concerned, one line per
  bookshelf of the reader's holding a copy, the book and *Dans
  Bibliothèque de Chloé* (S13).

States:

- **Loading**: the title, the reader's line, the skeletons of three
  rows.
- **Shown** (S11): the rows. D8.
- **Choosing a reader** (S12): the list open under the line, over the
  rows. D9.
- **A reader chosen** (S12): the line reads the reader's name, or *Moi*.
  D10.
- **Nothing to show** (S15): the gift as the empty state's icon over the
  sentence of the case. D11.
- **Unavailable** (S16): the title, then *Erreur lors du chargement,
  veuillez réessayer plus tard.* as the page's one message, with no
  reader's line.

Not drawn, built from these words: the loading and the unavailable
states of the wishes' page; the ouvrage's page with no copy while its
form shows. Every artboard was checked in the light scheme alone.

## Contract

Release `v1.2.0` of `camory/libris-api`, after `v1.1.0`, written with
Tophe. Five operations are added; one answers more often; no byte of an
existing answer changes but two fields.

- `ReadersView` gains `myWish`, the reader's `Wish` or null, and `wishes`,
  an array of `ReaderWish`, the wishes of the other readers who share
  with the reader, both required. It comes so wherever the view does:
  `IsbnLookup`, `PhotoScan`, `AnnotatedEdition`, `AddedCopy`. The wishes
  are answered with or without a copy of the reader's, and never with a
  null `id`; the readings and the tags still come with a copy alone. A
  `Wish` is its `wishedAt`, a date-time; a `ReaderWish` is a `Wish` with
  its `reader`. The example `OnePiece2Owned` carries a wish of each kind.
- `PUT /api/v1/me/wishes/{editionId}`, no body → `200` `Wish`, made now
  or kept from before; `400` for an id that is not one; `404` when Libris
  holds no such edition. Keys `200_WISH_ONE_PIECE_2`,
  `404_NO_SUCH_EDITION`. It is what the ouvrage's page sends.
- `DELETE /api/v1/me/wishes/{editionId}` → `204`, with or without a wish
  there; `400` for an id that is not one. Key
  `204_TAKE_BACK_ONE_PIECE_2`.
- `POST /api/v1/me/wishes`, request a `NewEdition` → `201`
  `WishedEdition`, the `editionId` of the edition stored and the readers'
  view of it: the edition is created when its ISBN is unknown or absent,
  else written with the fields sent, as the add does, and gets no copy;
  `400` the validation problem. Keys `201_WISH_ONE_PIECE_1`,
  `400_NOT_AN_ISBN`. It is what the lookup's square sends, card or form.
- `GET /api/v1/wishes` → `200` `Wishes`: `readers`, the other readers who
  share with the reader, in no promised order, one with no wish included:
  the screen sorts them by name, whatever the contract's description
  says until its next release; `editions`,
  every edition wished by the reader or by one of them, the one with the
  latest wish first, each a `WishedBy`: an `Edition`, with its copies on
  the reader's bookshelves, and its `wishes`, the `ReaderWish` of
  everyone who wishes it, the reader's own among them, the latest first.
  The page narrows to a reader and orders again by itself; it knows the
  reader's own wish by the id `GET /api/v1/me` answers.
- `POST /api/v1/bookshelves/{id}/editions/{editionId}/copies`, no body →
  `201` `AddedCopy`; `400` for an id that is not one; `404` for a
  bookshelf the reader does not own, and for an edition Libris does not
  hold. Keys `201_ADD_ONE_PIECE_2`, `404_NOT_MY_BOOKSHELF`,
  `404_NO_SUCH_EDITION`.
- `GET /api/v1/editions/{id}` → `200` also when the reader has no copy of
  the edition and wishes it, or a reader who shares with them does:
  `copies` is then empty, `myReading` null, `readings` and `tags` empty.
  `404` otherwise, under its key `404_NOT_IN_MY_CATALOGUE`.

An add, by either operation, answers `myWish` null: the reader's wish
went with the copy (S6). A `wishedAt` may carry any offset; a screen reads
the instant, not the text.

The backend goes first, then the frontend: every change adds.

## Done

On the Pixel, from the installed app on staging, with the second
account, which shares a bookshelf with yours.

The bar shows four tabs and no circle. Scan an ouvrage Libris does not
hold: the add reads your default bookshelf's name; tap the gift: the
square turns to its check and the card reads *Dans mes souhaits*. Open
the wishes' tab: the ouvrage is the first row, *moi · aujourd'hui*. On
the second account, open the wishes' tab and read your wish under your
name; scan the same ouvrage: *Souhaité par* and your name; tap the gift,
then read on yours *Souhaité par* their name *et moi*, and one row naming
both on the wishes' page. Choose the second account's reader in the
line: its wishes alone; open one, press back: still its wishes; tap the
tab: *Tous les lecteurs*. Choose a reader with no wish and read the
sentence.

From the row of your wish, open the ouvrage and tap the gift: the wish
is gone from the page and from the list. Wish it again, then tap the add
from its page: the copy's row shows, the buttons leave, and the wishes'
page names the second account alone on that row, with *Dans* and your
bookshelf's name. Scan an ouvrage you have and tap the gift: the question
shows; the cross puts the buttons back, the check makes the wish.
Photograph a book with no ISBN, wish it from the form, find it in the
wishes, open it, add it: one ouvrage in the catalogue, not two.

## Tasks

- T306 — S1 — backend
- T307 — S2 with an ISBN, S3 — backend
- T308 — S10 the reader's wish, S2 without ISBN — backend
- T309 — S4 — backend
- T310 — S8 with a copy — backend
- T311 — S8 without a copy, S10 the wish of a reader who shares, of one who
  does not — backend
- T312 — S9, S12 — backend
- T313 — S11, S13 — backend
- T314 — S6 the default bookshelf, another bookshelf, a copy added by
  another reader — backend
- T315 — S7, S6 by the edition's id — backend
- T316 — S8 — frontend
- T317 — S1 from the card, S2 from the card — frontend
- T318 — S4 from the card — frontend
- T319 — S2 from the form, from a form with no ISBN — frontend
- T320 — S1 from the page, S4 from the page — frontend
- T321 — S18, S16 the wishes' page — frontend
- T322 — S11 — frontend
- T323 — S13 — frontend
- T324 — S12 the tab tapped again — frontend
- T325 — S15 — frontend
- T326 — S12 Camille, *Moi*, back to *Tous les lecteurs* — frontend
- T327 — S19 — frontend
- T328 — S5 — frontend
- T329 — S6 — frontend
- T330 — S16 a wish, a wish taken back — frontend
- T331 — S17 — frontend
- T332 — S7, S10 the page and its form — frontend
- T348 — S20 — frontend
- T334 — S14 — frontend
