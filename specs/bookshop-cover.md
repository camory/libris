# Bookshop cover

**Why:** PRD §3, §4.1 and §4.7. A reader sees the cover of an edition the
three catalogues have no picture for: the worker reads it on the edition's
page at leslibraires.fr, a bookshop's site. Now, because 16 of the 247
editions of production await a cover no source gives, and leslibraires.fr
has a picture for the 16.
**Status:** done 2026-12-30
Checked by Tophe on staging, recorded on 2026-12-30.

This spec amends `specs/covers.md` S7: the worker's order becomes
inventaire.io, leslibraires.fr, Open Library, then the BnF. The tests of S7
stay its proof, with four sources: its case of the first source having the
picture also proves leslibraires.fr is not asked then.

## Scenarios

**S1 The bookshop gives the cover the first source lacks** · backend

```gherkin
Given an edition with an ISBN and no chosen source
	And inventaire.io has no picture for it
	And leslibraires.fr has a page for its ISBN, with a picture

When the worker runs

Then it asks leslibraires.fr for the page of the ISBN, then for the
     picture the page names
	And stores it, normalised, as covers S4 and S6 say
	And asks neither Open Library nor the BnF
```

leslibraires.fr has no API: the page is asked by the ISBN, the site
redirects to the article's page, and the picture's address is read in the
page. A page counts when it bears the ISBN asked. The address is taken as
the page gives it, a WebP of 800 pixels at most on a side: the site refuses
any other size. Nothing else is read from the page.

The picture is stored as given: Libris does not judge whether it is a
cover, and a publisher's picture of a box set is stored like any other.

leslibraires.fr is asked under the name the other sources are asked under.

Proof: backend scenario test over HTTP with the four sources stubbed, the
worker woken by the test as the add wakes it; the stub of leslibraires.fr
answers a real page cut down to the two lines Libris reads, the ISBN's and
the picture's, in their real markup.

**S2 A page that gives no cover sends the worker on** · backend

```gherkin
Given the edition of S1
	And leslibraires.fr gives no cover for its ISBN
	And Open Library has a picture for it

When the worker runs

Then it stores the picture of Open Library
```

Four cases: the page of another ISBN; a page with no picture; an unknown
ISBN, which the site answers as not found; an error of the site other than
the refusal of S4. When no later source has a picture either, the edition
keeps awaiting and is tried again a day later, as covers S7 and S8 say.

The page is asked within the limits of a picture's fetch: its request gives
up after five seconds or five megabytes, as covers S8 says, and a page given
up is the site's error.

Proof: backend scenario test over the same stubs, one per case.

**S3 Two pages are asked five seconds apart** · backend

```gherkin
Given a page asked of leslibraires.fr

When the worker has another page to ask less than five seconds later

Then it waits until five seconds have passed since the first, then asks
```

Two cases: a second page two seconds after the first waits three seconds; a
second page five seconds or more after the first does not wait. The five
seconds are what the site's robots.txt asks. They count between two pages,
within a run of the worker and from one run to the next; the picture is on
another host and is fetched right after its page. The pace is not a
setting.

No scenario test waits for real: the wait is something a test stands in
for.

Proof: unit test of the pace rule, the clock and the wait in the test's
hands, one per case.

**S4 A page the site refuses is asked again** · backend

```gherkin
Given the edition of S1
	And leslibraires.fr refuses the page of its ISBN, then gives it

When the worker runs

Then it asks leslibraires.fr for the page again
	And stores the picture the page names
```

Two cases: the page refused once, then given; the page refused five times
in a row, after which the worker asks it no more and goes on to Open
Library, as S2 says.

The site refuses a request with the status 503, at random and whoever
asks: about three requests in ten on 2026-12-28, from two addresses at
once. Only that answer is asked again, five times in all at most; any
other answer that gives no cover sends the worker on at once, as S2 says.
The page is asked again by the ISBN, and each time five seconds after the
time before, as S3 says. A picture the other host refuses is not asked
again.

Proof: backend scenario test over the same stubs, one per case, each
counting the pages asked of leslibraires.fr; the five seconds are S3's
proof.

## Out of this spec

- leslibraires.fr as a cover candidate, on the card or with a photo scan.
- Changing a stored cover.
- A guard on the picture's shape.
- A setting that turns the source off.
- Any other field read from leslibraires.fr: summary, kind, series.
- A name of its own under which Libris asks the site, and reading its
  robots.txt again.

## Screen

None: a cover the worker fetched shows as any stored cover, with no source
named.

## Contract

None, and no release. A `CoverCandidate`'s `source` is any name, and the
add takes `leslibraires.fr` as it takes the three others: the worker then
asks that source alone, as covers S4 says. The card never sends it.

## Done

On staging, once deployed: the editions awaiting a cover get one within a
day, each when its last attempt is a day old. On the Pixel, from the
installed app, open *Catalogue* and read their rows: each shows a cover
where it showed the stand-in.

## Tasks

- T299 — S1 — backend
- T300 — S2 — backend
- T301 — S3 — backend
- T302 — S4 — backend
