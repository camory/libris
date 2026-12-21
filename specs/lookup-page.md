# Lookup page

**Why:** PRD §4.7. A reader on the lookup screen finds one field and, beside
it, one square per other way in: the magnifier inside the field or the
keyboard's key sends what they typed, the scan square opens and closes the
camera, and the screen says so when Libris does not answer or the camera is
refused. Now, because the photo scan brings a third way in, and the line
of the field has to be ready for it.
**Status:** done 2026-12-21

## Scenarios

The lookup itself, its answers and the add are those of
`specs/fast-entry.md` and `specs/edition-form.md`; the beep is that of
`specs/scan-beep.md`. This spec changes how the reader starts a lookup and
what the screen says when one cannot start or does not come back.

Under the field stands one thing at a time: the camera view, the answer (a
skeleton, a card, a form, a message) or nothing. What the screen does
today stays and keeps its tests, the scan square standing where the
barcode icon was: the camera opens by itself on arrival and the square
closes and opens it; the camera view takes the answer's place and gives it
back as left when it closes (edition-form S14); a barcode read or a search
closes the camera and looks up; a camera refused on arrival says nothing;
a browser without a barcode detector offers the field alone. The camera
does not open again by itself, after an answer or after an add.

**S1 The go key starts the search** · frontend

```gherkin
Given an ISBN typed in the field

When the reader presses the go key of the keyboard

Then Libris looks the ISBN up, as the magnifier does
```

The key does all the magnifier does: a text that is no ISBN gets the
message of fast-entry S3, and no request leaves. Proof: frontend scenario
test over the fakes, the Enter key pressed in the field; that the numeric
keyboard of the phone shows such a key, checked by hand on the Pixel.

**S2 Libris does not answer the lookup** · frontend

```gherkin
Given Libris not answering

When the reader asks for an ISBN

Then the screen says that the search failed, to try again later
	And the field keeps its text
```

The sentence and its look are those of fast-entry S7, the sources
unavailable: the reader can do nothing but wait in both. Proof: frontend
scenario test over the fakes, the lookup failing with no problem.

**S3 A refused camera says why on a tap** · frontend

```gherkin
Given a reader who refused the camera

When the reader taps the scan square

Then the screen says under the field that the camera is refused, to allow it in the settings of the browser
	And the field keeps its outline
	And the scan square stays off
	And what was under the field stays under the sentence, as the reader left it
```

Three cases: nothing under the field; a form under the field, its title
changed, the title still changed under the sentence; the camera allowed
since, where the tap opens the camera and the sentence is gone. A search
replaces the sentence as it replaces any message. Proof: frontend scenario
test over the fakes, one test per case; checked by hand on the Pixel, the
camera blocked in the browser's settings for the site.

**S4 Nothing starts while a lookup or an add runs** · frontend

```gherkin
Given a lookup or an add running

When the reader taps the magnifier, presses the go key or taps the scan square

Then no lookup starts
	And the camera does not open
	And what runs goes on, what is under the field unchanged
```

Five cases: the magnifier during an add; the go key during an add; the
scan square during an add; the go key during a lookup; the scan square
during a lookup. The magnifier during a lookup is the spinner of the
*Screen* section, which accepts nothing. Proof: frontend scenario test over
the fakes, one test per case, the lookup or the add left pending.

## Screen

Mockups: <https://claude.ai/artifact/QifyLPmQ2ivZETraSU8mqe>, artboards 1
to 7, one per state below, exported as `specs/lookup-page/<n>-<state>.jpg`
in the same order. Artboards 8 to 10 draw a second square, the photo
scan's, and belong to its spec. Route `/isbn`, as today. This section
replaces, for the line of the field, the camera and the states it names,
the *Screen* section of `specs/fast-entry.md`; the card, the form and
their button are unchanged.

Top to bottom on a phone: the title *Ajouter un ouvrage* and the line
*Scannez le code-barres ou saisissez l'ISBN.*, unchanged; the field
labelled *ISBN*, numeric keyboard, placeholder `978-2-7234-8852-5`, the
typed text kept as typed; inside the field at the right, the magnifier, an
icon button named *Chercher*; at the right of the field, on its line, the
scan square, when the browser has a `BarcodeDetector`, and nothing
otherwise, the field then as wide as the content; under the line, the
camera view, the answer or nothing; at the bottom the tab bar.

The scan square is as tall as the field. Off, it is on `surface` with the
field's outline, the barcode in `accent`, named *Scanner le code-barres*;
on, it is filled with `accent`, the barcode in white, named *Fermer la
caméra*. Its icon never changes.

States:

- **Camera open**: the scan square on; the camera view, with its
  corner brackets, fills the space between the line of the field and the
  tab bar.
- **Ready**: the scan square off, nothing under the field, nothing filled
  with `accent` on the screen. It is the screen after the square closed
  the camera and after a camera refused on arrival.
- **Searching**: a spinner in the magnifier's place, named *Recherche en
  cours…*, which accepts nothing; the field stays editable; the card's
  skeleton under the line; the scan square accepts nothing (S4).
- **Found**: the card and its button, as today.
- **Camera refused** (S3): *Caméra refusée. Autorisez-la dans les réglages
  du navigateur.* as a message under the line of the field, the field
  without the `danger` outline, the scan square off; a card or a form that
  was there stays under the sentence.
- **Libris does not answer** (S2): *Erreur lors de la recherche, veuillez
  réessayer plus tard.* as a message under the line of the field.
- **No scanner**: no square; the field takes the whole line.

While an add runs (S4), the magnifier and the scan square accept nothing.

## Contract

None: the page is the frontend's alone.

## Done

On the Pixel, from the installed app on staging. Tap *Ajouter*: the camera
opens and the scan square is filled. Tap the square: the camera closes and
nothing on the screen is filled in teal; tap it again: the camera is back.
Scan *One Piece* 1 and read its card; tap the square, see the camera in the
card's place, tap it again and read the card. Type 9782723488525 and press
the keyboard's key: the card. Open the camera, type an ISBN, tap the
magnifier: the camera closes and the card shows. Cut the phone's network
and search: *Erreur lors de la recherche, veuillez réessayer plus tard.*
Put the network back, block the camera for the site in the browser's
settings and come back to *Ajouter*: no camera, no message. Tap the square:
*Caméra refusée. Autorisez-la dans les réglages du navigateur.* Search an
ISBN no source knows, change the form's title, tap the square: the
sentence over the form, the title still changed. Allow the camera again,
tap the square: the camera opens.
Checked by Tophe on staging, recorded on 2026-12-21.

Known and left as is: with the beep on, a first scan after opening Libris
straight on this screen is silent, no tap having readied the sound.

Out of this spec: the photo square and its block; an ouvrage without ISBN;
the camera opening again after an add; a camera that finds nothing usable
for a while; the BnF's INTERMARC records; *œ* and *oe* in the form's
suggestions; the lookup's time.

## Tasks

- T246 — S1, S4 the go key during a lookup — frontend
- T247 — S2 — frontend
- T248 — S4 the magnifier, the go key and the scan square during an add, the scan square during a lookup — frontend
- T249 — S3 — frontend
