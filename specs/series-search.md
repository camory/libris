# Series search

**Why:** PRD §4.5. From the series of their catalogue, a reader finds a
series by a word of its name, as they type, without scrolling to it. Now,
because the ouvrages have their search box and the series view, which
lists every series of the reader's bookshelves in one go, has none.
**Status:** done 2026-12-27

## Scenarios

The box narrows the series the screen already lists (series-list S1),
never asks Libris for more: the series come whole in one answer, and the
rows found stand as they stood, in the list's order, with their cover and
their count. A series is found by its name alone, never by its authors
nor by the titles of its editions.

The word rule is the ouvrages' (`specs/search.md`): the text typed is
made of words, every one required, in any order; a word is found in a
series when it begins a word of its name, ignoring case and accents.
Four letters that no accent makes are read as the ouvrages' search reads
them, in the name and in the text typed alike: *ø* as *o*, *ł* as *l*,
*œ* as *oe*, *æ* as *ae*. A
word of a name begins at its start and after anything that is neither a
letter nor a digit: *L'Arabe du futur* holds *l*, *arabe*, *du* and
*futur*, *Spider-Man* holds *spider* and *man*, *20th Century Boys*
holds *20th*. The text typed is cut the same way, so a name typed as it
is printed finds its series: *spider-man* is *spider* and *man*,
*l'arabe* is *l* and *arabe*. There are no near matches: words that begin
nothing find nothing.

Not in this spec: near matches; a series found by an author or by a
title; words carried from one side of the switch to the other; the words
found highlighted in the rows; a search of a bookshelf or of a series'
page; any change of the contract or of the backend.

**S1 Words find the series whose name holds them** · frontend

```gherkin
Given the series of the reader's catalogue, listed

When the reader types words in the search box

Then the screen lists the series whose name holds every word
	And no other
	And in the order of the list
```

Text that holds no word, empty, blank or punctuation alone, narrows
nothing: the whole list shows. Proof:
unit test of the matching rule, one per case: *ast* found in *Astérix*;
*futur arabe*, two words in the other order, found in *L'Arabe du
futur*; *asterix* and *ASTÉRIX* found in *Astérix*; *arabe* found in
*L'Arabe du futur*; *man* found in *Spider-Man*; *20* found in *20th
Century Boys*; *iece* not found in *One Piece*; *one naruto* not found in
*One Piece*; *spider-man* found in *Spider-Man*; *l'arabe* found in
*L'Arabe du futur*; *bjorn* found in *Bjørn le Morphir*; *lodz* found in
*Łódź*; *oedipe* found in *Œdipe*; *aequo* found in *Ex æquo*; *cœur*
found in *Coeur de pirate*; blank text and *-* found in every name. Frontend scenario test over
the series' fake: three series listed, a word typed, the rows of the two
it finds, in the list's order.

**S2 The list narrows at each keystroke** · frontend

```gherkin
Given the series of the reader's catalogue, listed

When the reader types a character in the search box

Then the screen lists the series found at once
	And asks Libris nothing
```

From the first character, with no pause to wait for and no floor of two
characters. The cross empties the box and shows the whole list at once.
The search key of the keyboard closes the keyboard and changes nothing in
the list, which the last keystroke already narrowed. Proof: frontend scenario test over the series' fake, one per case: one
character typed, the rows narrowed with the clock not moved and the fake
asked once, on arrival; the cross, the whole list; the search key, the
rows as they were and the focus out of the box.

**S3 No series matches** · frontend

```gherkin
Given the series of the reader's catalogue, listed

When the reader types words no series' name holds

Then the screen says that no series matches
	And lists nothing
```

The words are *Aucune série ne correspond à « gaston ».*, the text
between guillemets as typed, without the spaces at its ends. Nothing near
is listed under it. Proof: frontend scenario test over the series' fake.

**S4 The words survive a visit to a series page** · frontend

```gherkin
Given series the words found, listed

When the reader opens one of them and comes back

Then the box holds the words
	And the screen lists the series they find
```

The address carries the words of the list shown,
`/catalogue/series?q=one`, from the first character, and none when the
box is empty or blank; each keystroke replaces the address in the history
instead of adding one, so going back leaves the series and never steps
through the text typed. An address with words opens narrowed, the box
holding them. The screen asks the series anew on each arrival
(`specs/series-list.md`): the words narrow the new answer. Proof:
frontend scenario test over the router and the series' fake, one per
case: back from a series' page, the box and the rows as left; two
characters typed one after the other, one entry in the history; an
address with words, the box holding them and the rows narrowed.

**S5 Each side of the switch opens empty** · frontend

```gherkin
Given words in the search box of one side of the switch

When the reader chooses the other side

Then its box is empty
	And its whole list shows
```

*Séries* of the switch opens the series with no words, as *Ouvrages* and
the *Catalogue* tab open the ouvrages with none (search S7, unchanged).
Proof: frontend scenario test over the router and the fakes, one per
case: words on the series, *Ouvrages* then *Séries*, the box empty and
every series; words on the ouvrages, *Séries*, the box empty and every
series.

**S6 The box shows unless the reader has no series** · frontend

```gherkin
Given a reader opening the series of their catalogue

When the screen waits for Libris, lists its answer, or gets none

Then the search box shows

When Libris answers no series

Then the screen says what will fill it
	And shows no search box
```

The box shows from the arrival, over the loading rows, and leaves only
when Libris answers no series (series-list S5). When Libris does not
answer (series-list S6), the box stays over the sentence, as the
ouvrages' does (search S9, S10). Proof: frontend scenario test over the
series' fake, one per case: the box over the loading rows; no box over
the empty sentence; the box over the sentence of a Libris that does not
answer.

**S7 The suggestions of the form read the same letters** · frontend

```gherkin
Given names Libris holds, of series, of authors, of tags or of languages

When the reader types in a field that suggests them

Then a name is suggested when it contains the text, ø read as o, ł as l,
     œ as oe and æ as ae, in the name and in the text typed alike
	And the part of the name the text matched shows as matched, a letter
	    read as two matched whole
```

The letters are S1's, given to the suggestions the fields of the form
share: the series' and the language's (`specs/edition-form.md`), the
authors' (`specs/authors-edit.md`) and the tags' (`specs/tags.md`), which
ignored case and accents alone. The rest of their rule stands: a name is
suggested when it contains the text, anywhere, up to five, sorted by
name. *Existante* and *Nouvelle* already read these letters, as the
stored names do. One reading of the letters serves the series search and
the suggestions. Proof: unit test of the suggestion rule, one per case:
*oed* suggests *Œdipe*, *Œd* matched; *cœur* suggests *Coeur de pirate*,
*Coeur* matched; *bjor* suggests *Bjørn le Morphir*, *Bjør* matched;
*lodz* suggests *Łódź*, the whole name matched; *aequo* suggests *Ex
æquo*, *æquo* matched; *edipe*, which begins inside a letter read as
two, suggests *Œdipe*, the whole name matched.

## Screen

Mockups: <https://claude.ai/artifact/8S38ecnFJVuBHBkLMcFJff>, one
artboard per state marked *drawn* below, exported as
`specs/series-search/<n>-<state>.jpg` in the same order. No route of its
own: the series of the catalogue, route `/catalogue/series`, of
`specs/series-list.md`, the words in `?q=`.

Top to bottom on a phone: the header of the catalogue, unchanged; the
switch; the search box; the list, or what stands in its place; the tab
bar. The box is not sticky: it scrolls away with the list.

The search box is the ouvrages' search field (U04), in the same place
under the switch: its `aria-label` *Rechercher dans les séries*, its
placeholder *Nom de la série*, the glyph at its
left, the cross *Effacer la recherche* at its right once it holds text,
the focus in the box and the keyboard open after a tap on the cross. It
is a search input whose keyboard key reads search and closes the keyboard
(S2).

Under the box, the rows of `specs/series-list.md` for the series found,
unchanged; a row leads to its series' page.

When the words find nothing, the sentence of S3 stands in the list's
place, as a search that finds nothing says it (U05).

`docs/DESIGN.md` changes with this spec, proposed here and written with
its task: the *Search field* paragraph of U04 names what it searches and
its placeholder with the ouvrages' words alone, and says that the search
runs as the reader types; it gains the series' box, its placeholder and
its `aria-label`. The *No match* paragraph of U05 quotes the ouvrages'
sentence alone; it gains the series'.

States:

- **Box** (S6), drawn: the series listed under the empty box, its
  placeholder and its glyph.
- **Loading** (S6): the box over the five skeleton rows of the series
  list; on arrival with words, the box holding them.
- **Narrowed** (S1, S2), drawn: *one* in the box with its cross, the
  rows of *One Piece* and *One-Punch Man*, in the list's order.
- **Nothing** (S3), drawn: *gaston* in the box; *Aucune série ne
  correspond à « gaston ».* in place of the list.
- **Unavailable** (S6): the box over *Erreur lors du chargement,
  veuillez réessayer plus tard.* with the alert icon, of the series
  list.
- **No series** (S6): the series list's empty state with no box,
  not drawn again.

## Contract

None: `GET /api/v1/series` already answers every series of the reader's
catalogue, each with its `name`.

## Done

On the Pixel, from the installed app on staging: in *Catalogue*, choose
*Séries* and read the box under the switch, *Nom de la série*. Type
*o*: the list narrows at once to the series with a word beginning with
it. Go on to *one*: *One Piece* among the rows. Open it and come back
with the phone's button: the box and the rows as left. Go back again: the
ouvrages, not the text typed one character less. In *Séries*, type the
second word of a name with an apostrophe or a hyphen: its series is
found. Type *gaston*: the sentence alone. Tap the cross: the whole list,
the keyboard open. Type a word, choose *Ouvrages* then *Séries*: the box
empty. On the second account of the family, choose *Séries*: the empty
sentence and no box.

Checked by Tophe on staging, recorded on 2026-12-27: the head of the
feature branch built on the staging box, `local-429b5bb`, with the
letters of S1 and of S7 in it.

## Tasks

- T288 — S1, S2, S5 — frontend
- T289 — S3 — frontend
- T290 — S4 — frontend
- T291 — S6 over the loading rows, Libris does not answer — frontend
- T292 — S1, ø, ł, œ and æ — frontend
- T293 — S7 — frontend
- S6 no series — frontend, green since #632, no task
