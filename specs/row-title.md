# Row title

**Why:** PRD §4.1. A tome of a manga is often titled as its series, so its
row says *One Piece* twice and never the words that tell it from the next
tome; the row then says the name once and the subtitle. Now, because the
catalogue and a series' page of a manga read as one sentence repeated.
**Status:** done 2026-12-23

## Scenarios

The row is the catalogue's (`specs/catalogue.md`), wherever it stands: the
catalogue, its search results, and a series' page
(`specs/series-page.md`). An edition is *titled as its series* when it has
a series and its title and the series' name are the same, ignoring case
and accents, *One piece* and *One Piece*, whatever its kind. A title that
holds the series' name and more, *One Piece, tome 1*, is a title of its
own. The lookup card, the ouvrage's page and the home page's strips are
not rows and read as before.

**S1 A row titled as its series says the subtitle** · frontend

```gherkin
Given an edition titled as its series, with a subtitle

When the reader looks at its row

Then they read the series and the volume number over it, as before
	And the subtitle where the title stood
	And the title no more
```

Three cases: a row of the catalogue; a title and a series' name that
differ by case and accents; a row of the series' page, under *Tome 1*
alone. Proof: frontend scenario test over the fakes, one test per case.

**S2 A row titled as its series with no subtitle keeps its title** · frontend

```gherkin
Given an edition titled as its series, with no subtitle

When the reader looks at its row

Then they read the series and the volume number over it
	And the title under it, as before
```

Proof: frontend scenario test over the fakes.

**S3 A row with a title of its own keeps it** · frontend

```gherkin
Given an edition with a subtitle, and a title of its own

When the reader looks at its row

Then they read the title, as before
	And the subtitle nowhere
```

Three cases: an edition of a series under another title, *Astérix le
Gaulois* of *Astérix*; a title that holds the series' name and more; an
edition with no series. Proof: frontend scenario test over the fakes, one
test per case.

## Screen

No mockup: the row of `specs/catalogue.md` keeps its lines and their
steps. In S1 the subtitle stands in the row title step, in the title's
place, and wraps as a title does:

*ONE PIECE · TOME 1* / *À l'aube d'une grande aventure* / *Eiichirō Oda* /
*Salon*

and on the series' page *TOME 1* over the same lines. The cover's name
still says the title, *Couverture de One Piece*.

## Contract

None: an `Edition` already carries its `subtitle`.

## Done

On the Pixel, from the installed app on staging: open *Catalogue* and read
the row of *One Piece* 1, *One Piece · tome 1* over *À l'aube d'une grande
aventure*, with *One Piece* said once; a tome of the same series with no
subtitle still reads *One Piece* under its tome; *Astérix le Gaulois*
reads as before. Tap the series *One Piece* in *Séries* and read the same
rows under *Tome 1*, *Tome 2*.

Checked by Tophe on staging, recorded on 2026-12-23. Staging holds no
*One Piece* titled as its series: its rows titled as their series are
*Dragon Quest* 16 and 30, with a subtitle, and *La gardienne des
concubines* 2 and *Les Carnets de l'apothicaire* 7, with none.

## Tasks

- T269 — S1, S2, S3 — frontend
