# The card in one answer

**Why:** PRD §4.7. A reader who looks an ISBN up, in a bookshop before
buying, sees at once the copies on their bookshelves, what the household
thought of the ouvrage and its tags; and an ouvrage just added shows its
card whole, with nothing asked again. Now, because the photo scan adds
ouvrages without ISBN, whose card has no ISBN to look up again for the
edition the add stored.
**Status:** done 2026-12-21

## Scenarios

The lookup, its card and the add are those of `specs/fast-entry.md`,
`specs/edition-form.md` and `specs/lookup-page.md`; the readings and the
tags on the card are those of `specs/reading.md` and `specs/tags.md`. This
spec changes no screen: it changes what Libris answers, so that the card
asks once.

The readings and the tags come with the reader's copies. An answer that
lists a copy on a bookshelf the reader belongs to carries the reader's
reading, the household's readings and the edition's tags, those the
ouvrage's page shows; an answer that lists none carries none. Who sees
which readings and which tags does not change.

Two sentences of earlier specs stop holding with this one, each marked
where it stands: in `specs/reading.md`, that the card asks
`GET /api/v1/books/{id}` for its readings and looks the ISBN up again
after an add; in `specs/tags.md`, that it asks the same for its tags.

**S1 The lookup of a held edition answers its readings and its tags** · frontend, backend

```gherkin
Given an ouvrage with a copy on a bookshelf the reader belongs to
	And the reader's reading of it, another reader's reading and a tag

When the reader looks its ISBN up

Then Libris answers the edition with the reader's reading, the
     household's readings and its tags
	And the card shows them as the ouvrage's page does
	And the card asks Libris nothing more
```

Proof: the contract's example of the lookup of a held edition, carrying
the three, verified by Contracteer on both sides; backend scenario test
over HTTP; frontend scenario test over the fakes, the card whole from the
lookup's answer alone.

**S2 The lookup of an edition held elsewhere answers no reading and no tag** · backend

```gherkin
Given an ouvrage whose only copy is on a bookshelf the reader does not
      belong to
	And another reader's reading of it and a tag

When the reader looks its ISBN up

Then Libris answers the edition with no copy, no reading and no tag
```

The card then reads as it does today, the ouvrage shown with no copy, no
reading and no tag (reading S8). Proof: backend scenario test over HTTP.

**S3 The add answers the edition it stored** · frontend, backend

```gherkin
Given the card of an ISBN the house does not hold

When the reader adds the ouvrage

Then Libris answers the copy and the id of the edition it stored, with
     no reading and no tag
	And the card shows the copy, no reading and no tag
	And the card asks Libris nothing more
	And a state the reader then chooses on the card shows on the
	    ouvrage's page
```

The card no longer looks the ISBN up after an add. Proof: the contract's
example of the add, carrying the id, verified by Contracteer on both
sides; backend scenario test over HTTP, the ouvrage then asked by the id
answered; frontend scenario test over the fakes, the card whole from the
add's answer alone and a state set by the id it carries.

**S4 The add of a held edition answers its readings and its tags** · frontend, backend

```gherkin
Given the card of an ISBN the house holds, with no copy on a bookshelf
      the reader belongs to
	And the reader's reading of it, kept from a copy since removed
	And another reader's reading and a tag

When the reader adds the ouvrage

Then Libris answers the copy and the edition's id, with the reader's
     reading, the household's readings and its tags
	And the card shows the copy, and them as the ouvrage's page does
	And the card asks Libris nothing more
```

Before the add the card showed none of them (S2); the reading is the one
reading S6 keeps. Proof: backend scenario test over HTTP; frontend
scenario test over the fakes, the card whole from the add's answer alone.

## Contract

Release `v0.23.0` of `camory/libris-api`, after `v0.22.0`, written with
Tophe. No operation is added; two answers gain fields, and no byte of an
existing answer changes but them.

- `GET /api/v1/isbn/{isbn}` → `200` `IsbnLookup` gains `myReading`,
  `readings` and `tags`, required, named and shaped as on `BookDetails`:
  the reader's `Reading` or null, an array of `HouseholdReading`, an array
  of `Tag`. With `copies` empty, `myReading` is null and the two arrays
  are empty. The example `ONE_PIECE_2_OWNED` carries a reading of each
  kind and a tag; `ONE_PIECE_1` carries null and the two arrays empty.
- `POST /api/v1/bookshelves/{id}/books` → `201` `AddedCopy` in place of
  `Copy`: a `Copy` with `bookId`, required, the id of the edition stored,
  and `myReading`, `readings` and `tags`, required, as on `BookDetails`.
  The `201` case stays generated from the request of
  `201_ADD_ONE_PIECE_1`.

`Copy` does not change, in `IsbnLookup.copies` and `Book.copies`.

Out of this spec: the current reader asked before each add; the API's
words for an edition and a book.

## Done

On the Pixel, from the installed app on staging. Scan an ouvrage on one
of your bookshelves, one you rated and tagged and the second account has
read: the card shows the copy, your stars, their line and the tags, all
at once. Scan an ISBN the house does not hold and add it: the card shows
the copy; choose *En cours*, open the ouvrage from the catalogue and read
*En cours* on its page. Scan it again, remove the copy from the card and
scan once more: *Dans aucune de vos bibliothèques*, no state; add it: *En
cours* is back. On the second account, add to a bookshelf of its own an
ouvrage you do not have, rate it and tag it; on yours, scan its ISBN:
*Dans aucune de vos bibliothèques*, no stars, no tag; add it: their line
and the tag show.
Checked by Tophe on staging, recorded on 2026-12-21.

## Tasks

- T250 — S2, S3 — backend
- T251 — S1 — backend
- T252 — S4 — backend
- T253 — S1 — frontend
- T254 — S3, S4 — frontend
