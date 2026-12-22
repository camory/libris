# Home page

**Why:** PRD §4.9. On the home page a reader sees what came into the house
lately, the last ouvrages added to the bookshelves they belong to, whoever
added them, and reads their lists of ouvrages as strips of covers.
Now, because the family adds ouvrages every week and nothing shows what
the others brought in: the catalogue reads as a shelf does, by name.
**Status:** done 2026-12-14

## Scenarios

The latest ouvrages are those of the reader's catalogue, each once, in the
order of their latest copy: the instant the most recent of its copies was
added, among the copies sitting now on the bookshelves the reader belongs
to. Who added a copy changes nothing. Libris answers ten at most, asked
for when the home page opens and not again while it stays open. The home
page shows them in the strip *Derniers ajouts*, and the two lists of
`specs/reading.md` S7, *En cours* and *À lire*, become strips too: this
spec replaces how S7 shows them, and neither what they hold nor their
order. An ouvrage may show in *Derniers ajouts* and in a reading strip at
once. Who added an ouvrage and when, the catalogue ordered by date, a
bookshelf's own latest ouvrages, *Voir tout* and a refresh in place are
not in this spec.

**S1 The latest ouvrages of the catalogue** · frontend, backend

```gherkin
Given a bookshelf Léa and Tom belong to,
      and an ouvrage Léa added to it, then one Tom added, then one Léa
      added

When Léa opens the home page

Then Libris answers the three ouvrages, the last added first
	And the home page shows them in that order in the strip *Derniers
	    ajouts*
```

The order is Libris's: the screen sorts nothing. Proof: the operation
verified by Contracteer on both sides; backend scenario test over HTTP on
a clock the test moves, the order asserted and Tom's ouvrage at its place;
frontend scenario test over the fakes, the strip in the order of the
answer.

**S2 An ouvrage with several copies** · backend

```gherkin
Given an ouvrage with a copy added first of all to one of the reader's
      bookshelves,
      and other ouvrages added after it

When a second copy of it is added to another of their bookshelves

Then Libris answers the ouvrage once, first
```

Proof: backend scenario test over HTTP on a clock the test moves.

**S3 A copy removed** · backend

```gherkin
Given an ouvrage answered first among the latest

When an owner removes its most recent copy

Then Libris answers the ouvrage at the place of the copy that stays, or
     not at all
```

Two cases: an earlier copy stays on one of the reader's bookshelves, and
the ouvrage falls back to that copy's place; the copy was its last there,
and the ouvrage leaves. Proof: backend scenario test over HTTP on a clock
the test moves, one per case.

**S4 A bookshelf the reader does not belong to** · backend

```gherkin
Given a bookshelf Léa does not belong to, holding the house's most
      recent copies

When Léa asks for the latest ouvrages

Then Libris answers none of them from that bookshelf
	And once an owner adds Léa to it, Libris answers them at the place of
	    their own dates
```

Two cases: an ouvrage whose only copy sits there is not answered, and one
with an earlier copy on a bookshelf of Léa's stays at that copy's place;
the bookshelf joined, its copies count from the instant each was added,
not from the instant Léa joined. Proof: backend scenario test over HTTP on
a clock the test moves, one per case.

**S5 Ten ouvrages at most** · backend

```gherkin
Given eleven ouvrages added one after the other to the reader's
      bookshelves

When they ask for the latest ouvrages

Then Libris answers the ten last added
```

Proof: backend scenario test over HTTP on a clock the test moves.

**S6 Copies added at the same instant** · backend

```gherkin
Given two ouvrages whose latest copies were added at the same instant

When the reader asks for the latest ouvrages

Then Libris answers them in the order of the catalogue
```

The copies older than the adding instant share one, the migration's. The
order of the catalogue is that of `specs/catalogue.md` S1. Proof: backend
scenario test over HTTP, two ouvrages added without the clock moving.

**S7 The strips of the home page** · frontend

```gherkin
Given a reader with two ouvrages *En cours*, five *À lire*,
      and latest ouvrages

When they open the home page

Then the home page shows the strips *En cours*, *À lire* and *Derniers
     ajouts*, in that order, above *Mes bibliothèques*
	And the strip *À lire* shows its five ouvrages
```

Each reading strip shows its list whole, in the order of
`specs/reading.md` S7, and nothing follows its last ouvrage. A reading
strip with no ouvrage is not shown, as its block was not. Proof: frontend
scenario test over the fakes.

**S8 Under a cover** · frontend

```gherkin
Given a strip of the home page

When the reader looks at one of its ouvrages

Then they read under its cover the series and the volume number, or the
     title
	And a tap on it opens the ouvrage's page
```

A manga of a series with a volume number reads as the series' name and
the number, *One Piece 12*, with no word for the tome; every other ouvrage
reads as its title: a BD or a livre, of a series or not, *Astérix le
Gaulois*, and a manga with no series or with no volume number. The words
hold on two lines: a series' name too long is cut and its number always
shows, *Les Carnets de l'apothi… 12*; a title too long is cut at its end.
An ouvrage with no cover shows the stand-in. The three strips read the
same way. Proof: frontend scenario test over the fakes, five cases: a
manga of a series, a BD of a series, an ouvrage with no series, a manga of
a series with no volume number, an item opening the ouvrage's page; the
cut and the stand-in checked by hand on the Pixel.

The cut is the screen's: the page holds the name whole, and the screen
cuts it at the width under the cover, the number kept apart.

**S9 No latest ouvrage** · frontend

```gherkin
Given a reader whose catalogue holds no ouvrage

When they open the home page

Then the home page shows no strip *Derniers ajouts*
	And *Mes bibliothèques* shows as it does without it
```

While Libris has not answered, nothing stands in the strip's place.
Proof: frontend scenario test over the fakes.

**S10 The latest ouvrages unavailable** · frontend

```gherkin
Given a reader with ouvrages *En cours* and *À lire*

When they open the home page and Libris does not answer the latest
     ouvrages

Then the screen says to try again later in the place of the strip
     *Derniers ajouts*
	And the strips *En cours* and *À lire* show as they do without it
```

Three cases: the latest ouvrages fail and the reading strips show; the
readings fail, their message in their place as in `specs/reading.md` S9,
and the strip *Derniers ajouts* shows under it; both fail, and the screen
says it once, in the place of the reading strips, nothing in the place of
the strip *Derniers ajouts*. Proof: frontend scenario test with the API
failing, one per case.

## Screen

Mockups: <https://claude.ai/artifact/8ntk6Whkj8vLR6gsVRc6LK>, one board
per state below, exported as `specs/home/<n>-<state>.jpg` in the same
order.

**Home page**, route `/`, as today, its content top to bottom: the strip
*En cours*, the strip *À lire*, the strip *Derniers ajouts*, *Mes
bibliothèques*, the revision.

Each of the three is a strip, which `docs/DESIGN.md` gains with this
spec (U06), under its label; the words under a cover are those of S8.

*Derniers ajouts* shows ten ouvrages at most and nothing after the last.
*Voir tout* leaves the home page.

States:

- **Home strips** (S1, S7, S8): *En cours* with two ouvrages, *À lire*
  with five, *Derniers ajouts* with ten; a manga as its series and
  number, a BD and a livre as their titles, a series' name cut before its
  number, a stand-in.
- **Home latest alone** (S7): no reading, *Derniers ajouts* alone above
  *Mes bibliothèques*.
- **Home without** (S9): an empty catalogue, no strip, the home page as
  today.
- **Home latest unavailable** (S10): *Erreur lors du chargement, veuillez
  réessayer plus tard.* in the place of *Derniers ajouts*, the reading
  strips above it.

Not drawn: the readings failing while the latest ouvrages come (S10),
their message in their place and the strip *Derniers ajouts* under it.

`specs/reading.md` changes with this spec, in the same pull request: the
sentences of its S7 and of its *Screen* that described rows, three rows of
*À lire* and *Voir tout* now point here, and of the frontend scenario
tests of its S7, the cases of *Voir tout* and of the row opening the
ouvrage's page leave. What S7 answers, its order and its backend stay.

## Contract

Release `v0.22.0` of `camory/libris-api`, after `v0.21.0`, written with
Tophe. One operation is added; nothing else changes.

- `GET /api/v1/me/latest-books`, no parameter → `200` an array of `Book`,
  ten at most: the ouvrages of the reader's catalogue, the one whose
  latest copy was added last first.

The `Book` is the catalogue's, as it is: it carries no adding instant and
no adder. The reading strips ask `GET /api/v1/me/readings` as today.

## Done

On the Pixel, from the installed app on staging: open the home page and
read the three strips in their order, a manga of a series under its cover
as its series and number, every other ouvrage as its title, an album of
Astérix among them. Scroll *Derniers ajouts* sideways to
its tenth ouvrage; tap one and land on its page. Scan a book the house
lacks, add it, go home and find it first in *Derniers ajouts*. On the
second account of the family, add an ouvrage to a bookshelf both belong
to; back on the first account, open the home page and find it first.
Remove the copy added by scan: the ouvrage leaves the strip. Look at the
page in both schemes against the mockups.
Checked by Tophe on staging, recorded on 2026-12-14.

## Tasks

Filled by the planner: `T###` — scenarios it realises — PR.

- T237 — S1, S2, S3, S4, the backend on `v0.22.0` — backend
- T238 — S5, S6 — backend
- T239 — S1, S9, S8 a series with no volume number, an item opening the ouvrage's page — frontend
- T243 — S1, S8 the words by kind — frontend
- T240 — S7, S8 a manga of a series, a BD of a series, an ouvrage with no series — frontend
- T241 — S10 — frontend
- T242 — S8 the cut of a series' name — frontend
