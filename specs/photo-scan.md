# Photo scan

**Why:** PRD §4.7. A reader holding a book the sources do not know, or an
old book with no ISBN, photographs it and gets its form filled, then adds
it as any other edition. Now, because the lookup page has the place for a
third way in, and the photo scan was measured on six real books.
**Status:** draft

## Scenarios

The lookup, its card, its form and the add are those of
`specs/fast-entry.md`, `specs/edition-form.md` and `specs/lookup-page.md`.
This spec adds a third way in beside the field, the photo square, and the
edition without ISBN that it makes possible.

A photo scan always starts again: what it gives replaces whatever was under
the field, a card, a form the reader had edited, or nothing. The photo scan
asks no source: it answers what the photos say, and the screen then looks
a read ISBN up as it does a typed one. The photos are read and dropped;
Libris stores none, and none becomes a cover.

**S1 The photo square shows when Libris can read photos** · frontend, backend

```gherkin
Given a Libris that can read photos

When the reader opens the lookup screen

Then the photo square stands beside the field
```

Two cases: a Libris given a key, the square there; a Libris given none,
no square, the screen that of the lookup page. Libris says which with the
current reader's answer. Proof: the current reader's answer verified by
Contracteer on both sides; backend scenario test over HTTP, one per case,
the setting given by the test in both; frontend scenario test over the
fakes, one per case.

**S2 The photo square opens its block** · frontend

```gherkin
Given the lookup screen, the camera open or an answer under the field

When the reader taps the photo square

Then the camera closes
	And the photo block stands under the field
	And the photo square is on
```

Three cases: the camera open; a card under the field, which a second tap
on the square gives back as it was left; the block open and the scan
square tapped, the camera taking the block's place. A search or a barcode
read closes the block and looks up, as it closes the camera. Proof:
frontend scenario test over the fakes, one per case.

**S3 One to four photos** · frontend

```gherkin
Given the photo block open

When the reader adds a photo

Then the photo shows in a tile, with a cross that removes it
	And the photo scan can start
```

Five cases: no photo, the button *Lire les photos* accepting nothing; a
fourth photo, no tile to add a fifth; a photo removed by its cross; the
block closed, by its square, the scan square, a search or a barcode read,
then opened again with its photos; an add, the block then opened empty.
The photos are kept until a photo scan succeeds (S8), an add or the reader
leaving the screen. Each
photo is shrunk on the phone to 2000 px on its longest side before it
leaves, which also drops what the camera wrote in the file. Proof:
frontend scenario test over the fakes, one per case, the phone's camera
and the shrink behind a port; that the *+* tile opens the phone's camera,
checked by hand on the Pixel.

**S4 Nothing else starts while a photo scan runs** · frontend

```gherkin
Given a photo scan running

When the reader taps the magnifier, the scan square, the photo square, a tile or its cross

Then no lookup starts
	And the camera does not open
	And the photos stay as they are
	And the photo scan goes on
```

Seven cases: the five of the When, during a photo scan; the photo square
during a lookup; the photo square during an add. This extends lookup-page
S4 to the third way in. Proof: frontend scenario test over the fakes, one
per case, the photo scan, the lookup or the add left pending.

**S5 Photos of an ISBN a source knows give the card** · frontend

```gherkin
Given photos that carry an ISBN a source knows

When the reader has them read

Then the field holds the ISBN read
	And the card of the lookup shows
	And nothing of the photo scan is kept
```

The source's record wins over the photos; the same holds for an ISBN
Libris holds, whose card shows with its copies. Proof: frontend scenario
test over the fakes, the photo scan answering an ISBN and the lookup an edition.

**S6 Photos of an ISBN no source knows give the form filled** · frontend

```gherkin
Given photos that carry an ISBN no source knows

When the reader has them read

Then the form shows with that ISBN
	And its fields hold what the photos say
	And the fields the photos say nothing of are empty
```

The form is that of edition-form S2, filled: the kind read, else Livre;
the stand-in cover; no cross. Proof: frontend scenario test over the
fakes, the photo scan answering an ISBN and fields, the lookup the not-found
problem.

**S7 Photos with no ISBN give the form filled** · frontend

```gherkin
Given photos that carry no ISBN

When the reader has them read

Then the form shows with what the photos say
	And no lookup starts
```

Two cases: nothing or a card under the field, the form then carrying no
ISBN, the field emptied and no ISBN line in the form; a form with an ISBN
under the field, the new form keeping that ISBN, so that a barcode already
scanned is never lost. Proof: frontend scenario test over the fakes, one
per case.

**S8 A photo scan replaces what the form held** · frontend

```gherkin
Given a form the reader has edited

When the reader has photos read

Then the form holds what the photos say
	And a field the photos say nothing of is empty, whatever the reader had typed
	And the photo block, opened again, is empty
```

Proof: frontend scenario test over the fakes, a title typed, then a
photo scan answering another title and no publisher.

**S9 A photo scan that fails says why** · frontend

```gherkin
Given photos in the block

When the photo scan fails

Then a sentence under the button says why
	And the photos stay in their tiles
	And what was under the field is unchanged, shown again when the block closes
```

Four cases, four sentences: Libris or the photo scan service late or
failing, *Erreur lors de la lecture, veuillez réessayer plus tard.*; the
photos refused, *Photos refusées. Reprenez-les et réessayez.*; a photo scan
that answers no field and no ISBN, *Rien n'a pu être lu sur ces photos.*;
a photo scan that answers an ISBN whose lookup then fails, Libris not
answering or every source down, the lookup's *Erreur lors de la
recherche, veuillez réessayer plus tard.*, the field not taking the ISBN
read. The screen gives up on a photo scan after 15 s. Proof: frontend
scenario test over the
fakes, one per case.

**S10 Libris reads the photos** · frontend, backend

```gherkin
Given one to four photos of a book

When the reader asks Libris to read them

Then Libris answers what they say of the edition, each field when it was read
	And its ISBN when the photos carry one
	And nothing is stored
```

The fields are those of the form but the page count: kind, title,
subtitle, contributions, series and volume number, collection,
publisher, publication year, language, summary. Proof: the photo scan
verified by Contracteer on both sides; backend scenario test over the
stubbed photo scan service, one recorded answer of *Murena* 14.

**S11 What was read is put right by rule** · backend

```gherkin
Given what the photo scan service read on the photos

When Libris answers the photo scan

Then the answer follows the rules of Libris
```

Six rules, one case each or more:
- **The title of a volume, by kind.** A BD or a livre whose title read is
  its series' name, with a subtitle: the subtitle becomes the title. A
  manga keeps its series' name as title and its volume's title as subtitle.
- **A volume number with no series**: the series is the title.
- **An ISBN of ten digits** is answered as its ISBN-13, by the rule of a
  typed one (fast-entry S3), its check digit *X* included.
- **An ISBN whose check digit is wrong**, of ten digits or thirteen, is
  not read.
- **A value of the wrong shape** (a year that is no year, a kind or a
  contribution role that is none of Libris's, a language Libris does not know) is left
  out, the rest answered.
- **A name is answered as read**: a surname alone stays a surname alone.

Proof: unit test of each rule, on recorded answers of the photo scan service.

**S12 The photo scan is refused or unavailable** · backend

```gherkin
Given photos Libris cannot have read

When the reader asks Libris to read them

Then Libris answers a problem that says which
	And nothing was sent to the photo scan service for refused photos
```

Six cases: more than four photos; no photo; a photo over 3 MB; a file
that is no picture, each the validation problem; the photo scan service
failing or not answering within 15 s, the photo scan unavailable; a Libris
with no key, the not-found problem whatever the photos, as of an
operation Libris does not have. Proof:
contract examples of the two problems verified by Contracteer on both
sides; backend scenario test over the stubbed photo scan service, one per
case, the stub failing, then late. A photo shrunk to 2000 px weighs under
1 MB in the measurements. A request weighs at most 13 MB, which whatever
stands in front of Libris lets through.

**S13 An edition without ISBN is added** · frontend, backend

```gherkin
Given a form with no ISBN, its title filled

When the reader adds the edition

Then the edition has one copy, on the reader's default bookshelf
	And its page shows what the form held, and no ISBN line
	And its cover is the stand-in
	And the screen shows its card, with that copy, its reading and its tags
```

The add is that of edition-form S5, its ISBN absent; the contract already
carries an edition with none. The card is that of an add with an ISBN
(card-answers S3), the field empty: its copy, its readings and its tags
are those the add answers, and nothing is asked after it. Proof: frontend
scenario test over the fakes, the add asked with no ISBN, the card showing
what the add answered and no lookup asked; backend scenario test over
HTTP, the edition then read from its page and found in the catalogue.

**S14 Two books without ISBN are two editions** · backend

```gherkin
Given a held edition without ISBN

When a reader adds a book without ISBN that says the same of itself

Then Libris holds two editions
	And each is corrected from its page as any other
```

Nothing but an ISBN matches two editions (PRD §3); Libris does not try to
recognise a book it holds from its title. Proof: backend scenario test
over HTTP, two adds, then one saved as edited (held-edition-edit S4), the
other unchanged.

## Screen

Mockups: artboards 11 to 16 of the lookup page's canvas
<https://claude.ai/artifact/QifyLPmQ2ivZETraSU8mqe>, the photo block in
its states and the form without ISBN; artboards 8 to 10 show the photo
square beside the field. The card without ISBN is not drawn. Route
`/isbn`.

The line of the field gains the photo square, at the right of the scan
square, as tall as the field: a camera, named *Photographier l'ouvrage*
when off and *Fermer les photos* when on, drawn off and on as the scan
square is. With three ways in, a hyphenated ISBN and the placeholder are
cut on a phone narrower than 412; they are left so.

The header's line becomes *Saisissez l'ISBN de l'ouvrage.*, the same with
or without the scan square and the photo square.

Under the line stands one thing at a time: the camera view, the photo
block, the answer or nothing. The camera still opens by itself on arrival.

The photo block, top to bottom:
- the line *Jusqu'à quatre photos. Les plus utiles : la couverture, la
  page de titre, la page des mentions légales et le dos.*;
- the tiles: each photo with a cross named *Retirer la photo*, then a
  tile *+* named *Ajouter une photo*, which opens the phone's camera and
  is absent at four photos;
- the button *Lire les photos*;
- a failure sentence, when there is one;
- the line *Les photos sont envoyées à un service extérieur pour être
  lues, puis effacées.*

States:

- **Block empty** (S2, S3): the advice, the *+* tile alone, the button
  accepting nothing.
- **Photos taken** (S3): one to four tiles, the button ready.
- **Scanning** (S4): the button reads *Lecture en cours…* and accepts
  nothing, nor do the tiles, the squares and the magnifier.
- **Photo scan failed** (S9): one of the four sentences under the button,
  the photos still there.
- **Form without ISBN** (S7, S13): the field empty, the form with no ISBN
  line, the stand-in cover, *Ajouter à ma bibliothèque*.
- **Card without ISBN** (S13): the field empty, the card of the edition
  added, with its copy, its reading and its tags.
- **No photo scan** (S1): no photo square; the screen of the lookup page.

A card, a form with its ISBN and the searching skeleton are those of the
lookup page.

## Contract

Two additions to `camory/libris-api`, to write and release with Tophe as
`v1.1.0`, under the names below. The add is unchanged: the `isbn13` of a
`NewEdition` is already nullable, and its answer, an `AddedCopy`, already
carries the card.

- `GET /api/v1/me`: `CurrentReader` gains a required boolean,
  `photoScan`, true when this Libris can read photos.
- `POST /api/v1/photo-scans`: request `multipart/form-data`, one to
  four parts `photos`, each a picture of 3 MB at most; response `200` a
  `PhotoScan`, a schema of its own, the fields of S10 under the names
  `EditionDetails` gives them, and `isbn13`, every one nullable but
  `contributions`, an array that may be empty, `series` a `SeriesEntry`
  or null; `400` the validation problem; `404` the not-found problem,
  on a Libris with no key; `503` the photo scan unavailable,
  `/problems/photo-scan-unavailable`.

## Done

On the Pixel, from the installed app on staging, a key set. Tap *Ajouter*:
three squares on the field's line. Tap the photo square: the camera
closes, the block shows with its advice. Take *Murena* 14, which no source
knows: photograph its cover, its title page, its legal page and its back,
tap *Lire les photos*; within a few seconds the form shows with its ISBN,
title, authors, series and volume number, publisher and year; correct what
is wrong and add it. Take *Le Cadeau de César* of 1974, which has no ISBN:
the same, the form carrying no ISBN; add it and find it in the catalogue,
its page with no ISBN line; correct its title from its page. Photograph a
book the BnF knows: its ordinary card shows. Cut the phone's network and
read: *Erreur lors de la lecture, veuillez réessayer plus tard.*, the
photos still there. On a Libris with no key: no photo square.

Outside the gate: no test asks the photo scan service. The quality of the
photo scan is judged by hand on the six books measured, their photos kept
out of the repository, and measured again before any change of the
prompt, the model or the size of the photos. The prompt is the one
measured, kept in the code as it was run.

Out of this spec: a cover from a photo; a photo scan merged with a source's
record; recognising a book without ISBN Libris already holds; an ISBN
given later to an edition that has none; a form without ISBN opened by
hand, with no photo scan; completing an author's name; the page count; the
nine-digit SBN of the books before 1970, which is not read; a
ceiling on what the photo scans cost; a search on a bookshop's site; the
title rule applied to the BnF's records.

## Tasks

