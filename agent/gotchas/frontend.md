# Libris — Gotchas, frontend

Read whole by a run that changes `frontend/`, after `every-run.md`.

> An item is a trap: what a run cannot learn by reading the file it is
> about to change, and that cost a cycle. One bullet each, the tool or the
> file named, with the date when it was measured. A feature has at most
> one bullet of pointers, its port, use cases, fake and fixtures by name.
> Nothing else goes here: what a component draws, what a composable holds
> and what a spec's helper takes are read in their files, and the story of
> a task goes to `agent/PROGRESS.md`.

## Frontend build and tests
- `npm test` runs past the Bash tool's 120 s default timeout: give the
  call a 600 s timeout.
- Two TypeScript programs: `tsconfig.app.json` (`src/`, `vite/client` types)
  and `tsconfig.node.json` (`vite.config.ts`, `vitest.global-setup.ts`,
  `eslint.config.ts`, `node` types), checked by `vue-tsc --build`. A `node`
  type package or a `/// <reference types="node" />` in the app program puts
  Node's globals into every file under `src/` unnoticed by the boundaries
  rule.
- `typescript` stays on 6.0.x while `typescript-eslint` declares a peer
  range below 6.1 (`>=4.8.4 <6.1.0` on 8.70.0): with 7 the ESLint step of
  the gate cannot run.
- `eslint-plugin-boundaries`: elements are matched in array order, first
  match wins, so `src/ui/components`, `src/ui/views` and `src/fixture` must
  sit above `src/ui` and `src` in `eslint.config.ts`. `settings["import/
  resolver"] = { node: { extensions: [".ts", ".vue"] } }` is what makes the
  rule see extension-less local imports: do not drop it in a cleanup.
  `mode: "file"` is deprecated; a single file gets its permission through a
  `boundaries/files` category.
- The Vitest block lives in `vite.config.ts` with `defineConfig` from
  `vitest/config`. `fetch` works in the `jsdom` environment on Node 24 with
  no polyfill. `vi.stubGlobal("fetch", …)` needs `vi.unstubAllGlobals()` in
  an `afterEach`, or the contract case passes only by running first.
- `vitest.global-setup.ts` starts `contracteer mock` on port 9099 over the
  contract the frontend pins, a `raw.githubusercontent.com` URL of
  `camory/libris-api` (`v1.4.0` since T353); it
  starts in about four seconds and logs `Contracteer mock server started
  on port 9099` last, and the setup resolves on that line and kills the
  process in its teardown. The mock generates values, so an `infra/api`
  spec asserts shape and types, never a value, and cannot catch a swapped
  mapping between two strings.
- `contracteer mock` answers a request whose `Accept` does not list
  `application/problem+json` with a plain-text refusal, not with the problem
  the document declares: the client's `response.json()` then throws
  `SyntaxError: Unexpected token 'A', "Accept hea"...`. That header is what
  makes the three problem cases of `FetchIsbnApi.spec.ts` possible.
- An operation with two success responses, `PUT /me/readings/{editionId}`'s
  `200` and `204`, is answered only for the keyed pairs of id and body its
  spec holds: any other valid request gets `418` and the plain text
  `matches no scenario and has no primary response: 200 and 204 both
  qualify` (`v0.20.0`).
- The mock picks its response from the request's path parameter: a value
  the document gives as a named example of that parameter gets that
  example's response, any other value a generated 200. A `POST` or a `PUT`
  with a body is matched on the path parameter and the body together: the
  same id answers its example's status to that example's body alone. The
  ids and bodies that answer each status are the document's named
  examples; each `Fetch…Api.spec.ts` holds the ones it uses.
- No error response holds an example since `v0.8.0`: the mock answers the
  right status and `application/problem+json` with a random `type`,
  `title` and `status`, so an adapter spec asserts the outcome of the
  HTTP status, never the body's `type`.
- A generated list held one or two items in 30 tries, never none
  (measured from T082 to T169 on seven endpoints): a case of an empty
  list cannot be had from the mock.
- A client hands a non-2xx answer to `infra/api/problemOf`, which maps
  the statuses its contract names only when the `Content-Type` is
  `application/problem+json`: a proxy's `text/plain` 404 rejects and is
  never taken for an answer of Libris. A client whose contract names 400
  and 404 alone passes `validationOrNotFound`; one naming another status
  (409, 503) writes its own map.
- A `401` is outside the contract: `FetchMeApi` and `FetchIsbnApi` (since
  T177) take `onUnauthenticated: () => void` second, required, call it on a
  `401` and reject; `bootstrap` builds the one callback, the navigation to
  `/session`, and hands it to both. Every other client hands a `401` to
  `problemOf` or rejects it as any non-`2xx`. A client's `401` case stubs
  `fetch` over `"http://libris.invalid"` and passes a `vi.fn()`; its other
  cases pass `() => {}`.
- A scenario file builds the application through `createLibrisApp` over the
  fakes of `src/fixture`; only `infra/api` specs and the smoke case *the
  application runs over the mock* use `inject("mockBaseUrl")`. A new port
  joins `LibrisPorts`, and `vue-tsc` then reds `bootstrap`, which builds the
  real client, `createLibrisApp.spec.ts` and the `open()` of every scenario
  file, all in the same commit.
- A fixture may import `domain` and `application` only, so a shared
  app-over-fakes builder cannot live in `src/fixture`: each scenario file
  keeps its own `open()`, naming the ports its spec varies.
- The scan beep: ports `Beeper` (`beeperKey`, `WebAudioBeeper`,
  `FakeBeeper`) and `BeepSetting` (`beepSettingKey`,
  `WebStorageBeepSetting`, `FakeBeepSetting`), use case
  `useBeepAtEachRead`, held by `IsbnView`.
- jsdom has no `AudioContext`: `WebAudioBeeper` builds its context on its
  first `ready()` or `beep()`, one built earlier reds the smoke case on
  `ReferenceError`; its spec runs over the stand-in `browserAudio()`.
- A cold load on `/isbn` builds a `suspended` context before any tap:
  `beep()` resumes it first.
- `useBeepAtEachRead` reads no clock, `tap(at)` takes `$event.timeStamp`;
  jsdom stamps it with `Date.now()`, so S2 fakes `Date`, `performance`,
  `setTimeout` and `clearTimeout` for its taps only.
- `ScanBeepScenarios` runs over the real `WebStorageBeepSetting` on
  `localStorage`, which it clears after each test.
- The photo scan's photos: port `PhoneCamera` (`phoneCameraKey`,
  `FileInputPhoneCamera` in `infra/camera`, `FakePhoneCamera`), domain
  `domain/Photo.ts` (`Photo`, `hasRoomForAPhoto`), use case
  `useTakePhotos` (`take`, `remove`, `empty`), held by `IsbnView`; drawn by
  `PhotoBlock`. A photo let go is released through the port (`release`
  frees its preview): `remove`, `empty`, and `IsbnView`'s
  `startPhotosAfresh` and unmount. `phoneCamera` is optional in `LibrisPorts`, provided only
  when given. The scan: port `PhotoScanApi` (`photoScanApiKey`, optional
  and provided only when given too, `FetchPhotoScanApi`, its `FormData`
  of parts `photos` keyed in the mock by each part's text, `FakePhotoScanApi`),
  domain `domain/ScannedEdition.ts` (`saysNothing`), use case
  `useScanPhotos` (since T281), which resolves `null` on a failure and
  holds it in its state (`ScanFailure`, since T287).
- `FetchPhotoScanApi` gives up after 25 s through an `AbortController` and
  a `setTimeout`: `AbortSignal.timeout` is not driven by
  `vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] })`, and its
  spec's stub rejects with `init.signal.reason` on abort (T287).
- jsdom has no `createImageBitmap` and no canvas context:
  `FileInputPhoneCamera` is handed the document, the decoding,
  `URL.createObjectURL` and `URL.revokeObjectURL` behind functions, and its spec runs over stand-ins
  of the input, the canvas and the page; `createImageBitmap` handed itself
  in `bootstrap` reds the smoke case on `ReferenceError` (T279).
- The removal of a copy: port `CopiesApi` (`copiesApiKey`), use case
  `useRemoveCopy(copiesApi, afterRemoval)`, fake `FakeCopiesApi`; every
  client maps a copy with `copyOf` (`infra/api/copyOf.ts`), checked with
  `copiesWithIdAndReaderBookshelf` of `fixture/EditionShapes.ts`.
- `useFindCatalogueEdition`'s `refresh(id)` asks again with no `loading`
  step, the card staying mounted; `find(id)` shows the skeleton first.
- `Copy.bookshelf` and each item of `BookshelvesApi.readerBookshelves()`
  are one flat `ReaderBookshelf` (`domain/ReaderBookshelf.ts`), a
  `Bookshelf` with a required `role`: a test builds it by spreading a
  fixture with a role, `{ ...salon, role: "OWNER" }`, never a nested
  `{ bookshelf, role }` (T257).
- `FakeCatalogueApi`'s browse answers its pages in order, the last one
  repeating; given a bookshelf, it answers the editions with a copy there,
  in one page with no next, or the promise given to `bookshelfAnswers`, and
  records the id in `askedBookshelves`: a case on the next page of a
  bookshelf writes its own `CatalogueApi` (T340). `romanceDawn` has copies
  on both *Salon* and *Bibliothèque de Léa*, `asterixLeGaulois` on Léa's
  alone: a page of the latter alone leaves *Salon* empty (T342). Its find
  takes one answer or a list, and answers each id, in order, the givens
  that concern it, the last then repeating: a `found` concerns its
  edition's id, a `problem` or an `Error` any id; an id no given concerns
  is not found (since T227). A find is given as a `FindGiven`
  (`fixture/FakeCatalogueApi.ts`), the fake adding the readings; a double
  written by hand over `CatalogueApi` answers a whole `FindEditionAnswer`.
- The search: port `SearchApi` (`searchApiKey`, served by
  `FetchCatalogueApi`, one instance for both ports), `searchQueryOf` in
  `domain/SearchQuery.ts`, use case `useSearchCatalogue`, fake
  `FakeSearchApi` (answers by query, in order), `later<T>()` of
  `fixture/later.ts` to settle an answer by hand; drawn by `SearchField`
  in `CatalogueView`, whose `query` prop `router.ts` reads from `?q=` and
  `bookshelfId` from `?bibliotheque=` (since T341). `search` takes a
  bookshelf's id last, and `FakeSearchApi`, given one, keeps the editions
  with a copy there. A view opened on an address with words and a
  bookshelf of the reader, their only one included, searches twice, the
  whole catalogue then the bookshelf, and so does a navigation while the
  bookshelves have not come: the fake is given two answers under the same
  query. Once they are listed, a navigation searches once (T343). The
  states `nothing`, `near` and `unavailable` say the bookshelf searched by
  its id, `bookshelfId`, absent when a first page did not come (T344).
- The bookshelf selector: `useListBookshelfChoices` answers `unavailable`
  for whatever its two ports throw, a port that is not provided included,
  so `CatalogueView` or `SeriesView` mounted without `meApiKey` or
  `bookshelvesApiKey` fails no test and only lacks its selector.
- The series search: `seriesFoundBy` in `domain/Series.ts`, folding
  through `foldOf` (`domain/foldOf.ts`, shared with `suggestionsFor`), over
  `seriesInOrder`'s list; `SeriesView` binds `SearchField`'s `v-model`
  and listens to no `search`, so the field's pause emits to nobody there;
  it takes the `query` prop `router.ts` reads from `?q=` (since T290) and
  `bookshelfId` from `?bibliotheque=` (since T345). `FakeSeriesApi`
  answers no series for a bookshelf `onBookshelf` was not given. The
  states `listed` and `empty` of `useListCatalogueSeries` say the bookshelf
  answered by its id, `bookshelfId` (T347).
  `SearchField` takes `label` and `placeholder` (since T288).
- A `<button>` inside `SearchField`'s form submits it unless it says
  `type="button"`.
- The browser's own clear button of a `type="search"` input is hidden by
  a CSS rule, which jsdom never draws: its proof is the rule in
  `dist/assets/*.css` after `npm run build`.
- `CatalogueView.spec.ts` and `SeriesView.spec.ts` mount the view alone,
  not under a `RouterView`,
  so the view's own `replace` never changes its `query` prop: a
  navigation is `wrapper.setProps({ query })`, one to a bookshelf
  `setProps({ bookshelfId })`, props changed by one navigation in one
  `setProps` (T343), and the file's `afterEach` puts jsdom's history back
  on `/`.
- A case types with `fireEvent.input` on the searchbox, then asks with
  `fireEvent.submit(box.form!)`: an input alone asks nothing before
  300 ms, and a pause left pending on a still-mounted view asks the port
  in a later case.
- An `@input` handler that emits a `defineModel` text emits the previous
  one when the parent binds `v-model`: the ref reads the parent's prop,
  which changes only when the parent re-renders (Vue 3.5).
- S6 fakes `setTimeout` and `clearTimeout` alone and goes back to real
  timers before it waits, which drops a timer still pending.
- The names offered in the form: `SeriesApi.nameKinds()`, each name with
  its kinds, and `AuthorsApi.names()` (`authorsApiKey`), fakes
  `FakeSeriesApi` (third the names alone, held under every kind, or an
  `Error`; fourth the names with their kinds, which then win) and
  `FakeAuthorsApi`, both held by `IsbnView` and `EditionPageView` through
  `useListNames`, whose `names` is `null` until answered and when Libris
  does not answer, never `[]` then: the form tells "Libris knows none"
  from "unknown".
- While a bookshelf's row asks its removal, its *Dans …* text is gone, so
  "no *Dans Chambre*" holds before the removal answers: count the trashes
  too.
- The add's preview is `EditionPreview<string | null>`, from `editionOf`
  and `EditionForm`'s `send` through `BookshelfApi.add`, `IsbnView` and
  `EditionPreviewCard`; `EditionPreview` with no argument keeps
  `isbn13: string`, since `AuthorsEditScenarios` and `ScanBeepScenarios`
  read it as a string (T284).
- The save of a held edition: port `EditionsApi` (`editionsApiKey`), use
  case `useSaveEdition`, fake `FakeEditionsApi` (its answer or an `Error`,
  `asked`); drawn by `EditionPageView`.
- The edition form: `EditionForm` with `AuthorBox`, `SuggestionList` and
  `NameStatusWord` (`ui/components`); `editionOf`, `refusalsOf` and
  `authorRefusalsOf` in `domain/EditionDraft.ts`, `suggestionsFor` in
  `domain/Suggestion.ts`, `nameStatus` (an author) and `seriesNameStatus`
  (a series, read with the form's kind) in `domain/NameStatus.ts`.
- `EditionForm` fills its fields once, at setup: a new `edition` prop
  changes nothing, a new lookup remounts it through the skeleton.
- An author box is keyed by a counter and reached through a `Map` by that
  key, never by its name or its position, which a box removed from the
  middle shifts. A focus case awaits `flushPromises()` after the tap,
  mounts with `attachTo: document.body` and unmounts at its end.
- The form's *ISBN* is a `<p>`: `IsbnView.spec.ts`'s `field()` relies on
  one `ISBN` textbox on the screen.
- A case whose mutation makes a field a `number` input finds it with
  `getByLabelText`: a role query reds on the `spinbutton` before the
  value is read.
- `EditionForm.spec.ts`' `disabledOf` counts 19 controls over `onePiece1`:
  a control added to the form moves the count.
- On a detached tree a `fireEvent.click` on a radio checks nothing and fires
  no `change`, so `v-model` keeps the kind: a component spec chooses a kind
  with `fireEvent.change(radio, { target: { checked: true } })`. The
  scenarios mount on an attached host, where the click works.
- A port that gains a method reds `vue-tsc` on every object literal typed
  as that port, specs included: `CatalogueView.spec.ts` builds a
  `CatalogueApi` by hand, so `find` reached it when the port gained it
  (T113). `npx vue-tsc --build` from `frontend/` lists them in seconds,
  before the gate.
- The readings: port `ReadingsApi` (`readingsApiKey`), domain
  `domain/Reading.ts`, use cases `useSetReading` and
  `useListCurrentReadings`, fake `FakeReadingsApi` (Givens `readerHasSet`,
  `anotherReaderHasSet`), shapes `fixture/ReadingShapes.ts`; drawn by
  `CardReading` on `EditionPageView` and `IsbnView`, and by `HomeView`.
- In `IsbnView` a holder read through `.value` after an await may be
  another lookup's: `search` replaces them all, `dropRemovedCopy` the
  add's alone. Take the holders into locals before the await
  (`cardHolders()`, since T253), as `send` does before the add.
- `IsbnView` has one card, and `send` makes it the card just added on
  `added`: the edition sent, the cover sent alone, one more copy, the
  answer's wishes, and `addedEditionId`, set until a copy is removed
  (`dropRemovedCopy`) or the next lookup. No `startOver` runs then, so
  what an add takes away is cleared by `send` (`heldFromPhotos`, T285's
  rework). `editionId` stays the lookup's meanwhile: `held` hides the name
  of the cover's source, which the card just added keeps (T329).
  `storedEditionId` is the id a wish or an add answered, set until the
  next `startOver`, a copy removed or a wish taken back leaving it: while
  it is set the card has no pencil, and the add, the wish and the
  take-back go by it. `held` and `editionId` do not say so: a lookup sets
  them too, and its card sends the edition whole (T348).
- `shallowRef(ref(x))` answers the inner ref itself, not a ref holding it:
  a per-lookup ref held in a `shallowRef` sits in an object,
  `shallowRef({ edition: ref(null) })` (`IsbnView`'s `editionHolder`, T253).
- Chips, stars, *Ajouter un tag* and the tags' crosses are on every found
  page: a case counting the page's buttons reads
  `buttonsBesideTheReading(screen)`.
- `FakeIsbnApi` takes one answer, given at every lookup, or a list answered
  in order, whose last answer then repeats. Since T254 an add looks nothing
  up: the card just added is the add's answer alone, so a second lookup
  answer in a Given of an add (Reading S8, Tags S12) is never asked.
- A fake built with `Promise.reject(...)` in a Given is an unhandled
  rejection by the time the When awaits it: the test passes, and Vitest
  reports an *Unhandled Rejection* that fails the run (measured 2026-09-25).
  `FakeBookshelfApi` takes the `Error` itself and rejects when `add()` is
  called, `FakeIsbnApi` on `lookUp()` since T177; do the same for any fake
  that has to fail.
- Over the fakes nothing calls `fetch`, so `vi.spyOn(globalThis, "fetch")`
  is always uncalled and proves nothing. *S3 Not an ISBN* proves the
  sources are not asked through the screen: its fake knows One Piece 1 and
  answers any ISBN, and the card must not show "Romance dawn".
- `toEqual` does not read a `Blob`'s content. In jsdom it holds any two
  `Blob`s equal, whatever their content, length or type. Without a DOM
  (`withoutDom`, where `useScanPhotos.spec.ts` runs) it tells them apart
  by length and by type only: `"cover"` and `"titre"` of one type are
  equal. A case about which photo was sent compares each with `toBe`, or
  reads `await blob.text()` (measured 2026-12-27).
- `expect.toSatisfy(predicate, message)` is an asymmetric matcher in
  Vitest 5: it is how one `toEqual` over a whole object asserts a nullable
  field (`value === null || typeof value === "string"`) against the values
  the mock generates.
- The specs of `src/domain`, `src/application`, `src/infra/api` and
  `src/infra/audio` run without a DOM (`withoutDom` in `vite.config.ts`,
  2026-12-21): `document`, `window`, `localStorage` and `Element` do not
  exist there. Every other spec runs in jsdom. A spec that needs the DOM
  in one of those directories fails with `… is not defined`.
- The spec files of a group share their workers (`pool: "threads"`,
  `isolate: false` in `vite.config.ts`, 2026-12-21): one jsdom, one
  `document`, one `navigator` and one module registry serve many files.
  What a spec leaves on them reaches the specs after it: a listener on
  `document` or `window`, a property defined on `navigator`, a pending
  real timer, state at a module's top level. A leak shows as an unhandled
  error or a failure in another file, often only in the whole run.
- `npm run format` passes `--ignore-path ../.gitignore`, or Prettier
  rewrites `dist/`; `prettier --check` cannot parse
  `nginx.conf`. `npx prettier --write src` also rewrites fourteen files the
  tree holds unformatted (2026-12-31): `src/domain/Copy.ts`,
  `src/fixture/FakeWishesApi.ts`, `src/ui/views/isbn/IsbnView.vue`,
  `EditionForm.spec.ts` and `EditionPreviewCard.spec.ts` of
  `src/ui/components`, and the *Bookshelf*, *CardAnswers*, *Covers*,
  *EditionForm*, *PhotoScan*, *Reading*, *RemoveCopy*, *Tags* and
  *WishList* specs of `src/scenario`. Format the files the task touches by
  name, and in those fourteen compare `npx prettier <file> | diff <file> -`
  instead of writing it; a `prettier --check` before a commit fails there.
- `registerType: "prompt"` and `injectRegister: false` on the PWA plugin: no
  `registerSW.js` is emitted, the app registers `/sw.js` itself through
  `ServiceWorkerAppUpdate`, and Workbox writes the `SKIP_WAITING` message
  listener into `dist/sw.js` exactly because `skipWaiting` stays false. A new
  worker waits for the reader's order instead of taking over on the next load.
- A worker can already be `installing` when `register()`'s promise resolves:
  its `updatefound` fired before anything could listen. An adapter that only
  listens for `updatefound` misses that version and the scenario *S2 The
  reader updates* fails, because its harness finds the new version on the tick
  that mounts the app. Watch `registration.installing` when the promise
  resolves as well as on `updatefound`.
- jsdom 30 seals `window.location`: neither `reload` nor `location` itself
  can be redefined or spied, so a reload or a redirect is proven by handing
  the adapter a function from `bootstrap` and passing a fake in its spec;
  `navigator.serviceWorker` is absent and is stubbed with
  `Object.defineProperty`, like `navigator.mediaDevices`. The Update
  scenarios build the real adapter over a no-op reload; a real
  `location.reload()`, what `bootstrap` hands it, logs `Not implemented:
  navigation to another Document` on the console and nothing else.
- vue-router's first navigation is asynchronous: `app.use(router)` starts it
  and nothing of the route is rendered on the tick `mount()` returns, nor
  after a microtask flush. `FastEntryScenarios`' `open()` queries the host
  synchronously, so `createLibrisApp` sets `router.currentRoute` from
  `router.options.history.location` right after `app.use(router)`; the eager
  navigation still runs, so the history listeners and `isReady()` are wired
  as usual. Drop that line and every scenario that does not query through
  `findBy*` fails on an empty host holding the tab bar alone.
- A `click` dispatched on an element of a detached tree bubbles up to the
  tree's own root and never reaches `document`: a listener on `document`
  sees a click on `document.body`, but not one on the component's own
  elements. A case about where such a click lands inside the component
  mounts with `attachTo: document.body` and unmounts at its end
  (`AuthorBox`'s *closes its list on a tap on its name*, *keeps its list
  open on a role's tap*).
- A browser runs a microtask checkpoint after each listener of a click the
  reader makes, so Vue re-renders between a row's `@click` and a listener
  higher up: an element the render drops (a `v-if` icon, the `svg` that
  was `event.target`) is detached when `document` hears the click, and
  `contains(event.target)` answers false. `fireEvent` dispatches
  synchronously, with no render in between, and hides it. A `document`
  listener reads `event.composedPath()`, fixed at dispatch; a case
  re-renders mid-dispatch from a `document.body` listener calling
  `wrapper.vm.$.update()` (`AuthorBox`'s *keeps its list open on a tap on
  a chosen role's check*, T147's rework). After the dispatch,
  `composedPath()` answers `[]`, so deferring the listener does not model
  the browser.
- `pointer-events-none` and `aria-disabled` stop no `click` that `fireEvent`
  dispatches, nor the one Enter dispatches on a focused link: a plain
  `RouterLink` then navigates. A link that must accept nothing drops the
  click itself (`CardTags`' tags, T220's rework). A component spec reads a
  navigation as `router.currentRoute.value.fullPath` after `fireEvent.click`
  on the link and `await flushPromises()`.
- `aria-labelledby` does not resolve on a detached tree: a `getByRole(…, {
  name })` over it throws `root.getElementById is not a function`, and every
  component spec and scenario mounts detached. A list is named with
  `aria-label` holding the catalogue word its visible label shows
  (`HomeView`'s *Mes bibliothèques*).
- `getByRole("textbox")` finds `<input type="text">` only: `type="number"` is
  a `spinbutton` and `type="search"` a `searchbox`. A numeric keyboard comes
  from `inputmode="numeric"`. An accessible name from `<label for>` resolves
  on a detached element tree, so a test needs no `document.body`.
- Vue's template compiler condenses whitespace: a whitespace-only text node
  between two elements that holds a newline is dropped, so `textContent` and
  `wrapper.text()` glue siblings with nothing between them
  (`CollectionShonen manga`, `tome 1Romance dawn`). Assert the order of the
  parts by their positions in the normalised text, or query with
  `@testing-library/dom`, whose default matcher reads an element's own text
  nodes only. Between block parts that must read apart, `EditionRow` (the
  row of the catalogue and of the wishes, before its slot too), `WishRow`
  (before each of its bookshelves, since T323), `SeriesRow` (its name and
  its count, since T346) and `EditionPreviewCard` (its overline `<p>` and
  its heading, since T114) write
  an interpolated `{{ " " }}` on its own line; it survives the compiler and,
  in a flex container, renders nothing. Dropping the card's reds four cases
  of `KindScenarios` and `FastEntryScenarios`, whose `/One piece\D{0,12}1\b/`
  reads *tome 1Romance* otherwise. A literal space between two `<span>`s
  does not last: Prettier moves each span to its own line and Vue then
  drops the space. In a flex `<i18n-t>`, the space an entry writes between
  two slots is a text node: the element's text and accessible name keep
  it, and it draws nothing on screen (2026-12-14).
- Testing Library's default normaliser trims and collapses `\s+`, the
  non-breaking space included, so a query typed with a plain space (the
  scenarios' *…de Bibliothèque de Léa ?*) finds a text holding U+00A0 and
  proves nothing about it: a case asserting the non-breaking space passes
  `{ normalizer: (text) => text }` (`EditionPreviewCard.spec.ts`, the
  question).
  The other way round, `getByRole`'s `name` given as a string is compared
  to the accessible name exactly, never normalised: a list whose
  `aria-label` holds U+00A0 is not found by a name typed with a plain
  space, and the case writes the escape (`CatalogueView.spec.ts`, *Les
  plus proches :*, T172).
  A string matcher holding U+00A0 under the default normaliser never
  matches anything: the normaliser turns the element's U+00A0 into a
  space and compares exactly, the matcher left as is, so
  `findByText("Tag\u00a0: manga")` always fails and its `queryByText`
  is always `null` (`matches.js` of `@testing-library/dom` 10.4.1, T227).
- The colour roles and the type steps of `docs/DESIGN.md` are Tailwind theme
  tokens in `src/ui/style.css`: custom properties on `:root`, overridden in a
  `prefers-color-scheme: dark` block, exposed through `@theme inline` as
  `--color-*` and `--text-*`. A template names `bg-surface` or `text-body`;
  a colour shade or a type size written in a class is a step that is missing
  from the file. The box of a control, `h-[50px]` or `border-[1.5px]`, is
  not a token and is written as is. Tailwind 4's spacing scale is dynamic, so
  an odd-but-regular length is a fraction of it rather than an arbitrary
  value: `py-1.25` is 5, `size-5.5` is 22 and `h-37.25` is a cover's 149.
- Vitest reads its configuration from the working directory: run it from
  `frontend/`, never from the repository root. From the root it still finds
  the spec files but runs them under the default `node` environment, and
  every DOM global is missing (`ReferenceError: HTMLMediaElement is not
  defined`, `document is not defined`) on tests that are green one directory
  down.
- jsdom has no camera and no media element behind `<video>`:
  `navigator.mediaDevices` is undefined, so an adapter that reaches it must
  do so inside a `try`; a test installs it with `Object.defineProperty(…, {
  configurable: true })` and removes it with `Reflect.deleteProperty` in an
  `afterEach`, since `vi.stubGlobal` does not reach a property of
  `navigator`. `HTMLMediaElement.prototype.play` is jsdom's
  `notImplementedMethod` and prints an error unless it is replaced
  (`vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue()`).
  `srcObject` is implemented nowhere in jsdom, so assigning a plain object
  with `getTracks()` to it is an ordinary property assignment: no IDL
  conversion, no throw.
- `HTMLMediaElement.play()` rejects with a `DOMException` named
  `NotAllowedError` too, when the browser's autoplay policy blocks it, the
  same name as `getUserMedia`'s refusal: `CameraBarcodeScanner` reads a
  refusal from `getUserMedia`'s rejection alone, in a `try` of its own
  (T249's rework).
- The card: `EditionPreviewCard`, sharing `CoverChoice` and
  `BookshelvesHolding` with `EditionForm`, and `AuthorLines`, its own
  (`ui/components`, the three with no spec of their own); its slots are
  `corner`, the form's too, and `reading`; drawn by `IsbnView` and
  `EditionPageView`.
- A bookshelf's row reads its name and its count as two elements:
  `getByText("Dans Bibliothèque de Léa")` and `getByText("2 exemplaires")`,
  never one sentence. A copy counted twice still draws one row: a case
  "one row" asserts that the count is absent.
- The card's heading is named after the title alone, the overline outside
  it.
- `CoverChoice` keeps one `img` per candidate, the shown one alone
  accessible: `getAllByRole("img", { hidden: true })` reaches them all, in
  the answer's order.
- `EditionPreviewCard.spec.ts`' `card()`, `show()` and `screen()` default
  to no candidate and `held` false: a case counting the rows' `BookOpen`s
  passes a candidate, or the stand-in adds one.
- jsdom clears its computed-style cache only when the tree is attached to
  the document, and every component spec and scenario mounts detached: an
  element whose `hidden` attribute or `v-show` style changes keeps the
  `display` read first, so Testing Library keeps it hidden or visible: a
  guard's mutation that hides a kept-mounted form under `v-show` reds every
  case on the form never shown, and hides it with `aria-hidden` instead
  (T161).
  Toggle what a query must see with `aria-hidden`, which is read as an
  attribute, and hide it on screen with a class, which draws nothing in the
  specs (`CoverChoice`'s images).
- A component's `emit` called during `setup`, as a `watch` with
  `immediate: true` does, reaches the parent's `@event` listener and
  Vue Test Utils' `wrapper.emitted()`: `CoverChoice` gives out its first
  `coverSource` that way, with no `onMounted`, and `EditionPreviewCard`
  and `EditionForm` pass it on.
- jsdom loads no image: an `<img>` with a `src` fires neither `load` nor
  `error`, whatever the URL, so a test of what a broken cover shows dispatches
  `new Event("error")` on the element itself and awaits `nextTick()`. Vue Test
  Utils' `findComponent(SomeIcon)` is how a rendered icon is asserted: an
  `aria-hidden` SVG carries no text and no role, so no `getBy*` query reaches
  it. Every `EditionPreviewCard` and `EditionForm` draws `BookOpen` on its
  bookshelf rows or its absence row (`BookshelvesHolding`), so the cover's
  stand-in is proven by counting, `findAllComponents(BookOpen)`, never by
  `exists()`.
- A scenario's type directive, `// @ts-expect-error <spec>` and the
  `expectTypeOf<…>()` line under it, is the only user of the type alias
  it names (`Found` and `Added`, gone from `CardAnswersScenarios.spec.ts`
  with T253 and T254): deleting the two lines leaves the alias, and its
  import, to `@typescript-eslint/no-unused-vars`, which reds the gate.
- A spec importing a component that does not exist yet fails the whole file
  at load (`Failed to resolve import`, `Tests no tests`), not the one case:
  write the component first, drawing nothing the case asserts, and the red is
  the case's own assertion (`expected [] to have a length of 1`).
- `vue-i18n`'s `t` answers an unknown key with the key itself, so a catalogue
  entry a component builds and never wrote renders on the screen as
  `role.BOOK.WRITER` or `isbn.card.series.BOOK`. Nothing throws and no type
  catches it — `t` takes a template string — so the only proof of a key that
  exists is a case asserting the French word it holds.
- Two rows of a `v-for` with one `:key` draw right at first and leave a
  ghost row when the list narrows; Vue only warns (`Duplicate keys found
  during update`) and no gate reds. A list is keyed by an id, never by a
  name, which two series may share (`SeriesView`, T353).
- A catalogue entry of two forms, `"{bookshelf} | {bookshelf} · {count}
  exemplaires"` (`catalogue.copies`), is picked by `<i18n-t :plural="n">`
  or `t(key, { … }, n)`: vue-i18n's default rule answers the first form for
  1 and the second for any other count, 0 included. An entry of three forms, `"{first} | {first}, {last} |
  {first} à {last}"` (`seriesPage.run`), follows vue-i18n 11's other rule:
  the first form for 0, the second for 1, the third for any other count, so
  `t("seriesPage.run", { first, last }, last - first)` reads a run as one
  tome, two or its ends. In `<i18n-t>` the placeholders are filled by
  named slots (`AuthorLines`, `MemberRow`); a slot is the only part of the
  sentence a class can style, so a class on a number would cover the number
  alone, not the words around it: words styled apart are entries of their
  own (`isbn.card.bookshelf` and `isbn.card.count`). Where no part is
  styled, `t(key, { … }, count)` picks the form as a plain string
  (`CatalogueRow`'s bookshelves), which several can then join.
- A type step worn at another weight is the step's class plus a weight
  class, `text-body font-semibold`: Tailwind 4 emits `.text-body` with
  `font-weight: var(--tw-font-weight, 400)` and `font-semibold` sets that
  variable, so the weight wins whatever the order of the two classes, with
  no new token in `style.css`.
- `grep -rn <text> frontend` walks `frontend/node_modules`, so a search for a
  version or a package name answers pages of changelogs. `git grep -n <text>
  -- frontend` searches the tracked tree alone, which is what a criterion
  about this repository means.
- A word `EditionPreviewCard` displays is asserted in several files: the
  card's own spec, `IsbnView.spec.ts` and `FastEntryScenarios.spec.ts`
  (`showsTheOnePieceCard`); a word of `CoverChoice` or
  `BookshelvesHolding` in `EditionForm.spec.ts` too. Taking a word off the
  card reds them all: grep the word over `src/` before calling the change
  done.
- The form's fields hold their text as values: a `getByText` for the
  title finds it on the card and no longer once the pencil is pressed.
- A component `KeepAlive` deactivates as its key changes still runs a
  render already queued, with the slots its parent last gave it: a slot
  whose `v-if` sits on its `<template #name>` then reads values that are
  gone (`IsbnView`'s card just added, its only copy removed, T254). The
  condition goes inside the slot, read when the slot renders.
- `IsbnView` draws its answer inside `<KeepAlive :max="1">` as two
  branches: the form, then one `EditionPreviewCard` for the card and the
  card just added, keyed by `addedEditionId`, or `card` without one. The
  camera
  deactivates the one shown, which comes back as left, and any switch
  between answers builds the new one afresh; without the card's `:key`
  the card just added reuses the card's `CoverChoice`, which keeps the
  index it had in the longer list of covers, and Covers S3 reds
  (T232). The form is keyed by `scans`, a counter each `scanned` or
  `held` answer of the photos bumps and nothing else, and the card by
  `` `${addedEditionId ?? 'card'}${scans}` ``, so a scan's
  answer builds its form or its
  card afresh while the camera and the block bring it back as left (T283,
  T285). A `:max` above 1, or an `include`/`exclude` keeping the card out
  of the cache, reds S13; one keeping the form out reds S14.
- The backend denies every non-GET without `X-Requested-With`, and the
  contract does not state the header, so `contracteer mock` answers the same
  without it: a frontend client that sends a `POST`, `PUT` or `DELETE` sets
  `"X-Requested-With": "XMLHttpRequest"` itself, proven by a case over a
  stubbed `fetch` that reads the request's `init`, as
  `FetchBookshelfApi.spec.ts` *says the add comes from the application*.
- A case that stubs `fetch` and still builds its client on
  `inject("mockBaseUrl")` passes whether or not the stub installed, the mock
  answering the same example: give such a client a base URL that resolves
  nowhere, so the stub is the only thing that can answer.
- `/` is a prefix of every path, so `router-link-active` sits on a link to `/`
  on every screen. What follows the screen shown is the *exactly* active link:
  `RouterLink` writes `aria-current="page"` and `router-link-exact-active` on
  it alone, and only when the router resolves the link's `to` to a route:
  a link to a path no route declares is never current, whatever the
  location, so an active-tab case needs the route first. A test reads it
  with `getByRole("link", { current: "page" })`, a template styles it with
  `exact-active-class`. The tab bar is the exception: each tab is a
  `RouterLink` `custom` slot writing `aria-current` and `text-accent` from
  `isActive`, and three of them lead to a component-less parent: `/` of
  `""` (`HomeView`) and `bookshelves/:id`, `/catalogue` of `""`
  (`CatalogueView`), `series` (`SeriesView`), `series/:id` and
  `editions/:id`, `/wishes` of `""` (`WishesView`) and `editions/:id`
  (since T321). Every screen nested under its parent marks its tab and no
  other. A screen below the home page, the catalogue or the wishes goes
  under that parent's `children`, or its tab stops being current there: a
  flat route beside it marks none.
- A plain `RouterLink`, no `custom`, to a component-less parent's `""` child
  is active but not exactly active on a sibling child: at
  `/catalogue/series` the link to `/catalogue` carries `router-link-active`
  and no `aria-current`. A switch between sibling views styles its current
  half with `exact-active-class`, never `active-class` nor a `custom` slot
  over `isActive`, which mark *Ouvrages* on the series too
  (`CatalogueSwitch`). A query, in the link or in the address, changes
  nothing to the half marked.
- Two Tailwind utilities for the same property on the same element are settled
  by the order Tailwind emits them, not by the order in the attribute. Where a
  state must win — the active tab's colour and weight over the bar's — put the
  common value on the ancestor, to be inherited, and the state's value on the
  element: its own declaration beats an inherited one whatever the order.
- `App.vue` is the full-height shell: a `fixed inset-0` flex column, a
  `min-h-0 flex-1 overflow-y-auto` wrapper around `RouterView`, then the
  tab bar. It is fixed at the four edges of the window, not measured in
  `dvh`: Chrome on Android resolves a viewport unit stale right after
  `location.reload()` in the installed app, until the next resize, and laid
  the tab bar out below the window after the update's reload (seen on the
  Pixel 2026-09-19). A view that fills the screen writes `min-h-full` on its
  `<main>`, never `h-full`, or content longer than the viewport is clipped
  instead of scrolling.
- vue-router decodes a route parameter (`/bookshelves/a%2Fb` gives `id`
  `"a/b"`), so a client that puts an id read from the address into a path
  writes `encodeURIComponent(id)`, or `/`, `?` and `#` reach a path the
  contract does not declare, where the mock answers an empty `404` and
  `problemOf` rejects. No encoding sends `.` or `..` as a segment: `fetch`
  normalises them, `%2E` and `%2e%2e` included; the browser does the same
  to the address before the router reads it, so neither reaches a view.
- Mounting a component that holds a `RouterLink` needs the route settled first:
  `await router.push(path)` and `await router.isReady()` before `mount`, then
  `window.history.replaceState(null, "", "/")` in an `afterEach`, since
  `createWebHistory` writes to jsdom's real history and a leftover path makes a
  later spec mount the wrong screen.
- A navigation in jsdom (T136): `router.back()` moves `window.location`
  a task after the call, not by `flushPromises`, so a case waits with
  `waitFor` from `@testing-library/dom`; `router.replace` and `push` move
  it by their awaited promise. A fresh `createLibrisRouter()`'s first
  `push` replaces its start entry (`state.back` `null`), so a case
  "opened from another screen" pushes that screen, then the page.
  `window.history.length` read before and after is the proof that no
  entry was added (it grows by one on a `push`). `EditionPageView.spec.ts`'
  `mountEditionPageView` takes the router in its options object,
  `routerOn(...paths)` builds one already there. Vitest hides the `console.log` of a passing
  case: a `throw` shows a value while debugging.
- With `vi.useFakeTimers()` on, a helper that waits on a real timer never
  resolves: the `settled()` of `ServiceWorkerAppUpdate.spec.ts` leaves the
  case to fail on Vitest's five-second timeout.
  `await vi.advanceTimersByTimeAsync(0)` is what flushes a pending
  registration promise — it drains the microtask queue as well as the
  zero-delay timers — and `await vi.advanceTimersByTimeAsync(betweenChecks)`
  runs a timer whose callback chains another promise. `vi.useRealTimers()`
  belongs in the file's `afterEach`, or the next case starts on frozen time.
- `document.visibilityState` is stubbed like `navigator.serviceWorker`:
  `Object.defineProperty(document, "visibilityState", { configurable: true,
  get: () => "hidden" })` shadows jsdom's accessor, a handler reading it
  during a dispatched `visibilitychange` sees the stubbed value, and
  `Reflect.deleteProperty(document, "visibilityState")` in the `afterEach`
  puts jsdom's back.
- A `vi.fn()` attaches its own handler to the promise it returns, so a
  rejection a spy hands back is never an unhandled one: a case whose stub
  rejects stays green whether or not the code catches. Prove the catch by
  mutation — the run reports `Unhandled Errors` and exits non-zero when the
  rejection really escapes.
- A template unwraps a top-level ref only: a composable held in a
  `shallowRef`, so that the view can build a fresh one (`IsbnView.vue`'s
  `addCopyToBookshelf`, rebuilt on each lookup), exposes its `state` to the
  template as a ref still, and the view reads it through a `computed`
  (`addState`). Its function is called from the script through `.value`
  (`addCopy` takes `addCopyToBookshelf.value` into `addition` before the
  await and calls `addition.add(sentEdition, sentCoverSource)`),
  the template's `@press="send(edition)"` narrowed by `vue-tsc` to a
  defined `edition` by the dock's own `v-else-if="answerShown === 'card' &&
  edition"`, after the wish's question.
- `@typescript-eslint/no-unused-vars` has no `argsIgnorePattern`: an
  `_`-prefixed parameter is still an error, so a cycle whose signature is
  fixed before its body uses the argument leaves `eslint .`, and the gate,
  red until the cycle that reads it. Nor has it `ignoreRestSiblings`, so
  `const { isbn13, ...details } = edition` is an error too, and TypeScript
  refuses `delete` on a required property: `useSaveEdition`'s `detailsOf`
  spreads the edition and drops the field with
  `Reflect.deleteProperty(details, "isbn13")`.
- `BarcodeDetector` is not in TypeScript's DOM library. The two interfaces
  the camera adapter needs are written in
  `src/infra/camera/CameraBarcodeScanner.ts` and are not `declare global`:
  an ambient declaration would tell every file the type exists on every
  browser. The global is read through a function on each call, never captured
  in a module constant, so a `vi.stubGlobal("BarcodeDetector", …)` installed
  after the module loads is seen, and `vi.unstubAllGlobals()` is enough to
  forget it.
- A mutation that keeps state at module scope of a composable leaks from one
  case to the next of the same spec file and reddens unrelated cases; run
  the guard's case alone (`npx vitest run <file> -t "<name>"`) to read its
  own red.
- Testing Library's accessible name trims each inline child of a button:
  *à * + *prê* + *ter* is named *àprêter*, though its `textContent` reads
  *à prêter*. A `SuggestionList` row therefore carries its whole value as
  `aria-label` (since T223), so `getByRole("button", { name: "à prêter" })`
  finds it; a spec picks the rows by their text or that name, never by the
  lack of an `aria-label` (`AuthorBox.spec.ts`' `suggestions()`).
- `toLocaleLowerCase` reads a capital sigma by its context: at the end of
  a word in a string it gives `ς`, alone it gives `σ`, so *ΟΔΟΣ* folded
  whole differs from *ΟΔΟΣ* folded letter by letter. Lower-casing alone
  also keeps a written `ς` apart from `σ`. `suggestionsFor` and
  `seriesFoundBy` fold the text and the names alike, one character at a
  time, through `foldOf` (`domain/foldOf.ts`): `toLocaleUpperCase` then
  `toLocaleLowerCase`, which joins `ς` and `σ`, then *ø*, *ł*, *œ* and *æ*
  read as *o*, *l*, *oe* and *ae*; a new rule that ignores case folds
  through it.
- jsdom has no `IntersectionObserver`: every spec that mounts
  `CatalogueView`, directly or through the router on `/catalogue`, stubs it
  with `vi.stubGlobal` or fails on `ReferenceError: IntersectionObserver is
  not defined`. The view builds it in `setup`, so the stub goes in before
  the mount, and the view spec's stub records the targets per observer
  (`unobserve` drops one, `disconnect` all), as does the search scenarios'
  stub, whose `theLastRowComesIntoView()` calls back on the last
  `listitem` drawn alone and throws when no observer watches it. A `watch` with
  `flush: "post"` runs in the same flush as the render, before
  `findByText` resolves, which is what lets a scenario call back on the
  last row right after finding it.
- The screens sort names with `nameOrder(locale)` (`src/domain/nameOrder.ts`,
  `Intl.Collator` at `sensitivity: "base"`), the component passing
  `useI18n().locale.value` (`authorsInOrder`, `bookshelvesHolding`), and
  match two names by a comparison of zero through it (`firstSpelling`,
  `isTitledAsItsSeries` of `domain/Edition.ts`, since T269). Spaces
  count, so *À lire* sorts before *Albums*, and *Øre* equals *Ore*, unlike
  the backend's `BookshelfName` folding. The sandbox's default locale is
  `en-US`: a collator built with no locale is not the screen's.
- A language: `languageWord`, `languageCode` and `languageWords`
  (`domain/Language.ts`, `Intl.DisplayNames`) over the 183 codes of ISO
  639-1 written out, never built from two-letter pairs: the browser has
  words for withdrawn codes (`iw`, `mo`, `in`), names `ak` and `tw` both
  *akan*, and reads a code it has no word for (`qq`) as itself.
- The form's primary button is `DockedButton`, drawn in `EditionForm`'s
  root after the `<form>` and in `IsbnView` after the `KeepAlive`, which
  caches one component and no fragment. Its place is `DockedLine`
  (`ui/components`, one default slot, no prop), which docks anything else.
  Given a `bookshelfName`, an idle button reads that name after the library
  and its plus, its `aria-label` *Ajouter à* and the name; busy, or given
  none, it reads its action's words and has no `aria-label` (T327).
- The dock's hairline comes from a `scroll-state(stuck: bottom)` container
  query: it styles the container's descendants, never the container
  itself, and its proof is the rule in `dist/assets` after `npm run
  build`. jsdom lays nothing out: the dock is checked by hand.
- Icons come from `@lucide/vue` (`1.56.0`), imported by name from the
  package root (`import { Check } from "@lucide/vue"`); it has no sub-path
  exports. An icon given no `aria-label`, `title` or `aria-*` prop renders
  `aria-hidden="true"`, so a test reaches the button that holds it by the
  button's `aria-label`, and the icon itself through `findComponent`. The
  stroke comes from `app.provide(LUCIDE_CONTEXT, { strokeWidth: 1.8 })` in
  `createLibrisApp`: a component spec mounted alone gets no context and
  draws Lucide's default stroke, 2. A `:stroke-width` on the icon beats the
  context (`NewBookshelfRow`'s check, 3). An icon draws at 24 unless given
  `:size` (`:size="22"`), which writes the `svg`'s own `width` and
  `height`, and carries no `shrink-0` of its own: one beside a sentence
  in a flex row says `class="shrink-0"`. A case reads the size drawn as
  `findComponent(X).attributes("width")` and `"height"`, strings
  (`CatalogueView.spec.ts`' cross at 22, T230).
- Shared pieces no component or view rewrites: `IconButton` for every icon
  button, `FailureMessage` for every failure's message, `RowCover` for a
  row's cover (`ui/components`); `class`, `v-if` and listeners on the tag
  fall through to the root. A colour other than `accent` on an
  `IconButton` goes on the icon (`<X class="text-muted" />`), never on the
  tag, where it would sit beside `text-accent`.
- A find's failure: `FindFailure` and `findFailureOf(type)`
  (`application/FindFailure.ts`), drawn by `FindFailureMessage`; a view's
  `v-if` names the two failure statuses so that `vue-tsc` narrows `state`
  (`BookshelfView`).
- `IsbnView`'s `openCamera` sets `scanning` and awaits `nextTick()` before
  `barcodeScanner.read()`, and a scenario mounted through `createLibrisApp`
  finds *Fermer la caméra* in that tick: a `stop()` there stops nothing and
  the read opens afterwards. Only the photo square's close sets `scanning`
  false itself (`togglePhotos`, T278), and `openCamera` reads nothing once
  it is false; `toggleCamera`'s close and `search` call `stop()` alone, so
  a tap of theirs in that tick still lets the read open. View specs hide
  it, their `flushPromises()` letting the read start first. The camera
  opening on arrival waits for `isAvailable()` and opens only while the
  photo block is closed; a view case settles that answer by hand with the
  spec's `ScannerAvailableOnDemand` over `later<boolean>()` (T278's rework).
- `findComponent(SomeIcon)` over a tree that draws none answers an empty
  wrapper whose `.element` throws `Cannot call element on an empty
  VueWrapper`: that is the red of a case asserting an icon before the icon is
  drawn, not a broken spec (`IsbnView`'s *keeps the barcode on the square
  while the camera is open*).
- A home row is a stretched link: `BookshelfRow`'s `RouterLink` wraps the
  name and role, and its `after:absolute after:inset-0` covers the whole
  `relative` row, so a tap anywhere opens the bookshelf.
  A control added to the row (the star) sits outside the link and needs
  `relative` to be above that cover, or the tap opens the bookshelf. A
  message under the row (the default's error) sits after the `relative`
  row, in the component's outer `div`, out of the cover; its `-mt-1.5`
  pulls it back under the cover, so it is `relative` too. jsdom
  neither lays out nor hit-tests, so no spec sees the cover: it is checked
  on the running app. A series list row holds no control, so `SeriesRow`'s
  root is its `RouterLink` itself, and so is `EditionRow`'s, the root of
  `CatalogueRow` and `WishRow` (T322): every spec mounting one, or a view
  that draws one (`CatalogueView`, `SeriesPageView`, `SeriesView`,
  `WishesView`), mounts a router; `within(wrapper.element)` then misses
  the link, since it searches descendants only, and their specs query from
  the root's parent.
- A `defineModel` prop the parent binds one way (`:name`, no
  `@update:name`) keeps a local copy: the child's input keeps the typed
  text when the parent redraws, a kind change in `EditionForm` included,
  while an input bound `:value` alone is reset to the prop on that redraw.
  A case "the typed text survives a redraw" is green on the child's
  `v-model` alone; the parent holding the value shows only through what it
  emits.
- `fireEvent.click` on a `disabled` button still runs its Vue `@click`
  in jsdom, so a case "the tap is handed up" stays green when the button is
  disabled: it asserts the button's `disabled` is `false` too
  (`ReadingStateChips`' *hands up the chosen state tapped*, T200).
- An `aria-label` of `"Rôles "`, trailing space, is named *Rôles* by
  Testing Library, which trims the name, even with a function matcher
  (`name: (name) => name === "Rôles"`): a case about the exact label reads
  `getAttribute("aria-label")`.
- A string `ref` (or `useTemplateRef`) on an element inside a `v-for`
  collects an array, even when a `v-if` draws the element once: the
  `EditionForm`'s fields loop holds *Auteurs*, so `focus()` on such a ref
  throws `is not a function` inside the event handler, which Vue logs as
  *Unhandled error during execution of component event handler*. Reach the
  element through a function `:ref` instead. A plain `let` it writes to is
  declared `let x = null as T | null`: written `let x: T | null = null`,
  `vue-tsc` narrows it to `null` in the template and refuses the write.
- A spec's subclass of a fixture fake (`LibrisNotAnswering`,
  `LibrisAnsweringInTurn`) cannot declare a private member of the same name
  as one of the base's: `FakeBookshelvesApi` holds a private `answers`, and
  a constructor parameter `private readonly answers` fails `vue-tsc` with
  `TS2415 … Types have separate declarations of a private property`.
- A spec helper whose parameter is typed `ReturnType<typeof within>`
  gets untyped elements back from its queries, so a `.map((button) => …)`
  over them fails `vue-tsc` with TS7006 while Vitest stays green: annotate
  `(button: HTMLElement)` or pass the wrapper (T199). A query's options
  lose their types too: `{ normalizer: (text) => text }` is TS7006 there,
  `(text: string) => text` passes (T294). Typed
  `BoundFunctions<typeof queries>`, the parameter keeps both typed: the
  bare `(text) => text` passes (T295).
- jsdom 30 has no `scrollIntoView`: `vitest.setup.ts` (the `setupFiles`
  of `vite.config.ts`, in the `include` of `tsconfig.app.json`) defines
  `Element.prototype.scrollIntoView` as a no-op before every spec file, so
  a component calls it plainly (`box.value?.scrollIntoView({ … })`). A case
  asserting the call spies with `vi.spyOn(Element.prototype,
  "scrollIntoView")` and reads `mock.contexts` for the element; its file's
  `afterEach` calls `vi.restoreAllMocks()`. `AuthorsEditScenarios`,
  `EditionFormScenarios` and `HeldEditionEditScenarios` still define and
  delete their own on the same prototype, harmless: each spec file runs the
  setup in a jsdom of its own.
- jsdom moves the focus only to an element in the document: on the detached
  tree every spec mounts, `focus()` leaves `document.activeElement` on the
  body. A case about the focus mounts with `attachTo: document.body` and
  calls `wrapper.unmount()` at its end (`NewBookshelfRow`'s *takes the focus
  when it opens*). A focus case that fails before its `unmount()` leaves
  its tree attached, and later focus cases of the file red on it while
  they pass alone: read the first red of the file.
- Tailwind 4 emits the `aria-*` variants after `focus` and
  `focus-within` (read in `dist/assets` after `npm run build`), so
  `aria-invalid:border-danger` beats `focus:border-accent` on a refused
  field, while a plain colour class (`border-danger`) loses to `focus:`:
  `IsbnView`'s ISBN field adds `focus:border-accent` only while not
  refused. Every field takes `outline-none` and `focus:border-accent`, an
  `AuthorBox` `focus-within:border-accent` while not refused.
- A block that may draw nothing sits with the block after it in a
  `flex flex-col gap-5` parent (`SeriesPageView`'s card and list): a
  component whose root is `v-if`'d away renders a comment, which takes no
  gap, where an `mt-5` on the next block would stay. The sandbox has no
  browser (no Chromium, no Playwright), so a run cannot look at the running
  app: a layout check goes to the PR as left to Tophe.
- A block drawn across the content's 20 of side padding, the series page's
  band, keeps the padding on `<main>` and gives itself `-mx-5` and
  `w-[calc(100%+2.5rem)]`; an `img` also needs `max-w-none`, since
  Tailwind's preflight caps it at `max-width: 100%`. The preflight already
  makes an `img` `display: block` (`node_modules/tailwindcss/preflight.css`),
  so `block` on it repeats it. The image's name is `series.cover`, which
  `SeriesRow` reads too.
- jsdom lays nothing out and answers 0 to `scrollHeight` and
  `clientHeight`, so `EditionPreviewCard`'s summary never overflows and
  never offers *Lire la suite* in a spec unless the case stubs both on
  `HTMLElement.prototype` with `Object.defineProperty(…, { configurable:
  true, get: () => n })` before it mounts, and the file's `afterEach`
  removes them with `Reflect.deleteProperty`, which gives jsdom's back (they
  live on `Element.prototype`), as `EditionPreviewCard.spec.ts` does. The
  card measures in `onMounted`, so the button is drawn on the next render:
  the case awaits `nextTick()` after the mount before it looks.
- The tags: port `TagsApi` (`tagsApiKey`), whose `set(editionId, names)`
  sends the reader's whole list, domain `domain/Tag.ts` (`tagsInOrder`,
  `namesToSuggest`, `hasRoomForATag`, `namesOfMine`, the one pick of the
  reader's own tags, `tagNameOf`, which `CatalogueView` reads its `tag`
  prop through), use case `useSetTags` (`put` and `remove`, both through
  `set` with `namesOfMine`; `failed` from a failure until the next
  send or `show`), fake `FakeTagsApi` (Givens
  `readerHasPut`, `anotherReaderHasPut`, `seesTheNames`; answers the
  other readers' names first, then the reader's alone, never sorted), given
  fourth to `FakeCatalogueApi`, steps `typeInTheTagField` and
  `putTheTag` (`fixture/typeInTheTagField.ts`, `fixture/putTheTag.ts`),
  which the view specs tap through, shapes `fixture/TagShapes.ts`; drawn
  by `CardTags`, which sorts them with `tagsInOrder`, on
  `EditionPageView` and on `IsbnView`'s two cards
  (since T226, a `useSetTags` rebuilt per lookup beside `setReading`);
  each view lists the names through `useListNames` on `CardTags`' `open`,
  at each opening of the field, and passes them as `names`. `CardTags`'
  tags are `RouterLink`s, so a spec mounting a view that draws it
  installs `createLibrisRouter()` (`IsbnView.spec.ts`' `mountView`, since
  T226): without it Vue warns `Failed to resolve component: RouterLink`
  and the render throws `Cannot destructure property 'href'`.
- `CardTags`' check puts through its own `@click` (`type="button"`), the
  form's `submit` serving the keyboard's key: `TagsScenarios`' host is
  detached, where jsdom submits no form from a button's click.
- The home page's latest ouvrages: `CatalogueApi.latest()`, served by
  `FetchCatalogueApi`, fake `FakeCatalogueApi`'s `latestAre(editions)` and
  `latestDoNotAnswer()`, which fails that ask alone; none by default; use
  case `useListLatestEditions`, held by `HomeView`; drawn by `EditionStrip`
  (`ui/components`, props `label` and `editions`, nothing for `[]`; since
  T240 it draws *En cours* and *À lire* too, the view's specs reading
  which ouvrage a link holds by its `href`), whose
  cover is an `img` with `alt=""`, role `presentation`, so the words alone
  name the link. `HomeScenarios.spec.ts` reads a strip as the list named
  by its label, the words under a cover as each link's text.
  The words are `StripWords`, which cuts a series' name with `cutToFit`
  only when its paragraph overflows at mount, never in jsdom unless a case
  stubs the two heights as `EditionStrip.spec.ts`'s `twoLinesHold` does; a
  cut name is in the link twice, whole as `sr-only` and cut as
  `aria-hidden`, so the link's text holds both and its accessible name the
  whole one.
- The wishes: port `WishesApi` (`wishesApiKey`, optional in `LibrisPorts`,
  so one left out of `bootstrap` reds nothing; `FetchWishesApi`), domain
  `domain/Wish.ts`, use cases `useWishEdition` (whole),
  `useWishHeldEdition` (by its id), `useTakeBackWish` and `useListWishes`
  (the reader through `MeApi`, beside the wishes), held by `WishesView` at
  `/wishes`, whose `readerId` prop `router.ts` reads from `?reader=`
  (since T324) and which it writes with `router.replace` when a reader is
  chosen in the list `ChoiceLine` holds (since T326), and which draws a
  `WishRow` per edition, fake `FakeWishesApi`,
  whose `wishEdition` throws until `theWishStores(edition)` is given: a
  composable catches it, so a case that forgets it reads as a wish that
  failed, not as an error; drawn by `WishSquare` and `WishLine` (`ui/components`).
  Under a form it is `EditionForm` that draws the square, when its view
  gives it a `wish`; under a card the view does: `IsbnView` beside the add,
  with or without a copy, the card just added too (T329),
  `EditionPageView` beside the add with no copy of the reader's, alone in
  a `DockedLine` with a copy and the reader's wish, nothing with a copy and
  no wish (T334), its card naming who wishes each time; there the add is asked
  by the edition's id, `useAddCopyOfHeldEdition` (`BookshelfApi.addHeld`),
  and its answer is shown by `useFindCatalogueEdition`'s
  `show(edition, view)` (T332). `IsbnView` holds both adds and both wishes,
  the whole ones for a card the lookup or the photos answered, the by-id
  ones once `storedEditionId` is set (T348). With a copy, it asks first: `WishQuestion`
  takes the dock's place, and its check has the name of the square not
  pressed, *Ajouter à mes souhaits*, with no `aria-pressed` (T328).
  A wish that fails is said over the line of buttons by `DockedButton`
  (`wishFailed`, which `EditionForm` fills from its `wish`'s `failed`,
  T330): a view that draws its own message beside it says it twice. The
  square alone has no `DockedButton`, and `EditionPageView` draws the
  message on its line itself (T334). Each view
  holds its wish use cases in `shallowRef`s: a lookup, or another id,
  builds them afresh, and the add, a copy removed from the card,
  the page's pencil and its save once answered do so for a failure alone,
  since one built afresh while it is sent frees its button. The page's
  pencil is held while the add runs and not while a wish is sent, so the
  wish may fail behind the form: the pencil and the save both forget it,
  the pencil alone a failed add.
  `DockedButton` and `WishSquare` take `busy` for their own action, which
  spins, and `disabled` while the other's is sent, their look kept (T331).
- The specs run in worker threads, where `process.env.TZ` or
  `vi.stubEnv("TZ", …)` moves no clock, and the sandbox is in UTC, which has
  no change of hour: a case about one bites only with the zone on the
  command line, `TZ=Europe/Paris npx vitest run src/domain/SinceWhen.spec.ts`
  (T322).
