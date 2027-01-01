# Libris — Progress log, Bookshelf filter

The entries of `agent/PROGRESS.md` of the bookshelf filter, T335 to T347,
done 2027-01-02, moved here on 2027-01-02 once what a run needs of them
was in `agent/gotchas/`. Nothing is appended here.

## 2027-01-01 — T335 the catalogue narrowed to a bookshelf — done
- Did: the backend pins `v1.3.0`. `GET /api/v1/editions?bookshelf=` answers
  the reader's editions with a copy on that bookshelf, in the catalogue's
  order and pages, and an empty page for a bookshelf that is not theirs.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: `bookshelf` with `q` or `tag` is answered as without it until
  T336. `GET /api/v1/series` checks that `bookshelf` is an id and ignores
  it, in a parameter named `ignored` that T337 renames when it uses it.

## 2027-01-01 — T335 the catalogue narrowed to a bookshelf — reworked
- Did: `CatalogueController` holds the query parameter `bookshelf` as
  `bookshelfId`; nothing changes on the wire. The gotcha on
  `TooManyFunctions` names `JdbcCatalogueEditions`, at 10 functions.
- Decided: nothing; the reviewer's verdict on #763 amends no part of the
  brief, whose `bookshelf` is the parameter's name on the wire.
- Deviations from the brief: none.
- Left over: T337 meets the same point in `SeriesController`, where
  `ignored` becomes `bookshelfId`.

## 2027-01-01 — T336 the search within a bookshelf — done
- Did: `GET /api/v1/editions` narrows `q`, `tag`, `bookshelf` and `after`
  together; words and an ISBN are searched on the bookshelf alone, and the
  nearest matches are looked for there when the words find nothing there.
- Decided: `pageOf` binds the tag and the bookshelf in every page's
  statement, null when the filter holds none, so only `narrowingTo` tells
  the filters apart.
- Deviations from the brief: none.
- Left over: nothing; `GET /api/v1/series` still ignores `bookshelf`, until
  T337.

## 2027-01-01 — T337 the series of a bookshelf — done
- Did: `GET /api/v1/series?bookshelf=` answers the series with an edition on
  that bookshelf, each with the count and the kind of its editions there,
  and none for a bookshelf that is not the reader's.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: the cover is still that of the first edition of the whole
  catalogue, so `coverUrl` is null on a bookshelf without that edition,
  until T338.

## 2027-01-01 — T338 the cover of a series on its bookshelf — done
- Did: `GET /api/v1/series?bookshelf=` gives each series the cover of the
  first of its editions on that bookshelf, as a shelf reads; without
  `bookshelf`, and on the page of a series, the cover is the one of before.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: nothing on the backend, whose scenarios of `bookshelf-filter`
  all run; the frontend starts with T339.

## 2027-01-01 — T339 the selector lists the reader's bookshelves — done
- Did: over the ouvrages' switch, a reader of several bookshelves sees the
  selector *Bibliothèque* and opens the list of every one of them. The
  frontend pins `v1.3.0`; U04 names the bookshelf beside the wishes' reader.
- Decided: nothing beyond the brief.
- Deviations from the brief: three cases of `ChoiceLine.spec.ts` changed
  their title, a choice handed up in place of a reader; their bodies did
  not.
- Left over: the choice narrows nothing until T340, and the address forgets
  it until T341. The selector was not seen on a screen. `specs/catalogue.md`
  still writes the hint *Les ouvrages de toutes vos bibliothèques.*, to
  reword with Tophe.

## 2027-01-01 — T340 the ouvrages of the bookshelf chosen — done
- Did: a bookshelf chosen in the selector lists its ouvrages, page after
  page, and *Toutes les bibliothèques* the whole catalogue again; the rows
  stay until the answer, and a late one changes nothing.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: a bookshelf with no copy reads the whole catalogue's empty
  sentence, with no search box, until T342; words searched are not narrowed
  until T343. The narrowed list was not seen on a screen.

## 2027-01-01 — T341 the address keeps the bookshelf — done
- Did: a bookshelf chosen is written in the address, beside the words, and
  an address with one opens narrowed to it, back from an ouvrage's page
  too; the *Catalogue* tab opens every bookshelf.
- Decided: *Toutes les bibliothèques* tapped over an address whose id is not
  the reader's takes that id out of the address, a choice like any other.
- Deviations from the brief: none.
- Left over: words and a bookshelf in one address are searched in the whole
  catalogue until T343, and the switch to the series forgets the bookshelf
  until T346. The way back was not tried on a phone.

## 2027-01-01 — T342 a bookshelf with no copy — done
- Did: a bookshelf chosen with no copy on it reads *Les ouvrages de Bureau
  apparaîtront ici.* under the selector, the switch and the search box, and
  the answer to words typed there takes the sentence's place. U05 holds the
  sentence.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: words typed over an empty bookshelf are searched in the whole
  catalogue until T343; the series' side is T345. The screen was not
  compared with its mockup.

## 2027-01-01 — T343 the words searched in the bookshelf — done
- Did: words typed with a bookshelf chosen are searched there, their next
  pages too; an address with both opens on them, the box emptied shows the
  bookshelf's ouvrages, and one change of the address asks one search.
- Decided: `CatalogueView` follows its three props in one watcher, in place
  of one each. A tag that changes lists the choice at once through
  `narrowTo`, so a tag left for a bookshelf does not ask the whole catalogue
  first.
- Deviations from the brief: none.
- Left over: the sentence of words that find nothing does not name the
  bookshelf until T344, and the series' side is T345 to T347. The screen was
  not seen on a phone.

## 2027-01-01 — T344 the search's sentence names the bookshelf — done
- Did: words that find nothing on the bookshelf chosen read *Aucun ouvrage
  ne correspond à « prince » dans Salon.*, over the nearest matches and
  their error too, until the next answer; every bookshelf chosen, or a
  reader of one, reads the search's own sentence. U05 holds the sentence.
- Decided: in `CatalogueView` one function, `bookshelfNamed`, finds a name
  by its id for this sentence and the empty bookshelf's.
- Deviations from the brief: none.
- Left over: the series' sentence is T347's. The screen was not seen on a
  phone.

## 2027-01-01 — T345 the series narrowed to a bookshelf — done
- Did: a bookshelf chosen on the series lists its series alone, kept in the
  address beside the words; one with no series reads *Les séries de Bureau
  apparaîtront ici.* under the search box. U05 holds the sentence.
- Decided: the selector is one component, `BookshelfChoice`, for both views,
  and `bookshelvesToChoose` in `domain` says which bookshelves it offers.
  `SeriesView` asks through a watcher on the bookshelf chosen.
- Deviations from the brief: none.
- Left over: the switch between ouvrages and series forgets the bookshelf
  until T346, and the sentence of words that find nothing does not name it
  until T347. The screen was not seen on a phone.

## 2027-01-01 — T346 the switch keeps the bookshelf — done
- Did: the switch leads to the bookshelf chosen, from the ouvrages to the
  series and back, the words left behind; a series' row reads its name and
  its count apart, and a cover that failed no longer hides the next one.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: the sentence of words that find no series does not name the
  bookshelf until T347. The screen was not seen on a phone.

## 2027-01-01 — T347 words that find no series of the bookshelf — done
- Did: words that find no series of the bookshelf chosen read *Aucune série
  ne correspond à « gaston » dans Salon.*, until the next answer; every
  bookshelf chosen, or a reader of one, reads the box's own sentence. U05
  holds the sentence.
- Decided: in `SeriesView` one function, `bookshelfNamed`, finds a name by
  its id for this sentence and the empty bookshelf's, as in `CatalogueView`.
- Deviations from the brief: none.
- Left over: the *Done* of `specs/bookshelf-filter.md` is Tophe's walk. The
  screen was not seen on a phone.
