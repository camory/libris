# Libris — Glossary

The words below are the ones the contract, the backend, the frontend and the
documents use, routes included. Screens say the French word given after
*On screen*; it is a label for the readers, not a translation of the code
name. The words under *Avoid* were considered and rejected, or were once in
use: do not reintroduce them.

How these things relate, and the rules they obey, is in `docs/PRD.md` §3.

## Editions

**Edition**:
One published version of a work, the thing an ISBN-13 identifies. Two editions
of the same novel are two editions. Has a kind. Libris *holds* an edition
once it has stored it: a held edition has an id, and stays held when its last
copy goes.
*On screen*: ouvrage (kind-neutral); livre, BD, manga by kind.
*In the API*: an `Edition` is a held edition, with its id, its cover and its
copies on the reader's bookshelves; an `AnnotatedEdition` is an `Edition` with
the reader's view of it; `EditionDetails` are the descriptive fields alone, as
the edit sends them.
_Avoid_: book, item, publication, work, volume; ouvrage (in code).

**Edition preview**:
What an edition says of itself, held or not: its descriptive fields and its
ISBN-13 when it has one, with no id. It is what the lookup answers, from the
held edition or from the sources, and what the reader corrects before
adding.
*In the API*: an `EditionPreview`; a `NewEdition` is the preview the add
sends, with the source of the cover chosen.
_Avoid_: source edition, edition (for the preview).

**Kind**:
What an edition is: `BOOK` (any book that is neither of the other two), `BD`,
`MANGA`. Decides the words on screen (livre, album, tome) and the roles the
form offers. Prefilled by the lookup like the other fields.
_Avoid_: type, category, genre, format.

**Series**:
A named, ordered set of editions of one kind (*One Piece*, *Astérix*); a
name held under two kinds is two series. Singular and plural.
*On screen*: série; a series that shares its name says its kind before
its count, with a capital, *Manga · 3 tomes*.
*In the API*: a `Series` is a series of the reader's catalogue; a
`SeriesWithEditions` is one with its editions on the reader's bookshelves; a
`SeriesEntry` is an edition's place in a series, the series' name and the
volume number.
_Avoid_: collection, saga, cycle, serie, source series.

**Volume number**:
An edition's position in its series.
*On screen*: tome; album for a BD, as the kind decides.
_Avoid_: volume (alone), issue, number.

**Collection**:
The publisher's collection printed on the spine (*Folio*, *Shonen manga*). A
text on the edition, not a series.
*On screen*: collection.
_Avoid_: series, imprint, label.

## Authors

**Author**:
A person who took part in making an edition, whatever their role. One display
name, *René Goscinny*, never split.
*On screen*: auteur.
_Avoid_: contributor, creator, person, artist (as the entity).

**Contribution**:
An author's part in an edition, with one role. An author who wrote and drew
has two contributions to the edition.
*On screen*: auteur, with the role as the activity.
*In the API*: a `Contribution`, the author's name and the role.
_Avoid_: author (for the name with a role), source author, credit.

**Contribution role**:
What an author did on an edition: `WRITER`, `ARTIST`, `COLOURIST`,
`TRANSLATOR`.
*On screen*: scénario, dessin, couleurs, traduction.
_Avoid_: role (alone), author role, function, job.

## Readers and bookshelves

**Reader**:
A person who uses Libris, created on first visit from the Authelia account,
with a default bookshelf.
*On screen*: lecteur.
*In the API*: a `CurrentReader` is the reader making the request, with their
username, email, reader role and default bookshelf; a `Reader` is a reader as
the others see them, an id and a display name.
_Avoid_: user, account, member (as the entity), profile, known reader;
household, house, family (for the readers together).

**Reader role**:
What the account makes of a reader: `READER` or `ADMIN`, read from the
account's groups. No rule depends on it yet.
_Avoid_: role (alone).

**Bookshelf**:
A named place where copies sit, with members. *Chambre de Léa*, *salon*,
*cave*. A reader's first one is created with them, named after them
(*Bibliothèque de Léa*), and is their default until they choose another
they own.
*On screen*: bibliothèque.
*In the API*: a `Bookshelf` is its id and name; a `ReaderBookshelf` is a
bookshelf with the reader's membership role on it; a `BookshelfWithMembers`
is one with its members.
_Avoid_: library, shelf, location, collection.

**Membership**:
A reader's part in a bookshelf, with a membership role: `OWNER` or `VIEWER`;
the reader is then a member of the bookshelf.
*On screen*: propriétaire, invité.
*In the API*: a `Member` is a reader with their membership role on the
bookshelf.
_Avoid_: user, participant, guest (in code), share; role (alone).

**Copy**:
One physical instance of an edition, sitting on one bookshelf. Digital copies
are not modelled in v1.
*On screen*: exemplaire.
*In the API*: a `Copy` is its id and the bookshelf it sits on; an `AddedCopy`
is what the add answers, the copy with its edition's id and the reader's view
of the edition.
_Avoid_: item, instance, book, copie, format.

**Catalogue**:
A reader's catalogue is the copies of every bookshelf they belong to, and so
the editions and the series that have one there.
*On screen*: catalogue.
*In the API*: a `CataloguePage` is fifty editions of the catalogue and where
the next ones begin.
_Avoid_: library, collection, inventory.

## Readings and tags

**Reading**:
One reader's part in one edition: a state (to read, reading, finished,
abandoned) and a rating from 1 to 5, each optional. A reading with neither
is no reading.
*On screen*: lecture; the states à lire, en cours, lu, abandonné.
*In the API*: a `Reading` is the state and the rating; a `ReaderReading`
is another reader's reading, with the reader.
_Avoid_: review, progress, status, reading state (for the whole).

**Tag**:
A free label a reader puts on an edition (*policier*, *shōnen*, *jeunesse*),
seen by the readers who have the edition in their catalogue. There is no
closed list and no separate notion of genre.
*On screen*: tag.
*In the API*: a `Tag` is its name and whether the reader put it; a `TagName`
is the name alone.
_Avoid_: genre, category, subject, keyword, label.

**Reader's view**:
What a reader sees of the readers' part in an edition of their catalogue:
their own reading, the other readers' readings and the tags.
*In the API*: a `ReadersView`.
_Avoid_: details, annotations.

## Wishes

**Wish**:
One reader wants one edition, since an instant: a fact of its own, not an
edition with no copy. Seen by the readers who share a bookshelf with its
reader. It ends by its reader alone: taken back, or gone when they add a
copy of the edition.
*On screen*: souhait; *Mes souhaits*, *Souhaité par Camille*.
*In the API*: a `Wish` is the instant it was made; a `ReaderWish` is
another reader's wish, with the reader; a `WishedBy` is an edition with
every wish for it, and `Wishes` the page of them.
_Avoid_: wishlist (for one wish), envie, favourite, want; to-read (a
reading's state).

## Lookup and covers

**Lookup**:
Asking what is known about an ISBN. It answers the held edition when Libris
holds one under the ISBN, else what the sources say.
*In the API*: an `IsbnLookup` is the answer: the edition preview, the
edition's id when held, the reader's copies of it, the cover candidates and
the reader's view.
_Avoid_: search (the catalogue's), scan (a way to give the ISBN; a photo
scan is another thing).

**Photo scan**:
Reading an edition from photos of the book itself: the reader photographs
it and gets the edition's form filled from what is printed on it. The
photos are a source of their own: no source is asked, and Libris stores
none of them. An ISBN read that Libris holds is answered by the held
edition.
*On screen*: the button *Lire les photos*.
*In the API*: a `PhotoScan` is the answer, the held edition or what the
photos say.
_Avoid_: reading (a reader's state on an edition), OCR, photo lookup.

**Photo scan service**:
The outside service that reads the photos for Libris. A Libris given no
key has none, and offers no photo scan.
_Avoid_: AI, model; the service's maker by name, outside its adapter.

**Scanned preview**:
What a photo scan read of an edition: the fields of an edition preview,
each one present only when it was read and Libris can keep it.
*In the API*: the fields of a `PhotoScan` whose `id` is null.
_Avoid_: edition preview (for what was read on photos), reading, result.

**Source**:
A public catalogue Libris asks: the BnF and Open Library about an edition,
those two and Inventaire for its cover. And leslibraires.fr, a bookshop's
site, whose page of an edition is read for its cover alone, when the
edition was added without one.
_Avoid_: provider, origin; source as a prefix of what came from one.

**Cover**:
The picture Libris keeps for an edition: fetched from the source the reader
picked, and served by Libris from then on.
*On screen*: couverture.
_Avoid_: image, thumbnail, picture (as the entity).

**Cover candidate**:
A picture a source offers for an edition. The reader picks one among the
candidates when adding.
*In the API*: a `CoverCandidate` is the source's name and the picture's
address.
_Avoid_: cover choice, cover option.

## Shaped with their own feature, later

**Loan**: a copy lent out for a time, or an edition borrowed from someone.
