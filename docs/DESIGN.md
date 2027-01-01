# Libris — Design and screen rules

> Read by every frontend run. Rules here are binding until changed by a human,
> like the decisions of `docs/ARCHITECTURE.md`; each has an ID so specs, briefs
> and PRs can reference it. A spec's *Screen* section describes one screen and
> assumes everything below; it repeats nothing from here.
> Written with Tophe on 2026-09-12 from the lookup screen mockups
> (`specs/fast-entry/`).

## Rules

### U01 — Palette: slate, one accent, one danger, dark follows the system
Six colour roles, every one a Tailwind shade, one value per scheme:

| Role      | Light                | Dark                 | Used for                                           |
|-----------|----------------------|----------------------|----------------------------------------------------|
| `bg`      | slate-50 `#f8fafc`   | slate-900 `#0f172b`  | the page                                           |
| `surface` | white `#ffffff`      | slate-800 `#1d293d`  | cards, fields, the tab bar                         |
| `text`    | slate-900 `#0f172b`  | slate-100 `#f1f5f9`  | everything that is read                            |
| `muted`   | slate-500 `#62748e`  | slate-400 `#90a1b9`  | hints, labels, inactive tabs                       |
| `border`  | slate-200 `#e2e8f0`  | slate-700 `#314158`  | hairlines, field outlines, skeletons               |
| `danger`  | red-700 `#b91c1c`    | red-400 `#f87171`    | error outlines and messages, a check that destroys |

One accent, `accent`, teal-700 `#0f766e` in both schemes, teal-800 `#115e59`
when pressed: the primary button, the active tab, the scanner icon and
brackets, the series line of a card, the outline of a field that has the
focus. White text sits on it. A tint of it, `accent` at 12 % over what is
behind, fills a square button once its action is done (U04). No other hue
appears; a second accent is a decision to make here first.

The scheme follows the system (`prefers-color-scheme`); the app offers no
toggle and stores no preference. Both schemes are the same layout with the
table's values swapped, so a component is designed once.

The roles are the only colour names components know: they say `bg-surface`,
`text-muted`, `border-danger`, never a slate or teal shade. The roles are
declared once as Tailwind theme tokens in `style.css`, each resolving to its
light or dark value there; a change of shade is one line in that file.

### U02 — Type: the system font, one scale
The system font stack (`system-ui, -apple-system, "Segoe UI", sans-serif`),
antialiased; no webfont is loaded, ever. Numbers that line up, an ISBN or a
page count, use tabular figures.

One scale, in pixels, each step with its one job:

| Step       | Size / weight | Job                                                           |
|------------|---------------|---------------------------------------------------------------|
| page title | 22 / semibold | the `h1` of a screen, tight letter-spacing                    |
| card title | 20 / bold     | the title of an ouvrage, line-height 1.2                      |
| field      | 18 / regular  | what the reader types                                         |
| row title  | 16 / semibold | the title of an ouvrage in a list, a list's filter, line 1.2  |
| button     | 16 / semibold | the primary action                                            |
| lead       | 15 / regular  | a subtitle, an empty-state sentence                           |
| body       | 14 / regular  | hints, messages, label/value rows, line 1.4                   |
| label      | 13 / semibold | a field label, in `muted`                                     |
| overline   | 12 / semibold | uppercase, tracked, in `accent`: série · tome, album for a BD |

A screen uses the steps and nothing between them: no 17, no 21. A step that
no job fits is added here, not improvised in a component. Weight carries the
hierarchy; colour (`text`, `muted`, `accent`) carries the role; size does the
rest.

An ouvrage's screen has no page title: the card title of its card is the
screen's `h1`, the overline outside it. While a form shows in the card's
place, the `h1` is the ouvrage's title as answered, visually hidden.

### U03 — Page: header, content, tab bar
Every screen is one column, designed at 390 px wide and read top to bottom.
The shell that holds it, the update banner, the content and the tab bar, is
pinned to the window, `fixed` at its four edges, never measured in a
viewport unit:

1. **Header**: the page title and, under it, one hint sentence in `body`,
   `muted`, ending with a full stop. A screen with nothing to explain yet
   has no hint: a bookshelf's, until it shows its ouvrages. Padding 20 at
   the sides, 20 above, 12 below. Nothing else lives there: no back arrow,
   no action button. It belongs to its screen and scrolls with the content.
   A screen about one thing that has a picture, a series' cover, may open
   with a **band** above the header: the picture cropped from its top, at
   the full width of the column, 130 tall, no text on it; no band when
   there is no picture or it does not load. Under a band the header has 12
   above it in place of 20, and the first block of the content follows the
   header's 12 with no other space.
   A screen about one ouvrage has no header: its card is the first block
   of the content, 20 under its top.
2. **Content**: the blocks of the screen, 20 apart, 20 of side padding, on
   `bg`. A block may have a label above it, the `label` step in `muted`,
   naming the block as a label names a field (*Mes bibliothèques*). At the
   label's right sits at most one icon button (U04): a plus in a circle
   that opens the block's form as the last row of its list (U04), or the
   block of a choice under it; or, on the block of a choice, a cross that
   closes it. The plus is gone while the form or the choice is there, and
   the form leaves only on its success. A row that leads to a screen is a
   link as a whole, with no chevron, and may hold one icon button at its
   right. Header and content scroll together; the tab bar stays put. The home page ends with the
   revision, `label` step, `muted`, one line.
   While a form shaped like a card (U06) runs under it, the form's primary
   button stays docked above the tab bar, on `bg`, a `border` hairline over
   it; at the end of the form it sits back in its place, without the
   hairline. The keyboard covers it.
   The line of buttons under a card (U04), a primary button and its square
   button, is docked the same way whenever it shows, under a card as under
   a form, and so is the question that takes its place.
3. **Tab bar**: on `surface` with a `border` hairline above, 48 tall, in
   four equal columns. A tab is its icon alone, drawn at 32, `accent` when
   it is the screen shown and `muted` otherwise; a link, its `aria-label`
   the name of its screen. In this order: *Accueil*, a house; *Ajouter*,
   the barcode, the way to add an ouvrage; *Catalogue*, a library, the
   reader's catalogue; *Souhaits*, a gift, the wishes. No tab stands in a
   circle or on a fill: the four read alike. Below the
   bar the padding the phone's home indicator needs, the bottom safe area
   and nothing more: without one the bar ends at the screen.

Spacing has three sizes: 20 between blocks, 14 inside a card, 8 between a
control and what belongs to it (a label and its field, a field and its
button, an icon and its text). Radii have two: 12 on controls, 14 on cards
and sheets; icons inside a control get 10.

Wider than a phone, the column keeps its width, capped at 480 and centred on
`bg`; nothing rearranges into several columns. Desktop is a bonus (PRD §4),
not a second layout.

### U04 — Controls: field, primary button, icon button
**Field.** Its label above it, `label` step, `muted`; then the box, 50 tall,
full width, `surface`, a 1.5 px `border` outline, radius 12, 14 of side
padding, the text in the `field` step; it takes the `accent` outline while
it has the focus. One label may name several fields of one kind, *Auteurs*
over the authors of a form: each then has no label of its own, its
`aria-label` naming it, *Nom de l'auteur*. The placeholder is an example of a
valid value in `muted`, never an instruction; the fields of a form shaped
like a card (U06) have none, so that an empty field reads as empty. The
keyboard matches the value: numeric for an ISBN. What the reader types stays as typed; the rule that
reads it lives in the domain, not in the field. A field the answer refuses
takes a `danger` outline and keeps its text, and keeps the outline while it
has the focus; the message goes under it (U05).
An icon that sends the field, the magnifier *Chercher* of the lookup, sits
inside the box at the right, as an icon button; the keyboard's go key does
the same. While its action runs, a spinner in `accent` takes its place, its
`aria-label` becomes the action in progress with an ellipsis, *Recherche en
cours…*, and it accepts nothing; the field stays editable. A word that says what the text is sits there
too, in `body` semibold, once the box holds text: *Existante* after a
check in `accent`, or *Nouvelle* in `muted`, for a series; *Existant* or
*Nouveau* for an author.
A field of several lines, a summary, is three lines tall when empty and
grows with its text; it keeps the line breaks typed.

**Way in.** Another way to fill a field than typing, the camera that reads
a barcode: a 50 square on the field's line, at its right, 8 apart, radius
12, its icon at 22. A tap opens the way's block under the field and a
second tap closes it; one way is on at a time. Off, the square is on
`surface` with a 1.5 `border` outline, its icon in `accent`, its
`aria-label` the action, *Scanner le code-barres*; on, it is on `accent`,
its icon white, its `aria-label` the way back, *Fermer la caméra*. The
icon is the same on and off. A way the browser lacks has no square, and
the field takes the line.

**Search field.** A field that narrows the list under it as the reader
types: the box of a field with no label above it, its `aria-label`
naming what it searches, *Rechercher dans le catalogue*, its placeholder
in `muted` naming the fields searched in place of an example value,
*Titre, série, auteur, ISBN*; over the series, *Rechercher dans les
séries* and *Nom de la série*. The glyph `Search` sits inside the box at
its left, in `muted`, 8 before the text, as decoration; once the box
holds text, the cross *Effacer la recherche* sits at its right, an icon
button, and the browser's own clear button never shows. After a tap on
the cross, the focus is in the box and the keyboard open. It is a search
input, its keyboard key reading search, with no primary button: the
search runs as the reader types.

**Suggestions.** While a field has the focus and holds text, up to five
values it may take show in a block of their own 4 under its box, on
`surface`, a 1.5 `border` outline, radius 12: one row per value, 44 tall,
in the `field` step, the whole row a button, a `border` hairline between
two rows, inset 14 each side; the part of the value that matches the text
in semibold, the rest regular. A tap on one fills the field; the tap, or
leaving the field, closes them.

**Box of lines.** One box may hold the lines of one thing, an author's name
and roles: the box of a field, growing with its lines, a `border` hairline
between two lines, inset 14; a line is a field without a box of its own, or
the line of a list of several choices. The box takes the `accent` outline
while one of its lines has the focus or its list is open. A refused one
takes the `danger` outline whole, kept with the focus, and its message goes
under the box (U05).

**Form in a list.** A block's form is the last row of its list (U03), and
it has no primary button. Its fields have no label: a placeholder in
`muted` names each one, in place of an example value. Each keeps the box
of a field, 44 tall in place of 50, 12 of side padding, 10 from the
row's edges, so the form never reads as one more row of the list. Its
first field takes the focus when the form opens. At
the row's right, a check sends the form: an icon button in `accent`, drawn
at stroke 3, absent until the form can be sent, its place kept. While the
form is sent, a spinner takes its place. A message goes under the fields,
inside the row (U05).

**Choice among many.** Not a field and never a native `select`: a block of
its own under the list it adds to, its label naming what to choose
(*Choisir un lecteur*), at the label's right a cross, *Fermer*, in `muted`,
that closes it. It is brought into view when it opens. One row per option,
in `text`, the whole row a button; the block shows five rows and half of
the sixth, and scrolls inside itself. A tap on an option makes its row the
form, the option's name then its controls and the check; a tap on another
option moves the form there. While the form is sent the block accepts
nothing else, and on success it is gone.

**List of several choices.** Values of which the reader chooses several,
the roles of an author: a line of a box of lines, a button at least 44
tall, `aria-expanded`, that reads the values chosen in `body`, empty when
none is, the chevron in `muted` at its right, turned up while the list is
open; the values chosen are its description, so that a screen reader says
them after its name. A tap opens the list 4 under the box, shaped as the suggestions: one
row per value, its word in the `field` step, each row a toggle,
`aria-pressed`, the check in `accent` at its right when chosen; the rows a
group named after what they choose, *Rôles*. A tap on a row chooses or
releases its value and the list stays open; a tap on its line, or anywhere
else, closes it.

**List of one choice.** Values of which the reader chooses one, and one
is always chosen: whose wishes a page shows, the bookshelf the catalogue
shows. Its line is a box of its own, the box of a field with no label
above it, a button, `aria-expanded`, named after what it chooses,
*Lecteur*, *Bibliothèque*, that reads the value chosen in the `row title`
step, the chevron in `muted` at its right, turned up while the list is
open; the box takes the `accent` outline
while it is, and the value chosen is its description, as for a list of
several choices. The list opens 4 under the box, shaped as the suggestions,
over the content and not pushing it: one row per value, its word in the
`field` step, each row a radio of a group named as the line, the check in
`accent` at its right on the chosen one; it shows eight rows and half of
the ninth, and scrolls inside itself. A tap on a row chooses its value
and closes the list; a tap on the line, or anywhere else, closes it with
nothing changed. The choice applies at once, with nothing sent. The
bookshelf's line is drawn once the reader's bookshelves have arrived, and
never for a reader of one.

**Row action.** An action that destroys, on one row of a card, asks
first, inside the row: an icon button at the row's right, the trash
*Retirer un exemplaire* on a bookshelf row (U06). A tap turns the row into
its question, in its place, on `bg`, radius 10, its text 8 from its edges:
the sentence in `body` regular, then the cross *Annuler* in `muted`, then
the check in `danger`, drawn at stroke 3, both centred on the sentence's
first line. The cross puts the row back as it was; the check sends. While
it is sent, a spinner takes the check's place and the row accepts nothing.
A message goes under the question, inside the row (U05). One row of a card
asks at a time: another row's action moves the question there. Nothing
undoes it after the check; the row's new state is the success.
The trash removes a row from where it is, and asks first only when what it
removes is stored: a row of a form not yet sent, an author, goes at once,
and the focus goes to the text button that adds a row.

**Segmented choice.** Two views of one screen, each at its own address: a
block 44 tall, full width, on `surface`, a 1.5 `border` outline, radius 12,
the first block of the content or the one under the bookshelf selector,
with no label. Its halves are equal, each
a link to its view, its name in the `button` step; the current one on
`accent` in white, inset 2, radius 10, marked `aria-current`, the other in
`muted`. The halves sit in a `nav` named after what they switch (*Vue du
catalogue*), as the tabs of the tab bar are links. The tab opens the first
view; the address, not the app, remembers the view shown.
In a form, the segmented choice chooses a value, with no address: as many
equal parts as values, each a radio, the chosen one on `accent` as the
current view, with no label.

**Chips.** A choice that may stay unmade, the state of a reading, saved by
the tap: one chip per value on one line, 6 apart, with no label, in a group
named after what they choose (*État de lecture*). A chip is a toggle,
`aria-pressed`: 36 tall in a box 44 tall, radius 18, a 1.5 `border` outline
on `surface`, its word in `body` semibold in `muted`; the chosen one on
`accent` in white, and a tap on it releases it. Each chip is as wide as its
word, the space left on the line shared equally among them; the line wraps
when a word does not fit. While a tap is sent, a spinner takes the place of
the tapped chip's word, in `accent`, in white on the chosen one, the chip
keeping its size, and the chips accept nothing until the answer.

**Tag.** A name a reader files an ouvrage under, among others in a row
under the label *Tags*: 32 tall, radius 16, with no outline, on `border` as
a fill, its name in `body` in `text`, 12 at each side, a link to the
catalogue narrowed to it. The tags sit at their own width from the
content's edge, 8 apart, and wrap, 12 between two lines. One the reader may
remove carries a cross at its right, 16 in `muted` in a box 32, an icon
button named after it, *Retirer le tag manga*. The row ends with the plus
that adds one, 18 in `accent` in a circle 32 with a 1.5 `border` outline,
*Ajouter un tag*; a tap opens a field 8 under the row, with no label, its
placeholder the plus's name in place of an example value, the check that
puts the name inside the box at its right once it holds text, and its
suggestions under it; the plus is gone while the field is open. A put or a
removal is saved and sent as a chip is, a spinner in the place of the
check or of the cross.

**Rating.** Whole stars from 1 to 5: five icon buttons side by side, the
first star's left edge on the content's edge, named *Note : 1 étoile* to
*Note : 5 étoiles*; filled with `accent` up to the rating, the others
outlined in `muted`. The star of the shown rating is `aria-pressed`, and a
tap on it clears the rating. A tap is saved and sent as a chip is, a
spinner in the star's place. A rating only read, another reader's, is the
five stars at 16, 2 apart, after the words of its line, one image named as
the star of its rating. The other readers' lines are the items of one list,
with no label, named *Lectures de la maison*.

**Primary button.** One per card or form, and never two side by side; at
most one square button stands beside it. It is the next step of the
screen's flow: the add for the card, *Enregistrer* for the form of a held
ouvrage, opened from its page and present while the form is. 50 tall,
radius 12, `accent` with white on it, `accent` pressed shade on press. It
sits 8 below the card, full width, and its label is a verb in the
infinitive in the `button` step. A button that puts a thing somewhere the
reader named reads that name in place of the verb, the add reading the
reader's default bookshelf, *Bibliothèque de Chloé*: its glyph at 22
before the name, 12 apart, the name on one line and cut with an ellipsis
when the line is too short, 12 of side padding, and an `aria-label` that
says the action whole, *Ajouter à Bibliothèque de Chloé*. A field has
none: its magnifier sends it. While its action
runs it is busy: the button dims and accepts nothing, a white spinner
turns at the left of the label, and the label becomes the action in
progress with an ellipsis, *Enregistrement en cours…*; the fields of a
form look the same and accept nothing. While another action of its line
is sent, a button accepts nothing and keeps its look.
It comes back to itself when the answer arrives, whatever the answer is.

**Square button.** A second action of a card, the wish beside the add: a
50 square on the primary button's line, at its right, 8 apart, radius 12,
its glyph at 22, with no word: its `aria-label` names the action, *Ajouter
à mes souhaits*. It is a toggle, `aria-pressed`, saved by the tap. Before,
it is filled as the primary button: on `accent`, its glyph in white. Done,
it is on the tint of `accent` (U01) with a 1.5 `accent` outline, its glyph
in `accent`, and its `aria-label` is the way back, *Retirer de mes
souhaits*; a tap undoes the action and asks nothing. While a tap is sent,
a spinner takes the glyph's place and the line of buttons accepts
nothing. When the primary button has no place on a screen, the square
stands alone at the right of the line.

**Mark.** The glyph of a button that adds a thing is the icon of the tab
where the thing will be found, the library for the add and the gift for
the wish, with a small plus on its top right corner: 11, stroke 3, bare,
on no disc, in the glyph's colour. Done, the plus is a check.

**Line question.** An action of the line of buttons that needs a word
first, a wish for an ouvrage the reader has, asks in the line's place, as
a row does (row action): the question takes the place of both buttons, on
`surface` with a 1 px `border`, radius 10, at least 50 tall, its text 12
from its left edge; the sentence in `body` regular, then the cross
*Annuler* in `muted`, then the check in `accent`, since nothing is
destroyed, named as the button it stands for. The cross puts the buttons
back as they were; the check sends, a spinner in its place, and the
buttons come back with the answer.

**Icon button.** An icon alone, 22, in a box 44 by 44, radius 10, no
border, no background, `accent`; always an `aria-label` that names the
action in French, *Chercher*, *Modifier*. An icon button that toggles a
state changes its icon, the pencil *Modifier* becomes the cross *Annuler
les modifications*, and its label with it.

**Text button.** A verb in the infinitive, `button` step, `accent`, no
border, no background, 44 tall, 12 of side padding. It lives in a banner
(U09), under a card's folded summary (U06), and under the rows of a form,
its word on their left edge, *Ajouter un auteur*, nowhere else: on a
screen the action is the primary button.

**Dot.** A choice among a few pictures, under the picture (U06): a button 44
tall and 32 wide, no border, no background, the dot drawn 8 across in its
centre, so that three fill a cover's 96 of width. The dot is drawn 6 under
the picture: its 44 of height reaches 12 over the picture's edge and 12
over what follows.

Every control is at least 44 tall and wide, the dot alone 32 wide.

### U05 — Feedback: message, skeleton, empty state
A screen answers under the control that asked, in the place the answer will
take, and one answer replaces the previous: a message replaces a card, a
card replaces a message, never two at once. A docked button, or a docked
line of buttons (U03), is the exception: its message stands over it, 8
apart, docked with it.

**Message.** A round alert icon, 22, and one sentence in the `body` step,
both in `danger`, 8 apart, left-aligned under the field that failed, which
takes the `danger` outline (U04). The sentence is short and says what is
wrong, not what to do, when the fix is obvious: *ISBN invalide*, *ISBN
inconnu*. When the reader can do nothing but wait, it says so and no more:
*Erreur lors de la recherche, veuillez réessayer plus tard.* A sentence
that answers no field, a refused camera, is the one exception: the field
keeps its outline, the sentence stands over the answer under the field
without replacing it, and it says what to do, the fix being outside
Libris: *Caméra refusée. Autorisez-la dans les réglages du navigateur.*
Colour is never
the only signal: the icon and the words carry it too. There is no success
message; the result itself is the success.

**Skeleton.** While an answer is on its way, a grey silhouette of it stands
where it will appear: the card's outline on `surface`, its cover and text
lines as `border` blocks, rounded 6, at 80 % opacity, no animation. It is
the same size as the thing it announces, so nothing jumps when the answer
lands. It appears with the spinner of the control that asked (U04) and
leaves with it.

**Empty state.** A screen with nothing to show yet centres an outlined icon,
48, `muted` at 60 %, over one sentence in the `lead` step, `muted`, 28 of
padding around. The sentence says what will fill the space, not that it is
empty. The one of a bookshelf names it, *Les ouvrages de Bureau apparaîtront
ici.*, *Les séries de Bureau apparaîtront ici.* The lookup screen has none:
before the first search, the space under the field is simply empty.

**No match.** A search that finds nothing says so in one sentence where
its answer would stand: the `lead` step, `muted`, left-aligned, with no
icon, the words searched between guillemets, *Aucun ouvrage ne
correspond à « gaston ».*, and in the series' box *Aucune série ne
correspond à « gaston ».* Ouvrages searched in a bookshelf name it after
the words, *Aucun ouvrage ne correspond à « prince » dans Salon.*, and so
do the series, *Aucune série ne correspond à « gaston » dans Salon.* It is
not an empty state: it says that nothing matches, not what will fill the
space.

No toast: an answer stays where it landed until the next one replaces it,
and it never floats over the page. The camera sheet is a block of the
content, under the field, not a layer over the page; while open it takes
the place of the answer under the field, which shows again as left when
it closes.

### U06 — Cards
**Card.** A card shows one thing the app knows, an ouvrage: `surface`, a
1 px `border`, radius 14, 16 of padding, its parts 14 apart. Top part, side
by side: the cover at the left, 96 by 149, radius 6, `border` behind it
while it loads, never stretched; when there is none, or the image does not
load, the same block holds an outlined book icon, 48, `muted` at 60 %,
centred, the stand-in of U05's empty state; at its right,
stacked 6 apart, the overline (série · tome, or série · album for a BD, U02),
the card title, the subtitle in `lead` `muted`, and the authors in `body`,
grouped by their whole set of roles: the names alone on one line, separated
by commas, when every author shares one set (*Eiichirō Oda*, *Erckmann,
Chatrian*), otherwise one line per author, the name in `text` and its roles
after a middle dot in `muted` (*René Goscinny · scénario*, *Albert Uderzo ·
dessin*); the card sorts the authors by their first role, scénario, dessin,
couleurs, traduction, then by name, ignoring case and accents. Between the
top part and the field rows, one row per bookshelf holding a copy, 44
tall, its words 12 under its top, `body` semibold, `text`, the book icon at
22 before them, centred on their first line: *Dans* and the name, then,
when it holds more than one, the count on a second line in `body` regular,
`muted` (*2 exemplaires*); by name, ignoring case and accents. The row of a
bookshelf the reader owns carries at its right the trash, a row action
(U04), centred on the first line too. When no bookshelf of the reader
holds a copy, one row of the same shape, *Dans aucune de vos
bibliothèques*. Under the bookshelf rows, when a reader wishes the
ouvrage, one row of the same shape, the gift before its words, with no
icon button: *Souhaité par* and the readers' names, the reader last as
*moi*, or *Dans mes souhaits* when the reader alone wishes it; the gift in
`accent` when the reader is among them, in `text` otherwise.
Middle part: the summary, when there is one, one paragraph per line, in
`body`, `text`, line-height 1.4, 8 between two paragraphs. Past six lines
it is folded: the sixth ends on an ellipsis, and a text button, *Lire la
suite*, sits right under it, its word on the summary's left edge; a tap
shows the whole summary and the button goes, for good. Then one row per
field, `body`, the label at the left in `muted` and the value at the right
in `text`, right-aligned, 7 of vertical padding, a `border` hairline above
each row: *Collection*, *Éditeur*, *Année*, *Langue*, *Pages*, *ISBN*, in
that order. A field with no value has no row; a card never says *inconnu*.
The fields are the card's last part.
A card may carry one icon button (U04) in the top right corner of its top
part, the text at its left ending 8 before it: the screen that shows the
card gives it, and the card does not know what it does.

**Covers.** When the card is given candidate covers, a row of dots sits
under the cover block, centred, in the order of the answer. There is one dot
per candidate not failed: the shown one is a disc in `accent`, the others a
1.5 ring in `muted`. Each dot is a button named after its source,
*Couverture inventaire.io*, pressed when its cover is shown; a tap shows that
cover. Under the row, centred, the shown cover's source name is in `body`,
`muted`. A candidate keeps its dot while it loads and loses it when it
fails. When none is left, the stand-in shows, with neither dots nor name.
The name says where the picture comes from; no other part of the card names
a source.

A card is presentational: props in, one thing out, the source of the cover
it shows, none for the stand-in. It shows what it is given
and decides nothing about it but which of its covers it shows: the one
tapped, else the one the screen names, else the first not failed; the
words it displays for a role come from the `fr` catalogue, keyed by the
code the API answers, and the word of a language from the browser, its
French name of the ISO 639-1 code.
When another field of the answer chooses the word, the kind naming a role
or a volume, the choice lives in the key (`role.MANGA.WRITER`,
`isbn.card.series.BD`) and every value of that field carries its full set
of words, so the catalogue reads as the spec's table and the component
picks an entry and never branches.

**Form card.** A form that edits an ouvrage is shaped like a card: the
card's block, its top part and its bookshelf rows, without their trash,
then the fields (U04),
14 apart, each with its label or under one that names several; its primary
button under it as under the card (U03). A form opened from a card's pencil
takes the card's place, and the pencil becomes the cross in the same corner.

**Strip.** A list of ouvrages read by their covers, on the home page: a
block with its label (U03) and, under it, its ouvrages side by side, each
the cover of a card, 96 by 149, radius 6, with its stand-in, 12 between
two; under a cover, 6 lower and at its width, the ouvrage's words in
`body`, `text`, two lines at most. The strip sits on `bg`, on no `surface`
block: its first cover is on the content's left edge, and it runs through
the content's side padding to the screen's right edge, where a cover is
cut. It scrolls sideways under the finger, as the browser scrolls: no
scrollbar, no snapping, no arrows. An ouvrage, its cover and its words, is
one link to its page, and the strip is a list named after its label.

### U07 — Icons: Lucide, inline
An icon is a Lucide icon from `@lucide/vue`: an inline SVG on a 24 grid,
round caps and joins, `currentColor`, stroke 1.8 set once for the whole
app, and stroke 3 for the check of a form in a list, of a row's question and
of a line question, and for the mark of a button's glyph (U04). It has no fill,
except an icon's filled variant: the star and the crown, filled with
`currentColor`. Sizes are 11 for the mark of a button's glyph (U04), 16
for the stars of a rating only read (U04) and for the icon that opens a
line of a list's row, 22 for the alert of a message, the bookshelf
rows of a card (U06), the stand-in of a row's missing cover, the glyph
of a button and of a search field, and the chevron and the check of a
list of several choices or of one choice (U04), 32 on the tab bar, 48 for an empty state
(U05). A component imports the icon it shows under its Lucide name:
`House`, `ScanBarcode`, `Library`, `BookOpen`, `CircleAlert`, `Search`,
`RefreshCw`, `CirclePlus`, `Check`, `Star`, `Crown`, `Pencil`, `X`,
`Trash2`, `ChevronDown`, `Camera`, `Plus`, `Gift`. No hand-drawn icon, no
icon font.

An icon next to a word is decoration: `aria-hidden`, the word carries the
meaning. An icon alone is a button (U04) or a tab (U03) and carries its
`aria-label`.

### U08 — Words on screen
French, in the words `docs/GLOSSARY.md` gives for the screen: ouvrage, série, tome, collection, auteur,
lecteur, bibliothèque, exemplaire, souhait, and a role as the activity, not the
person: scénario, dessin, couleurs, traduction. Every sentence and label
lives in the `fr` catalogue; a component never holds a French string.

Sentences are short, in the plain present, without exclamation marks, and
end with a full stop when they are sentences (*Saisissez l'ISBN de
l'ouvrage.*) and without one when they are labels or messages of a
few words (*ISBN*, *ISBN invalide*, *Chercher*). The reader is addressed as
*vous*. An action in progress ends with an ellipsis (*Recherche en
cours…*). A title names the thing done on the screen, in the infinitive with
its object: *Ajouter un ouvrage*. Four screens take a proper name instead:
the home page, *Libris*, the application's name, a bookshelf's screen, the
bookshelf's name, a series' screen, the series' name, and an ouvrage's
screen, the ouvrage's title. Typography is French: the non-breaking space
before `:`, `;` and `?`, guillemets « » for quotes with a non-breaking
space inside each, the middle dot ` · ` to join two facts on one line
(*One piece · tome 1*).

How long ago a thing happened is said in words, in lower case, counted in
calendar days on the phone's clock and rounded down: *aujourd'hui*,
*hier*, *il y a 3 jours* from 2 to 6 days, *il y a 2 semaines* from 7 to
29, *il y a 4 mois* from 30 to 364, a month being 30 days, then *il y a 1
an*, *il y a 2 ans*, a year being 365.

Proper names keep their own spelling and case, *Open Library*, *BnF*,
*Eiichirō Oda*; a title of an ouvrage is shown as the source gives it.

### U09 — Banner: what the app says, above every screen
When the app has something to tell the reader that is no screen's answer, a
new version is ready, it says it in a banner above the header of every
screen: `surface` with a `border` hairline below, 20 of padding at the
left, 8 at the right, 5 above and below; an icon, 22, in `accent`, one
sentence in `body`, `text`, 8 apart, and one text button (U04) at the
right. It is part of the page: it pushes the screen down, floats over
nothing and stays until the reader acts. One banner at a time, owned by the
app shell, not by a screen. While its action runs the sentence becomes the
action in progress with an ellipsis, a spinner takes the icon's place and
the button leaves.
