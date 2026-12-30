# Libris — Progress log, Bookshop cover

The entries of `agent/PROGRESS.md` of the bookshop cover, T299 to T302,
done 2026-12-30, moved here on 2026-12-30 once what a run needs of them
was in `agent/gotchas/`. Nothing is appended here.

## 2026-12-27 — T299 the bookshop gives the cover the first source lacks — done
- Did: the cover worker asks leslibraires.fr second, through
  `LeslibrairesSource`, a `CoverFetch` alone; its address is
  `libris.sources.leslibraires-url`. S1 of `specs/bookshop-cover.md` is live.
- Decided: nothing the brief left open.
- Deviations from the brief: none.
- Left over: the page's ISBN is not checked, nor its size bounded, T300; two
  pages are asked with no pace between them, T301, so the branch is not
  deployed before both. D02's list of the sources' clients does not name
  leslibraires.fr: the wording is proposed in the pull request.

## 2026-12-28 — T300 a page that gives no cover sends the worker on — done
- Did: `LeslibrairesSource` takes a picture only from the page whose
  `gtin13` is the ISBN asked, and reads the page within a picture's five
  megabytes, through `pageAt` in `SourceHttp.kt`. S2 of
  `specs/bookshop-cover.md` is live.
- Decided: nothing the brief left open.
- Deviations from the brief: none.
- Left over: two pages are asked with no pace between them, T301, so the
  branch is not deployed before it.

## 2026-12-28 — T301 two pages are asked five seconds apart — done
- Did: `LeslibrairesSource` asks its pages through `PagePace`, which waits
  for what is left of five seconds since the last page, within a run and
  from one run to the next. S3 of `specs/bookshop-cover.md` is live.
- Decided: nothing the brief left open.
- Deviations from the brief: none.
- Left over: nothing. The three tasks of the feature are done: the branch no
  longer waits for the pace to be deployed. The *Done* walk is Tophe's.

## 2026-12-28 — T302 a page the site refuses is asked again — done
- Did: `LeslibrairesSource` asks a page answered 503 again by the ISBN, five
  times in all at most, each ask through `PagePace`; after five refusals the
  worker goes on. S4 of `specs/bookshop-cover.md` is live.
- Decided: `pageAt` answers a `PageAnswer`, the page and whether the site
  refused it, rather than throwing on the 503: no exception carries a flow
  the source expects.
- Deviations from the brief: none.
- Left over: nothing. The four tasks of the feature are done; the *Done*
  walk is Tophe's.
