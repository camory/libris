# Libris — Gotchas, backend

Read whole by a run that changes `backend/`, after `every-run.md`.

> An item is a trap: what a run cannot learn by reading the file it is
> about to change, and that cost a cycle. One bullet each, the tool or the
> file named, with the date when it was measured. A feature has at most
> one bullet of pointers, its aggregate, ports, use cases and fakes by
> name. Nothing else goes here: what a class holds, what a use case does
> and what a test's helper takes are read in their files, and the story of
> a task goes to `agent/PROGRESS.md`.

## Backend build and detekt
- `org.testcontainers:testcontainers-postgresql`, on the test runtime
  classpath, serves developers' machines only: `backend/.env.test.example`
  gives `LIBRIS_DB_URL=jdbc:tc:postgresql:18-alpine:///libris`, which starts
  a throwaway PostgreSQL in Docker. `test` reads `backend/.env.test`,
  `bootRun` reads `backend/.env`, each only for a variable the environment
  does not define. The sandbox and CI give a
  `jdbc:postgresql://` URL and never load it. Keep the dependency, and never
  name Testcontainers in a test, a fixture or a configuration.
- Spring Boot 4.1.1 names: `spring-boot-starter-webmvc`,
  `spring-boot-starter-flyway`, `tools.jackson.module:jackson-module-kotlin`
  (Jackson 3, `tools.jackson.databind`; `com.fasterxml.jackson` 2.x is on the
  test runtime only). `RestTestClient` comes from
  `spring-boot-resttestclient`, lives in `org.springframework.test.web.
  servlet.client`, and `@AutoConfigureMockMvc` does not exist. `kotlin-reflect`
  is needed at runtime.
- Jackson 3 renames: `asText()` is `asString()`; a `JsonNode` declares its
  own `map(Function)` that shadows Kotlin's `Iterable.map`, so an array is
  read through `path(field).values()`; `required(field)` throws
  `JsonNodeException` on a missing property.
- Jackson 3's `asString()` coerces: a JSON `null` answers `""` and an object
  or array throws `JsonNodeException`, so a source's text is read as
  `takeIf { it.isString }?.asString()` and an adapter catches
  `JsonNodeException` beside `RestClientException`.
- Jackson 3 leaves `FAIL_ON_UNKNOWN_PROPERTIES` off: a body field no DTO
  declares is dropped, never refused.
- Kotlin 2.3.21 emits no warning for an unused local: prove
  warnings-as-errors with a useless cast.
- detekt 1.23.8 runs in-process with `jdkHome` cleared; handing it a JDK 25
  `jdkHome` crashes its embedded Kotlin 2.0.21 compiler. The plain `detekt`
  task has `classpath.from(main.compileClasspath, main.output)`, which is
  what makes a `!!` fail the gate: do not drop it in a cleanup. It has no
  JDK on that classpath, so two JDK exception types caught in one `try`
  (`IOException` and `SAXException`) read as one class to
  `UnreachableCatchBlock`, and `!!` on a Java-typed receiver goes unreported.
- Kotlin is indented by 2 spaces, the Gradle scripts too; detekt refuses
  anything else and `./gradlew detekt --auto-correct` reindents a file. It
  also refuses a comma after the last parameter of a declaration (a
  function, a constructor, an enum's last entry); a call keeps its own.
- Kept by hand, since detekt neither reports nor corrects them
  (`NoMultipleSpaces`, `Wrapping` and `ParameterListWrapping` are off for
  them, and `FunctionSignature` cannot be on: it puts the closing
  parenthesis on its own line):
  the body of a function written with `=` starts on the next line; the last
  parameter, the closing parenthesis, the return type and the `=` or `{`
  share one line, in a constructor too; a chain broken over several lines
  has one call per line, the receiver alone on the first, in the production
  code only, a test keeps its chains as they read best; the arrows of a
  `when` are aligned in a column, one column per `when`, and a branch whose
  body would span several lines calls a method instead.
- `./gradlew detekt` reports on the test sources as well as the main ones;
  run it before each commit. What it refuses here: `ImportOrdering`, an
  import out of its order, lexicographic but for `java.`, `javax.` and
  `kotlin.`, which come last (`kotlin.text.Charsets.UTF_8` after `org.…`);
  `VariableNaming`, a backticked property (an `@ArchTest fun` instead of a
  `val`); `ReturnCount`, a third return; `LongParameterList`, a function of
  six parameters and a constructor of seven, data classes exempt (a shared
  fixture is a value plus `copy(...)`, not a builder); `SpreadOperator`,
  `runApplication(*args)`; `UnusedPrivateProperty`, `UnusedParameter` and
  `FunctionOnlyReturningConstant`, a constructor argument or a parameter no
  case reads yet and a stub answering a constant, so the case that reads it
  comes first (T194); `UnreachableCode`, an elvis over a platform type
  Kotlin reads as non-null and, in a test source, every line after `val x =
  list.find { … } ?: return …` (T156): write the branch with an `if`. A
  parameter named `ignored` quiets `SwallowedException`,
  `TooGenericExceptionCaught` and `UnusedParameter`.
- A gradle command piped into `tail` or `grep` answers the pipe's exit
  status, not Gradle's: a red `detekt` read through `| tail -5` looks green
  unless `BUILD FAILED` is in the lines kept. Read for `BUILD SUCCESSFUL`,
  or run it unpiped.
- detekt's `TooManyFunctions` keeps its default `thresholdInClasses: 11`
  (`config/detekt/detekt.yml` does not override it) and reports a class
  that reaches 11 functions, private ones included: `JdbcEditionRepository`
  sits at 10 since T066 (T157 traded `nameIdOf` for `authorIdsOf`) and
  `JdbcReaderTagsRepository` since T216, so a function one of them gains
  costs another its place.
- detekt's `LargeClass` keeps its default `threshold: 600` lines of code,
  blank lines and comments not counted, test classes included:
  `JdbcCatalogueEditionsTest` passed it with T219's cases, so the search's
  cases sit in `JdbcCatalogueEditionsSearchTest` since T236, and neither
  class suppresses it. Both extend `JdbcCatalogueEditionsGivens`, beside
  them, which holds Léa, Tom, their bookshelves, `PAGE_SIZE` and the
  helpers writing through the slice's adapters (`edition`, `heldOn`,
  `roman`, `leasSalon`, `taggedBy`): a helper both classes reach goes
  there, `open` since detekt's `UnnecessaryAbstractClass` refuses an
  abstract class with no abstract member.
- detekt's `CyclomaticComplexMethod` keeps its default `threshold: 15`
  (`config/detekt/detekt.yml` does not override it), and each `if`, `&&`
  and `||` of a function counts: `EditionDetailsRequest.validate` reached
  16 with its fourth bound check (T181), so its bounds sit in a private
  `outOfBounds`. A check added to a `validate` near the limit takes
  the split in the same cycle, since detekt fails that green.
- `UnusedPrivateMember` fails two private overloads of one name that are
  called only from lambdas (`map { responseOf(it) }`), though both are used;
  give them distinct names (`editionOf`, `copyOf`). It failed the same way
  two overloads of a WireMock stub class called plainly, one taking a
  `ResponseDefinitionBuilder` (`LeslibrairesStubs`, 2026-12-28).
- `LongParameterList` counts a test class's `@Autowired` constructor too
  (`ApiContractTest` at seven); `@Suppress("LongParameterList")` goes on its
  own line above the class, since an annotation inside
  `class X @Suppress(...) @Autowired constructor(` trips
  `AnnotationOnSeparateLine`.
- A class moved to another package leaves its old `.class` in
  `build/classes`: every context boot then fails with
  `ConflictingBeanDefinitionException` on two beans of one name. Run
  `./gradlew clean` after a move.
- `check` also runs `jar`, which writes a `-plain.jar` beside the boot jar
  in `build/libs`; the image's build stage runs `bootJar` only.
- A named volume mounted where the image has no directory is root-owned, so
  the non-root backend cannot write it until the image creates that
  directory for its user.
- `gradle/wrapper/gradle-wrapper.properties` carries `networkTimeout=30000`,
  `retries=3` and `retryBackOffMs=2000`; `./gradlew wrapper` rewrites the
  file with Gradle's defaults, so an upgrade of the wrapper keeps those
  three lines.
- The wrapper cannot move to Gradle 10 while detekt is 1.23.8: its plugin
  calls `ReportingExtension.file(String)`, removed in Gradle 10, hence the
  "incompatible with Gradle 10" warning on every build. Look at detekt's
  next major version first, and whether it lifts the cleared `jdkHome`.

## Backend tests
- The reviewer counts statements, not phases: a case of two or more
  statements carries the markers even when they are all assertions on one
  call. The tree's forms are `// Given / When / Then` above a run of
  assertions (`IsbnTest`, `CoverNameTest`), and `// Given` then
  `// When / Then` when a `val` sets up the case (`FileCoverStoreTest`).
  Older unmarked cases are not a model.
- A test file's top-level fixtures sit below its class and the class's
  helpers, in the order the class reaches them; the reviewer blocks one
  above. A fixture's place is the first helper that reaches it, and within
  that helper the order in which its lines reach them, never beside a
  fixture of its kind, even when a brief says so (T130's `MY_COPY` was
  sent back for sitting beside `NOT_MINE`). A few older files put them
  above the class: they are not a model.
  A fixture added to such a file moves all of them below the class (T110's
  `BrowseCatalogueTest` was sent back for it), in the order written, since
  top-level vals initialise in that order and a later one reads an earlier.
- A step or a helper added to an existing class goes where the stepdown
  order puts it, below the declarations reached before it, never on top of
  its siblings: T213's `readersTagsOf`, reached last by `invoke`, was sent
  back for sitting above `readerReadingsOf`, and a slice test's helper
  for sitting below one only its last case reaches. A helper reached only
  by a late case goes after every helper reached before it, never beside a
  helper of its kind: T219's `tagTextOf`, a `jdbcClient` query like
  `rowsOf`, was sent back for sitting between `rowsOf` and `bare`.
- A variable holding a repository's fake is named as the production code
  names the port's field. When the aggregate's name is already plural
  (`ReaderTags`), the plural that names `readings` or `copies` reads as the
  aggregate, so the fake is `readerTagsRepository` (T213's review).
- A test written as an expression body, `fun \`case\`() = x shouldBe y`,
  returns what `shouldBe` answers, not `Unit`, and JUnit silently skips a
  non-`void` test method: the run is green with the case never run. A
  one-statement case keeps a block body.
- Un-skipping the last `@Disabled` of a scenario class leaves
  `import org.junit.jupiter.api.Disabled` unused, which detekt's
  `NoUnusedImports` fails: the un-skip removes the import too.
- The first HTTP request and the first XML parse of a JVM cost more than a
  second. A client test with a short timeout warms the client once in
  `@BeforeAll` under a long timeout, then resets the stubs. A delay stub
  (`answersTooLate`) must delay a real recorded answer, otherwise the case
  passes without the timeout, on the unreadable empty body.
- Spring injects a test constructor only with `@Autowired` on it. A
  `@SpringBootTest` with explicit `classes` does not detect nested
  `@TestConfiguration` classes: `@Import` them.
- The web slice (`@WebSliceTest`, in the `fixture` package) component-scans
  `fr.amory.libris.web`, so every use case a controller there takes is a
  mock, declared once in the `@MockitoBean(types = [...])` carried by
  `@WebSliceTest` itself: a use case a controller gains joins that list. A
  web-slice class declares no mock of its own: naming in its own
  `@MockitoBean` a type the annotation already names fails at load
  (`initializationError`, `Duplicate BeanOverrideHandler discovered in test
  class`). A class takes the mocks it stubs through its `@Autowired`
  constructor. Its `WebSliceConfiguration` cannot live in the root test
  package: a `@SpringBootTest` without `classes` looks for one
  `@SpringBootConfiguration` in the test's own package and finds two there,
  `@TestComponent` notwithstanding. Mockito stubs a method taking a value
  class from Kotlin call syntax, `invoke` included
  (`given(lookupEditionByIsbn(isbnOf("…")))`).
- A Mockito matcher on a value-class argument must match the underlying
  value: the mangled JVM method receives the bare `UUID`, so
  `eq(contracteer.id)` never matches (the stub answers `null`, seen as a
  `403` in `ApiContractTest`), and Kotlin's null check on the matcher's
  `null` throws `eq(...) must not be null`. The form that works:
  `browseCatalogue(ReaderId(eq(id.value) ?: id.value), any())`; `any()` is
  fine for a nullable value-class parameter. Mockito pairs matchers with
  arguments in the order they were recorded: a matcher put in a `val` to
  shorten a stub line must come from the first arguments, or it lands on
  the wrong one and the stub answers `null`.
- A cover is the file named by its `CoverName` alone, no extension, in
  `LIBRIS_COVERS_DIR` (`libris.covers.directory: ${LIBRIS_COVERS_DIR:}`);
  its media type is the text of the file `<name>.type` beside it, and a
  picture without one, or with one that is not `image/…`, is no cover.
  No cover's format is read from its bytes. The name is `Cover.name`, the
  SHA-256 of the bytes in 64 lower-case digits (`"test"` names
  `9f86d0…0a08`, the contract's example); `FileCoverStore.write` writes the
  picture before its `.type`, and leaves a cover already stored as it is.
  An edition holds the name as `coverName`, the `cover_name` column since
  `V007`. `ScenarioTest` gives the variable a temporary directory,
  `LibrisApplicationTest` its own property. A Mockito matcher on a
  `CoverName` argument takes a valid fallback, since the
  constructor checks it: `findCover(CoverName(any() ?: NO_COVER))`; so
  does a `BookshelfName` argument, whose fallback must not be blank:
  `createBookshelf(…, BookshelfName(any() ?: "Salon"))`.
- Libris reads a WebP through TwelveMonkeys `imageio-webp`, a `runtimeOnly`
  dependency no code names: ImageIO's service loader finds its reader on the
  class path. The JDK's JPEG reader throws `IIOException` on a broken JPEG
  (the first 200 bytes of `covers/tall.jpg`: *missing SOS marker*) and
  decodes at whatever sides its header claims, so a 20 000 × 20 000 header
  takes the test JVM's 512 MB heap down; `bibliography.fixture.jpegClaiming`
  patches the SOF0 frame of a 1×1 JPEG to claim any sides. `ImageIO.write`
  of an image with an alpha channel as `jpeg` answers `false` and writes
  nothing, so a JPEG is written from an image without alpha
  (`TYPE_INT_RGB`); the fixture's `pictureOf` checks what `write` answers.
  A cut-short WebP (the first 200 bytes of `covers/small.webp`) or BMP
  throws a plain `EOFException`, not an `IIOException`.
  `Cover.normalised()` answers `null` for what is no picture: no reader,
  a reader's `IOException`, or a header side over 5 000 pixels, read
  before any pixel. `CoverFetches` applies it to each source's answer.
  Measured on JDK 25 with 3.15.3, 2026-10-07.
- The binder keeps an unresolved `${VAR}` as its literal text: a setting
  bound from `${VAR}` alone starts without the variable (T051 found
  the covers directory bound to the path `${LIBRIS_COVERS_DIR}`). An empty
  default, `${VAR:}`, binds `""` to a `String` and null to a `Path`, which a
  non-null property refuses at start (seen with `bootRun`): so
  `PhotoScanProperties.key` is a non-null `String` and `PhotoScanConfig`
  tests `isEmpty()` (T270, 2026-12-26).
- A variable must not carry the environment form of its own setting's name
  (`LIBRIS_COVERS_DIR` for `libris.covers.dir`): the binder then reads it
  straight from the environment, above `application.yaml`, and an exported
  variable (from `backend/.env`) beats the value a test sets for it. Measured
  2026-10-01; hence `libris.covers.directory`.
- A scenario class boots the whole application and commits what its
  requests write; `FreshSchema` on `JdbcSliceTest` and `ScenarioTest` empties
  every table before each case, so no case meets a row another case wrote
  (JUnit's method order is not alphabetical: *S10* ran before *S1*).
  `CleanSchema`, in the root `fixture`, imported by `JdbcSliceTest`,
  `ScenarioTest` and `LibrisApplicationTest`, is a `FlywayMigrationStrategy`
  that cleans before the migration of the context's start too.
- The sandbox PostgreSQL survives between runs (tmpfs: gone when the
  container is recreated). Editing a migration the database has already
  applied (the one of the current task, before its PR is merged) breaks no
  context that imports `CleanSchema`, since it cleans before Flyway
  validates (T120 edited its `V014` in place, 2026-11-01). A context
  without it (a new test annotation, or `CleanSchema` dropped) fails whole
  with `initializationError`, `Failed to load ApplicationContext` and
  `Validate failed: Migrations have failed validation`. Restoring the
  file's bytes is the cheap fix as long as the edited version never
  applied. Otherwise forget the row,
  `DELETE FROM flyway_schema_history WHERE version = '003'` (the version is
  zero-padded), and drop its tables. From the host:
  `docker compose --env-file agent/.env -f agent/compose.yaml exec -T
  postgres psql -U libris -d libris -c "…"`. Inside the sandbox there is
  neither `docker` nor `psql`: run the statement through `jshell` and the
  driver already in the Gradle cache,
  `jshell --class-path "$(find ~/.gradle/caches -name 'postgresql-*.jar' |
  head -1)" -q <script>`, the script opening
  `java.sql.DriverManager.getConnection(System.getenv("LIBRIS_DB_URL"),
  System.getenv("LIBRIS_DB_USER"), System.getenv("LIBRIS_DB_PASSWORD"))`.
  D11 forbids editing a merged migration anyway, and the price of the trap
  is that a constraint a migration declares cannot be mutation-checked once
  it has run.
- `reader.default_bookshelf_id` references `bookshelf` `deferrable initially
  deferred`: the reader is inserted before the bookshelf that is their
  default, and PostgreSQL checks the reference at commit. A JDBC slice test
  rolls back, so that check never runs there: a reader whose default
  bookshelf the test never inserts is not refused. `membership.reader_id` is
  checked at the statement, in the slice too, and so are `copy.edition_id`
  and `copy.bookshelf_id`: a slice case proves them with
  `shouldThrow<DataIntegrityViolationException>`, and inserting a copy needs
  the reader, the bookshelf and the edition rows first, hence four
  repositories in its constructor. `reading.reader_id` and
  `reading.edition_id` are checked at the statement too: inserting a
  reading needs the reader and the edition rows first, hence
  `JdbcReaderRepository` and `JdbcEditionRepository` in the constructor of
  `JdbcReadingRepositoryTest`.
- `ArchitectureTest`'s application rule lists what `application` may see of
  Spring: `org.springframework.stereotype..`,
  `org.springframework.transaction.support..` and the one type
  `TransactionStatus`, which the lambda given to `TransactionOperations`
  takes, since the rule reads lambda parameters. `@Transactional` is outside
  the list on purpose: a boundary is `TransactionOperations`, never the
  annotation. A use case that needs another Spring type either widens the
  rule in the same cycle or does not carry it.
- `ArchitectureTest`'s port rule matches any non-interface class assignable
  to a domain interface, so the variants of a sealed *interface* in `domain`
  break it: a state is a sealed *class*. The first task that needs a domain
  class implementing a domain interface adds one clause to the rule,
  `.and().resideOutsideOfPackage("..domain..")`, and nothing else (decided
  with Tophe on 2026-09-13).
- A bean of `bibliography.infrastructure.lookup` may not be named `bnf`,
  `openLibrary`, `inventaire`, `leslibraires` or `photoScanService`: the
  scenario harness owns those names for its WireMock servers, and a
  production bean of one fails every scenario class with
  `BeanDefinitionOverrideException`; hence
  `anthropicPhotoScanService` (measured with `photoScanService`, T270).
- A marcxchange `controlfield` is not a `datafield`: it has a `tag` and text,
  no subfield, and `getElementsByTagNameNS(MARCXCHANGE, "datafield")` never
  sees it. The BnF writes the record's ark in control field 003, as a whole
  URL (`http://catalogue.bnf.fr/ark:/12148/cb43636708p`).
- A marcxchange `datafield` carries `ind1` and `ind2`, one character each and
  a space when empty, and two fields of a record may share a tag: the BnF
  writes the publisher's 214 with `ind2="0"` and the printer's with `ind2="3"`,
  in either order. Field `100 $a` is fixed-length and holds the date of
  publication at positions 9 to 12, after the eight digits of the date the
  record was entered and one letter.
- The BnF writes a provisional record before the book is published:
  9782371025219 carries no 461 and names its series in `200 $a` and its tome
  in `200 $h` (`tome 7`), writes its page count without the stop
  (`1 volume 348 p`) and marks its date of publication `u`. The catalogue
  replaces such a record with a final one, so its recording drifts from the
  live API. A final record may carry no 461 either and write its tome in
  `200 $h` as digits alone: 9782845808461 (`14`), read by `tomeOf` as the
  whole `$h`, never as digits found inside it.
- `BnfStubs.answers(isbn, body)` serves a body written in the test,
  `knows(isbn)` the recording of that ISBN under
  `backend/src/test/resources/scenarios/bnf/`. A hand-written body is not
  saved there: it is not a recording.
- `RestClient`'s `retrieve().body()` throws `HttpClientErrorException.NotFound`
  on a 404, and `NotFound` is a `RestClientException`: a source that tells a
  miss from a failure catches `NotFound` first, or every miss reads as a
  failure.
- `RestClient` parses an answer's `Content-Type` before any converter runs,
  and a malformed one (`webp`, no slash) throws `InvalidMediaTypeException`,
  an `IllegalArgumentException`, not a `RestClientException`. `uri(String)`
  reads its address as a URI template, so an address built from a source's
  answer throws an `IllegalArgumentException` on `{x}` or `50%zz`.
  A cover fetch and inventaire.io's lookup read through
  `nullOnLoggedFailure(source, isbn)`, in `SourceHttp.kt`, which answers
  `null` on any `Exception` and logs it as a warning; `nullOnFailure` beside
  it is the photo scan's alone and stays silent, since an exception can
  quote the service's answer. Every fetch reads its picture through
  `RestClient.pictureAt(address, source, isbn)`, the media type the answer's
  `Content-Type`; the BnF and Open Library lookups tell a miss (`NotFound`)
  from a failure with catches of their own, which leave both out and log
  through `logFailure`. `pictureAt` reads the body as a stream through
  `exchange`, up to five megabytes (5 × 1024 × 1024 bytes): a longer
  picture, an empty body or a non-2xx status is no cover. The source's
  timeout closes a body still coming, so no code of its own bounds the time.
  A page of leslibraires.fr is read within the same limit, through
  `RestClient.pageAt(address, source, isbn)` beside `pictureAt`. It answers a
  `PageAnswer`, whose `page` is `null`, never an exception, for a longer
  page, an empty body or a non-2xx status; a 503 alone is also `refused`,
  and `LeslibrairesSource` asks that page again, logging each ask refused
  with its number. An error status of a picture or a page logs one warning
  too, a page's 503 left to that numbered one. Silent: a 404 of either, Open
  Library's `NotFound`, a 2xx body that is empty, too long or no picture, a
  BnF record with no title. A 404 thrown by inventaire.io or the BnF's
  search warns.
- Gradle's console shows no log line: the log of a test class is the
  `<system-out>` of `backend/build/test-results/test/TEST-<class>.xml`, its
  cases together; run one case alone to read its lines. The logger's
  package is abbreviated there (`f.a.l.b.i.lookup.SourceHttp`) under Spring
  Boot, and in a plain test too once a Spring Boot class ran before it in
  the same JVM, as in the full gate; it is in full only when the plain
  test runs alone (T304, 2026-12-30).
- WireMock serves the most recently added matching stub, so
  `OpenLibraryStubs.answers("/search.json", body)` called after `knows(isbn)`
  replaces the recorded search of that lookup.
- `OpenLibraryStubs.hasCoverDribbledOver(isbn, picture, millis)` sends the
  headers at once and the body in ten chunks over the given millis, to
  prove a timeout that falls while the body is read.
- Open Library writes the edition's own `key` as a path (`/books/OL50534552M`)
  and the search's `edition_key` as bare keys (`OL50534552M`): matching one
  against the other needs the last segment.
- inventaire.io's `/img/entities/{W}x{H}/{hash}` scales a picture to *cover*
  the box (the larger of the two ratios) and never enlarges, so `100x600`
  answers at most 600 tall while `480x600` answers a 1000×1500 picture at
  480×720 (measured 2026-10-01: 322×500 at `300x300` is 300×466, at
  `100x400` 258×400; `0x300` and `1x300` are `400`). Its
  `/api/entities?action=by-uris&uris=isbn:<13 digits>` answers an unknown
  ISBN `200` with `entities: {}` and the ISBN under `notFound`, a known one
  under its `inv:` id, the picture's hash at `claims["invp:P2"][0]`.
- A test double that proves two calls overlap waits on a `CyclicBarrier` with
  a bounded `await(timeout, unit)`: sequential code then fails with
  `TimeoutException` instead of hanging the suite forever.
- `BnfStubs` matches the search by `withQueryParam("query", containing(isbn))`,
  so a stub keeps matching when the query grows clauses; assert the query in
  full from `server.allServeEvents` instead.
- A problem detail is built in the controller with `problem(status, type)`
  of `Problems.kt`, a validation problem with its `errors` with
  `validationProblem(errors)` beside it, and answered with `.asResponse()`;
  Spring writes `application/problem+json` and derives `title` from the
  status.
  `ProblemAdvice` answers what fails before a controller runs: a path
  variable of the wrong type (`TypeMismatchException`), an unreadable body
  (`HttpMessageNotReadableException`) and a multipart body Tomcat cannot
  parse, the verifier's `auto: body type mismatch` of `POST
  /api/v1/photo-scans` (`MultipartException`, T270), as
  `/problems/validation` without `detail`, through one `@ExceptionHandler`
  of the three exceptions. It extends nothing, so any other framework
  failure keeps Boot's plain error answer. No
  `spring.mvc.problemdetails.enabled`: turned on alone, it answers the first
  two with no `type` (Spring leaves `about:blank` out) and with a `detail`,
  and three contract cases go red.
- A request that is not a `GET` and carries no `X-Requested-With` is denied,
  so every test posting through the security chain sends it: the web-slice
  tests by hand, `ApiContractTest`'s `FixedReaderHeaders` in its map, the
  scenarios through the `restTestClient` bean of `StubbedSources` as a
  default header. That bean replaces the autoconfigured client, so a
  `RestTestClientBuilderCustomizer` would not reach it.
- In `ApiContractTest` an unstubbed use case answering a `List` answers
  Mockito's empty list, so a generated case of an array answer passes on
  `[]` and checks no item. Stubbed with items, the verifier checks each
  item's `minLength` and `pattern` and the array's `uniqueItems` (a name
  answered twice: `Array contains duplicate items but uniqueItems is true`,
  Contracteer on `v0.15.0`, 2026-11-01, and on `v0.17.0`, 2026-11-08).
- In `ApiContractTest` an exception nothing answers shows as `403`, not
  `500`: `FixedReaderHeaders` is a filter registered for the `REQUEST`
  dispatch only, so the error dispatch to `/error` arrives without the
  reader headers and the security chain refuses it. A `403` there is a stub
  that answered `null` (an argument no stub names, a matcher that missed)
  or a framework failure no handler turned into a problem, or a path no
  controller maps yet, its `auto:` cases included. A scenario sending to
  a path no controller maps gets Boot's plain `404` JSON instead, and to a
  path mapped for another method only (a `PUT` where a `GET` is served)
  Boot's plain `405`; the DSL's `refusal` throws on either (`not a
  problem: 404 NOT_FOUND`), when the answer is built, so the stack points
  at the call (`lea.saves`), not at the line reading `refusal`.
- The JDK `HttpClient` writes header values as US-ASCII (`Léa` leaves as
  `L?a`) and Tomcat reads them as ISO-8859-1. The scenario client and the
  web slice's client are built on `SimpleClientHttpRequestFactory`, which
  sends the UTF-8 bytes as Authelia does; `RemoteIdentity.of` decodes
  every `Remote-*` header from ISO-8859-1 bytes to UTF-8, before a blank
  one is refused and before the groups are split, and the security chain's
  `StrictHttpFirewall` checks every header value after the same decoding.
- Tomcat itself answers `400` to a C0 control character (`\u0007`) in a
  header value, before Spring: a case on the firewall's header check sends a
  C1 one (`\u0085`, on the wire `C2 85`), which only the firewall refuses.
- The scenario WireMock servers live as long as the context, across classes;
  `FreshSources` on `ScenarioTest` resets their stubs and request journal
  before each case, so a case stubs every source it needs and `verify(0, …)`
  counts only the case's own requests.
- The scenario DSL reads answers with a plain Jackson 3 `JsonMapper`, which
  refuses a non-null primitive missing from the JSON (`Cannot map null into
  type boolean`, `FAIL_ON_NULL_FOR_PRIMITIVES`): a non-null `Boolean` or
  `Int` added to a DSL type fails every live scenario reading that type
  until the backend sends it. So `SearchPage`, read by the search
  scenarios alone, holds `near`, and `CataloguePage`, read by the catalogue's,
  does not (measured 2026-11-11, the backend on `v0.18.0`).
- A contract `pattern` is ECMAScript, a Kotlin `Regex` is Java's engine:
  Java's `\S` matches every Unicode space but the ASCII ones, the no-break
  space included, unless the pattern opens with `(?U)` (`TagName`, T212).
  Even then U+FEFF counts as a non-space in Java and as a space in
  ECMAScript, and Java's `.` refuses U+0085, which ECMAScript's accepts
  (probed with `jshell`, JDK 25, 2026-12-08).
- `/actuator/health` answers `{"groups":["liveness","readiness"],
  "status":"UP"}`, not the bare status.
- UNIMARC field 105 `$a` is fixed-length coded data whose form-of-contents
  codes sit at positions 4 to 7, `t` marking a comic strip; a record without
  the field names no form. The language an ouvrage was translated from is
  field 101 `$c`, in the BnF's own three-letter codes (`jpn`, `kor`, `chi`),
  which are not the ISO 639-1 codes the `LANGUAGES` map of `BnfRecord.kt`
  answers, as a `Language`, for the `language` field.
- UNIMARC field 330 `$a` is the summary, as the BnF holds it: HTML markup
  escaped in the XML (`&lt;p&gt;`), so `UnimarcRecord.value` hands it over
  as `<p>`, `<br/>`, `<b>`, `<i>`, with entities of the markup left as
  written (`&amp;`, `&nbsp;`, `&#231;`). `summaryOf`, in `BnfSummary.kt`,
  is the one cleaning: markup dropped before its entities are decoded, and
  only `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`, `&nbsp;` and numeric
  references decoded; any other named entity, a numeric reference that
  names no code point (`&#1114112;`, more digits than an `Int`), and one
  that names a character PostgreSQL cannot store (`&#0;`, a surrogate
  `&#xD800;`), stays as written. A paragraph break is
  `</p>` then `<p…>`, with or without whitespace between them. Mont Tombe
  (9782344008980) and Le Larousse du Pain (9782035973689) are the
  recordings with a 330 worth cleaning; 9782371025219's needs none.
- A migration that reaches a source is a Kotlin class named as the SQL
  files, `V013__summary_for_stored_editions` extending `BaseJavaMigration`
  (which reads version and description from the name), with
  `@Suppress("ClassNaming")` on it and on its test; a `@Component` of
  `bibliography.infrastructure.persistence`, since Flyway's own scan builds
  without arguments and Spring Boot hands every `JavaMigration` bean to
  Flyway with its ports injected. Its SQL runs on `context.connection`,
  through `JdbcClient.create(SingleConnectionDataSource(context.connection,
  true))`, never a `JdbcClient` or `DataSource` bean (they wait for Flyway).
  Its slice test calls `migrate` with a `Context` of its own whose
  connection is `DataSourceUtils.getConnection(dataSource)`, the test's
  transaction. A JDBC slice context holds no such bean, so it resolves no
  `V013`: without `CleanSchema` it fails at start on a database a scenario
  migrated (`Detected applied migration not resolved locally: 013`), and a
  scenario context fails on one a slice migrated (`Detected resolved
  migration not applied to database: 013`); measured 2026-11-01 with
  `V014`. `CleanSchema` on both annotations is what lets them share the
  database.
- An SQL migration's test (`V024__edition_language_two_lettersTest`) reads
  the file with `ClassPathResource("db/migration/….sql")` and runs its text
  through `jdbcClient.sql(…).update()` over rows its case inserted, in the
  slice's rolled-back transaction: the slice context applied it at start,
  so the statement must change nothing on rows it already fixed for the
  case to observe it (T298, 2026-12-27). A migration that changes the schema
  (`V026__series_kindTest`) is run after a `@BeforeEach` that takes the
  schema back, inside that same transaction: it drops the new column, which
  drops the index on it, and creates the old index again. Several statements
  go through one `update()` (T350, 2027-01-02).
- A source's mapping never throws on the text a source sends: what it
  cannot read stays as written or is left out. An exception that leaves a
  source fails the whole lookup, the other sources' answers included, and
  a migration reading through the same mapping would refuse the start.
- A name row shared by many parents (author since `V015`, series since
  `V014`, tag name since `V022`) is unique on `((BTRIM(name)) COLLATE
  ignoring_case_and_accents)`, a series on that and its `kind` since `V026`
  (`((BTRIM(name)) COLLATE ignoring_case_and_accents, kind)`, in the index
  and in the conflict target alike), and inserted or matched in one statement,
  `INSERT … ON CONFLICT ((BTRIM(name)) COLLATE ignoring_case_and_accents) DO
  UPDATE SET name = … RETURNING id`: `RESPELL_OR_INSERT_AUTHOR` in
  `JdbcEditionRepository`, `JdbcSeriesRepository.findOrInsert`,
  `FIND_OR_INSERT_TAG_NAME` in `JdbcReaderTagsRepository`. The conflict
  target is the index's expression, the collation after it: with the
  collation inside the inner parentheses, `(((BTRIM(name)) COLLATE …))`,
  PostgreSQL infers no index (`there is no unique or exclusion constraint
  matching the ON CONFLICT specification`). `DO NOTHING` makes `RETURNING`
  answer no row for a name already stored; `DO UPDATE` answers it, even when
  it sets the name to itself. A name already stored reads back under its
  stored spelling unless the statement respells it: the author's does only
  for an author the edition already references, so `update` resolves its
  author ids before it deletes the edition's contributions; the tag name's
  never does, nor does the series', whose respelling is a statement of its
  own, `JdbcSeriesRepository.respell(name)`, over every kind (T351). Two
  names of one edition and role, or of one tag list, that the index matches
  but the domain does not (`Jo Nesbø` and `Jo Nesbo`, `Øre` and `Ore`) meet
  one id: the link's insert carries `ON CONFLICT … DO NOTHING` and keeps the
  first (T216).
- An edition writes only its `series_id`, which references `series`: a slice
  case inserting an edition with a `seriesVolume` stores its series first,
  hence `JdbcSeriesRepository` in the constructor of
  `JdbcEditionRepositoryTest`, `JdbcCatalogueEditionsTest` and
  `JdbcCatalogueEditionsSearchTest`. A use case reading an edition's series
  name takes `SeriesRepository` (`SeriesInMemory` in `bibliography.fixture`,
  matched on the kind and the name, the name with `lowercase()` alone,
  unlike the index: no accents, no trimming; its `findByName` and
  `respell` match the name so, whatever the kind). Two series of one name
  and two kinds are two series to it, as to the index (T350).
- `JdbcClient`'s `query(…)` has `single()`, `optional()`, `list()` and
  `set()` (`JdbcCarriedSeries`), no `singleOrNull()`: a finder of one row
  that may be missing answers `.optional().orElse(null)`; `single()` throws
  `EmptyResultDataAccessException` on no row, and
  `TypeMismatchDataAccessException` on a row whose value is `NULL` (Spring
  7.0.9), which `.optional().orElse(null)` answers as `null`.
  `query(String::class.java).list()` answers a `List<String?>`, which a
  port's `List<String>` refuses: a column read alone maps itself,
  `query { rs, _ -> rs.getString("name") }` (`JdbcAuthorNames`).
- `ResultSet.getInt` and `getLong` read a null column as `0`. A nullable
  integer is read with `rs.getObject("page_count", Int::class.javaObjectType)`,
  which answers `null`; the mutation to `getInt` reds a case asserting an
  absent page count only if some case of the class leaves it absent.
- A unique column that is nullable counts no null in PostgreSQL, so any number
  of editions without an `isbn13` sit side by side while two editions cannot
  share one.
- The test JVM caches every Spring context it builds until it ends, one per
  distinct configuration, and each context with a datasource holds a Hikari
  pool of ten connections; the sandbox PostgreSQL takes 100. With one
  context per JDBC slice class, each with its own `@Import`, T142's ninth
  slice failed the gate with `FATAL: sorry, too many clients already`
  (2026-11-08). Every JDBC slice test now shares one context: the suite
  starts five, three with a pool (the JDBC slices, `ScenarioTest`,
  `LibrisApplicationTest`), 30 connections at peak. An annotation or a property added to one slice class alone makes a
  context of its own, with ten more connections.
- `@JdbcSliceTest` lives in `fr.amory.libris.fixture` beside `FreshSchema` and
  `WebSliceTest`, and serves both contexts. It imports every `Jdbc…` adapter
  of `infrastructure.persistence`, so a new adapter joins its `@Import` and a
  slice test carries no `@Import` of its own. A slice test takes the
  adapters it uses through an `@Autowired` constructor, with `JdbcClient`
  beside them only when a case queries through it: detekt's
  `UnusedPrivateProperty` fails a constructor argument no case reads.
- `JdbcClient` expands an empty collection parameter to `IN ()`, which
  PostgreSQL refuses (`BadSqlGrammarException`): a finder over a list of ids
  answers `emptyList()` without a statement when given none, and a slice case
  (`no edition finds no copy`, `no id finds no edition`) proves it.
- `awaited_cover` is keyed by `edition.isbn13` and references it: a slice
  case inserts the edition before its awaited cover, hence
  `JdbcEditionRepository` in the constructor of
  `JdbcAwaitedCoverRepositoryTest`.
  The port reads with `findAll`, the chosen source back through
  `CoverSource.of`; that class still queries `JdbcClient` for the label stored.
- An `UPDATE` moves a row to the end of a PostgreSQL scan, so a finder
  without `ORDER BY` answers an updated row last. `awaited_cover.arrival`, an
  identity column of `V010`, is the order of `JdbcAwaitedCoverRepository.findAll`;
  the insert names no new column.
- `EditionsInMemory.insert` appends without looking at the ISBN, so a use
  case that inserts a held edition a second time fails at
  `editions.stored.single()` ("List has more than one element") before any
  later assertion of the case runs. A changed edition goes through
  `update`, which replaces the edition of that id, and
  `JdbcEditionRepository.update` writes the whole aggregate, its
  contributions deleted and inserted again.
- The application's `Clock` is the bean `systemClock` on
  `LibrisApplication`, UTC; the scenario harness's `MutableClock` (bean
  `clock` of `StubbedSources`) is `@Primary` over it. A use case takes
  `Clock`, never `MutableClock`; its plain tests pass a `MutableClock` from
  the root `fixture`.
- The pace of leslibraires.fr, `PagePace` (bean `leslibrairesPace` of
  `LookupConfig`), waits through `Thread::sleep`; the scenario harness's
  `paceWithoutWaiting` (`StubbedSources`) is `@Primary` over it, its wait
  doing nothing. Without that stand-in the harness's clock stands still, so
  every page but the first sleeps five real seconds, and
  `BookshopCoverScenarios` and the *S7 …, none has it* of `CoversScenarios`
  go red, most on `still not true after 5s`, which cases by their order
  (T301, 2026-12-28).
- A `Bookshelf` takes `createdBy` and `createdAt`, a `Copy` `addedBy` and
  `addedAt`. A test that does not look at them builds through the
  `library.fixture` helpers: `bookshelfOf(id, name, memberships)` (the
  first member as creator), `bookshelfOwnedBy(reader)` and
  `copyOn(bookshelf, editionId)` (the bookshelf's creator as adder), all
  dated with `MutableClock`'s default instant, so a use case built on a
  fresh `MutableClock()` stores what they build.
- `ReaderRepository` has a second test double besides `ReadersInMemory`:
  `ReadersLosingTheRace`, private to `WelcomeReaderTest`. A method the port
  gains fails `compileTestKotlin` there until that double implements it.
- `readerReadingsOf`, in `library.application.catalogue.ReaderReadingReads.kt`,
  is called by `ReadersViewOf` alone, which a use case hands the reader's
  copies it answers and which answers the wishes alone when there are none,
  the reader's and the others' (T307, T310). Who shares a bookshelf with a
  reader is said in one place, `readersSharingWith` of
  `SharingReaderReads.kt`, read by `ReadersViewOf` and `ListWishes` (T312):
  a test of either about another reader's wish stores that reader in
  `ReadersInMemory` and the shared bookshelf, with both as members, in
  `BookshelvesInMemory`: without either the wish is left out, and so is the
  reader from the page's `readers`. `readerReadingsOf` answers a reader reading only for a reader
  `ReaderRepository.findByIds` answers, so the tests store each reader of a
  reading in `ReadersInMemory`, the viewer too when a case is about their
  own reading: a viewer left out of the store is dropped from the
  other readers' by that join alone, and a case about leaving them out passes
  without the rule (T195).
- `heldEditionsOf`, in `HeldEditionReads.kt`, answers only the editions
  with at least one copy on a bookshelf the reader belongs to, each with
  those copies alone: `BrowseCatalogue` and `ListReadings` rely on it to
  keep the reader's catalogue. A caller that must answer an edition the
  reader has no copy of, as `ListWishes`, builds on
  `heldEditionsWithOrWithoutCopyOf` beside it, the same read before the
  filter (T197, T306).
- `readersTagsOf`, in `library.application.tag.TagReads.kt`,
  answers every reader's tags on an edition, each name once, `mine` when
  one of the reader's, whatever copies the other readers hold:
  `ReadersViewOf` and both branches of `SetTags` answer it, the set reading it back after its write (T214).
- `JdbcReaderTagsRepository`'s `insert` opens with `LOCK TABLE tag_name IN
  SHARE ROW EXCLUSIVE MODE` (`LOCK_TAG_NAMES`), and so does `removingTags`,
  so the readers' tag writes go one at a time while reads never wait; the
  statement is refused outside a transaction block (`LOCK TABLE can only be
  used in transaction blocks`), so every call of those writes, a test's
  given too, runs inside one (T229).
  `update` and `delete` run through its
  private `removingTags`: the lock, `DELETE FROM tag … RETURNING tag.tag_name_id`,
  the write, then `FORGET_TAG_NAMES`, which deletes those name rows no
  `tag` references any more, skipped when no tag was removed (`IN ()`).
  Forgetting after the write keeps a name sent again under another
  spelling on its stored row. Every write then rewrites the edition's
  `edition.tag_text` (`V023`) through `WRITE_TAG_TEXT`, every reader's
  names on it, each once, `STRING_AGG(DISTINCT …, ' ')`, `NULL` when none:
  `insertTags` (insert and update) for its edition, `delete` for the
  edition `DELETE_READER_TAGS … RETURNING` answers, so a delete of tags no
  longer stored rewrites nothing. The bibliography's adapter never names
  the column (T219). `SetTags` runs a removal's find and delete in
  one `transactions` block, as a keep's write (T216).
- `JdbcReaderTagsRepositoryRaceTest` is the JDBC slice class whose cases
  commit: `@Transactional(propagation = NOT_SUPPORTED)` on the class, which
  keeps the one slice context, and `FreshSchema` wipes what they commit. A
  committed reader needs their default bookshelf in the same transaction
  (`JdbcBookshelfRepository` in its constructor), since that reference is
  checked at commit. A write *under way* runs in a `transactions` block on
  a virtual thread of the class's executor, which an `@AfterEach` closes
  (`close()` waits for the case's threads), signals once written and
  waits on a latch before it commits; a second write is let go only once `pg_stat_activity` counts the
  expected backends of `CURRENT_DATABASE()` with `wait_event_type =
  'Lock'`. Every wait is bounded, so a red case fails with a timeout
  instead of leaving a transaction open for the next clean. A row held
  `FOR UPDATE` by a third transaction lines two writes up behind it, which
  makes a deadlock between them certain rather than drawn (T229).
- The names a reader can see come from the query port `VisibleTagNames`,
  in `library.domain.tag`: `JdbcVisibleTagNames.findByReader` answers them
  from one statement, the reader's own wherever they put them and every
  reader's on an edition with a copy on a bookshelf the reader is a member
  of, each once. `ListTagNames` calls it alone, and its fake,
  `VisibleTagNamesAnswering`, records the readers `asked`. No finder of
  `ReaderTagsRepository` answers a reader's tags or a list of editions'
  (T215).
- `TransactionsObserving` and `Transaction` live in the root
  `fr.amory.libris.fixture`, shared by both contexts' use-case tests.
- A use case called inside another's block (`HoldEdition` inside
  `AddCopyToBookshelf`'s and `WishNewEdition`'s, `EditEdition` inside
  both since T158 and T307)
  opens a block of its own, which Spring's
  `TransactionTemplate` joins to the caller's. `TransactionsObserving` would
  record it as a second transaction: the caller's test builds the callee over
  `withoutTransaction()`, so the one block recorded is the caller's, and the
  callee's own test proves its block.
- `InventaireStubs.picturePaths()` answers the URLs of the picture requests
  served, `pictureRequests()` their count; `knowsButThePictureFails(isbn)`
  serves the entity, then `500` on the picture; `knows(isbn, picture,
  mediaType)` serves the picture under the given `Content-Type`,
  `image/webp` by default, and `knowsWithEntityServedAs(isbn, mediaType)`
  the recorded entity under one.
- The cover worker, `ExecutorCoverWorker` built by `WorkerConfig`, runs
  `FetchAwaitedCovers` at every start of a context of the whole application
  (the scenario classes, `LibrisApplicationTest`; never a web or JDBC slice)
  and after each add answering a copy. Runs queue, never overlap: a run that
  outlives its case (S3's waits a second on a picture that never comes, *S10
  …, not yet stored* gives up on Open Library's one-second timeout) delays
  the next case's run by up to that second. `LibrisApplicationTest` imports
  `CleanSchema`, which cleans before the start migration: without it the run
  at start asks the real sources for whatever a scenario left awaiting. With
  no chosen source the run asks inventaire.io, leslibraires.fr, Open
  Library, then the BnF's SRU and covers address, so a scenario counting a
  source's requests resets them after its Given (`BookshelfScenarios`' S4, `aStoredCover`).
  `CoverWorkerObserving`, in `bibliography.fixture`, observes each waking.
- The BnF's fetch asks `libris.sources.bnf-covers-url`
  (`LIBRIS_BNF_COVERS_URL`, the stub's `/couverture` in the scenarios) with
  the record's ark, read from the same SRU search the lookup sends; the BnF
  answers `500` `text/html` for an ark without a cover, never a blank picture
  (seen 2026-10-04). The lookup's candidate keeps the public
  `catalogue.bnf.fr` address, which *FastEntryScenarios* asserts.
  `BnfStubs.hasCover(picture, mediaType)` serves the picture under the given
  `Content-Type`, `image/jpeg` by default.
- Open Library's fetch and its lookup's candidate both build on
  `libris.sources.open-library-covers-url` (`LIBRIS_OPEN_LIBRARY_COVERS_URL`,
  the stub's `/b/isbn` in the scenarios), so a test expecting the Open
  Library candidate's address expects the stub's (`OpenLibrarySourceTest`
  builds it on the server's base URL), never `covers.openlibrary.org`.
  `?default=false` makes Open Library answer `404`
  for a missing cover instead of a blank picture.
- The photo scan: the port `PhotoScanService` (`previewIn`, null when the
  scan failed) and `ScannedPreview` in `bibliography.domain.photoscan`,
  built through `ScannedPreview.of`, which takes the series' name and the
  volume number as read, decides the series, then the title, and leaves
  out what is not read; its adapter
  `AnthropicPhotoScanService(url, key, model, timeout)`, mapping the kind,
  the roles and the language through `Kind.of`, `ContributionRole.of` and
  `Language.of`, settings
  `libris.photo-scan.key`, `model`, `url`, `timeout`, its test comparing the
  whole request with `scenarios/photo-scan/request.json` and serving a
  recording with one value replaced through `PhotoScanStubs.answers(body)`; the
  use cases `ScanPhotos` and `CheckPhotoScanEnabled` take it as a nullable
  constructor parameter, since `PhotoScanConfig`'s bean answers null
  without a key and Spring injects that null. `ScanPhotos` also takes
  `EditionRepository`, `SeriesRepository` and `CoverLookup`, answers `Held`
  for an ISBN read that Libris holds, its `HeldPreview` from `heldPreviewOf`,
  in `bibliography.application.lookup.HeldPreviewReads.kt`, the read
  `LookupEditionByIsbn` shares, and otherwise `Scanned` with the
  `coverCandidate` `CoverLookup` offers for the ISBN read (none asked
  without one; `CoverLookupAnswering(null)` in the tests that need none); `ScanPhotosForReader`, in
  `library.application.photoscan`, adds the reader's copies and the readers'
  view as `PhotoScan`, and is what `PhotoScanController` and
  `ApiContractTest` call, its stubs taking
  `ReaderId(eq(CONTRACTEER.id.value) ?: …)` before `photosReading(...)`; the fake
  `PhotoScanServiceAnswering`, in `bibliography.fixture`, records the photo
  lists `asked`, and `MURENA_14_SCANNED` beside it serves the use-case tests
  and `ApiContractTest`. A refusal of the photos (`NoPhoto`,
  `TooManyPhotos`, `PhotoTooLarge` past 3,000,000 bytes, `NotAJpeg` for
  bytes not opening with `FF D8 FF`) is a result of `ScanPhotos`, checked
  after `NoPhotoScan`: a Libris with no key answers the not-found problem
  whatever the photos (spec S14), which a refusal checked at the edge
  breaks (T270's review), and the contract's example photos (`held`,
  `scanned`) are texts no JPEG check at the edge would let through.
- A data class with a private constructor fails `compileKotlin` under
  warnings as errors (*Non-public primary constructor is exposed via the
  generated 'copy()'*) unless it carries `@ConsistentCopyVisibility`, which
  makes `copy` private too (Kotlin 2.3.21, `ScannedPreview`, T272).
- The JDK `HttpClient` asks a plain `http://` server for an HTTP/2 upgrade;
  WireMock 3.13 answers a POST with a body sent so with `RST_STREAM: Stream
  cancelled`, while a GET goes through. `AnthropicPhotoScanService` builds
  its client with `sourceRestClient(url, timeout, HTTP_1_1)`; a new POST to
  a stubbed server does the same (T272, 2026-12-26).
- `deploy/compose.yaml` repeats the defaults of `application.yaml` for
  `LIBRIS_PHOTO_SCAN_MODEL` and `LIBRIS_PHOTO_SCAN_TIMEOUT`: Spring takes a
  placeholder's default only when the variable is absent, so an empty
  compose default (`:-`) would bind an empty model. The two change together.
- `@RequestParam("photos")` without `required = false` makes Spring answer a
  request with no part `photos` itself, Boot's plain `400` with no problem
  body (`MissingServletRequestPartException`): `PhotoScanController` takes a
  nullable list read as empty, so no photo reaches `ScanPhotos` (T271).
- Spring's multipart defaults, 1 MB a part and 10 MB a request, refuse a
  photo of the contract and a request of four before any controller, and
  `ProblemAdvice` answers that `MultipartException` as the validation
  problem with no `errors`. `application.yaml` sets
  `spring.servlet.multipart.max-file-size` and `max-request-size` to `13MB`
  (13 × 1024 × 1024 bytes), so four parts of 3,000,000 bytes reach
  `ScanPhotos` (measured with a learning web-slice test, T271, 2026-12-26).
- The scenario DSL's `MultipartBodyBuilder` (`Libris.postPhotos`) needs
  Reactive Streams on the class path, which the servlet stack does not
  bring: `testRuntimeOnly("org.reactivestreams:reactive-streams")` in
  `build.gradle.kts`; without it a photo scan scenario throws
  `NoClassDefFoundError: org/reactivestreams/Publisher`. A `ByteArray` has
  no content equality, so `ApiContractTest` stubs `scanPhotosForReader` with
  `argThat<List<ByteArray>> { … } ?: emptyList()` on the parts' text,
  `photosReading("one", "two", …)` (T270, 2026-12-26). `postPhotos` sends
  every part as `image/jpeg` named `photo.jpg`, a WebP included, so no
  part's `Content-Type` tells a JPEG.
- `LookupAnswering`, in `bibliography.fixture`, records the ISBNs it was asked
  and answers them as `asked`, so a case proves a source was never called with
  `source.asked shouldBe emptyList()`.
- A value class cannot be the type of a `vararg` (`Prohibited vararg
  parameter type 'TagName'`): a helper taking several takes a `List` (T213).
- kotest's `shouldBeInstanceOf<T>()`, from `io.kotest.matchers.types`, answers
  the value narrowed to `T`: a case asserting one field of a result variant
  chains onto it and needs no cast.
- The catalogue order is the PostgreSQL collation `ignoring_case_and_accents`
  (ICU `und-u-ks-level1`, nondeterministic, created by `V005`): it ignores
  case and accents but not spaces and hyphens, so `One piece` sorts before
  `Onepiece`. Names equal under it fall to the next key, never to byte order,
  which is why the keyset of `JdbcCatalogueEditions` ends on the id. A
  `COLLATE` on a column of the `ranked` CTE carries into its `ORDER BY` and
  its comparisons. `SELECT DISTINCT` requires every `ORDER BY` expression
  in its select list (`for SELECT DISTINCT, ORDER BY expressions must
  appear in select list`), collation or not; a semi-join (`EXISTS`) keeps
  an edition once without widening the answer.
- In Kotlin, the library folds a name through one `internal` `folded`, in
  `library/domain/NameFolding.kt`, used by `BookshelfName.isSameAs` and by
  `TagNames.of`, `TagName`'s `equals` staying exact (T216, T235);
  the bibliography has an `internal` `folded` of its own, in
  `bibliography/domain/NameFolding.kt`, used by `Contributions.of` for the
  authors' names and by `SeriesEntry.isNamed`, the same without `œ`/`æ` and
  with the spaces at the ends dropped (`trim(' ')`, as `BTRIM` drops the
  space and leaves a tab).
  Both leave `Ø` whole where the index matches it (see the name-row item).
  `BookshelfName` is not
  `Comparable` and its `equals` stays exact. No Kotlin code sorts a list
  the screen shows. The folding: `Normalizer` NFD, the `\p{Mn}`
  marks dropped, `lowercase()`, then `œ` and `æ` spelt `oe` and `ae`,
  compared as a plain `String`, so spaces and hyphens still count (`À lire`
  is not `Alire`). It is not the catalogue's collation: NFD leaves letters
  with a stroke whole (`Ø`, `Ł`), so `Øre` is not `Ore`, where
  `ignoring_case_and_accents` would match them (measured both, 2026-10-11).
  `java.text.Collator` at `PRIMARY` (French or root locale) ignores spaces:
  it answers `0` for `One piece` against `Onepiece` (measured on JDK 25,
  2026-10-11), which is why it was set aside.
- `Contributions` holds a `Set`: it is equal whatever the order it was
  given, and iterates in no promised order. A kotest collection matcher
  takes `contributions.toList()`, since `Contributions` is an `Iterable`,
  not a `Collection`. The scenario DSL's `Card.contributions` is a `Set`,
  equal whatever the answer's order: a scenario compares it with `setOf(…)`,
  or maps it to a list first and compares with
  `shouldContainExactlyInAnyOrder`.
- A row comparison `(a, b) > (c, d)` with a nullable member answers `NULL`
  when it meets one: the keyset of `JdbcCatalogueEditions` spells the
  nullable tome out (`IS NULL`, `IS NOT DISTINCT FROM`) instead.
- `JdbcCatalogueEditions.findFirstOfEachSeries`'s semi-join is planned as a
  `HashAggregate` on `copy.edition_id`, so before the sort the rows come in
  the hash order of their ids, not in the order inserted, and with the few
  rows of a slice case the sort happened to keep that order among equal
  keys (PostgreSQL promises no stable sort): a case whose red needs a
  missing key to pick the wrong edition fixes the ids (`LESSER_TWIN` came
  out before `GREATER_TWIN`), or it passes or fails by the draw of fresh
  ones (measured 2026-10-15).
- `JdbcCatalogueEditions` builds a page's statement at each call, from
  `const` parts, by `pageAmong`, `isbnPageAmong` or `wordsPageAmong`, each
  given the clauses `narrowingTo` writes for the `CatalogueFilter`: the
  tag's, the bookshelf's, both or none; `pageOf` binds `tag` and
  `bookshelfId` whether the statement names them or not. The fake is
  `CatalogueEditionsAnswering`, its `asked` and `searched` holding the
  filter (T336). A `const` string template cannot reference a `const`
  declared below it (`Variable 'RANKED' must be initialized`): the parts sit
  above their users. `IN_CATALOGUE_ORDER` names its columns unqualified, so
  it orders the words' derived table too; `tag_name` joined in the outer
  `FROM` makes its bare `name` and `id` ambiguous, so the tag narrows with
  an `EXISTS` (`CARRYING_TAG`, T217), which compares with the unique index's
  expression, `BTRIM(tag_name.name) COLLATE ignoring_case_and_accents =
  :tag`. The bookshelf narrows with an `EXISTS` too (`ON_BOOKSHELF`), which
  checks the reader's membership of that bookshelf itself: `HELD_BY_READER`
  beside it is met by a copy on any bookshelf of theirs (T335). The near
  branch compares with the trigram index's very expression,
  `WITHOUT_ACCENTS(ranked.search_text || ' ' || COALESCE(ranked.tag_text,
  ''))`, and its `NOT EXISTS (SELECT FROM ranked …)` hides the outer
  `ranked` on purpose: near is decided on the reader's whole catalogue as
  the filter narrows it, whatever `after`, in one `InitPlan`; a CTE of the
  found ids joined back re-scans every edition and copy, 11–22 ms against
  7–10 on 10 000 editions (measured 2026-11-12). The filter's narrowing, tag
  and bookshelf alike, goes in both branches and in that `NOT EXISTS` (T218,
  T336). The query's text never goes to `TO_TSQUERY`, whose syntax `&`, `!`,
  `:` and parentheses break (`syntax error in tsquery`): the `tsquery` is
  built from the lexemes of `TO_TSVECTOR`, each `QUOTE_LITERAL(lexeme) ||
  ':*'`. A lexeme of digits alone is cast to `numeric`, inside a `CASE` so
  no other lexeme is cast: `integer` overflows on twelve digits, `bigint` on
  24, a `500`. A query of no word gives `NULL`, which matches nothing.
- `edition.search_text` (`V016`, `NOT NULL`) is written by
  `JdbcEditionRepository`'s `INSERT_EDITION` and `UPDATE_EDITION`, through
  the `const` part `SEARCH_TEXT` above them both, from the title, the
  subtitle, the name of the series its `series_id` names, read in the
  statement, and the contributions' names, the parameter `authorNames`
  that `write` sets. A respelled author or series is not rewritten into
  its other editions' text: a respell changes only what the search
  configuration ignores. A raw `INSERT INTO edition` in a test must give
  it.
- `edition.search_vector` is generated from `search_text || ' ' ||
  COALESCE(tag_text, '')` (`V023`) and, for an edition with a tome, one lexeme `#` then the number (`'#2'`), through
  `ARRAY_TO_TSVECTOR`, which refuses a `NULL` element, hence the `CASE`.
  `V016` created it, `V017` and `V023` changed it with `ALTER COLUMN … SET
  EXPRESSION`, which rewrites every row and rebuilds the GIN index. The
  parser drops a typed `#` (`#2` reads `'2'`), so only the words' clause
  reaches that token. Right after a bulk write, the GIN index's pending
  list makes the planner scan `edition` instead: on 10 000 editions, 243
  pending pages gave a `Seq Scan`, and `SELECT
  gin_clean_pending_list('edition_search_vector')` (or autovacuum) gave the
  `Bitmap Index Scan` back, so a timing taken just after seeding measures
  the scan (2026-11-12).
- Flyway 12.4's clean drops no text search configuration, but drops each
  extension the user owns with `CASCADE`, which takes the configuration
  built on `unaccent`'s dictionary and the generated column using it, so
  `V016` re-runs on every cleaned schema. A configuration depending on no
  extension (a plain `COPY = simple`) survives the clean, and the next
  migration fails on `duplicate key value violates unique constraint
  "pg_ts_config_cfgname_index"`; drop it by hand through `jshell` (seen
  2026-11-11).
- PostgreSQL's default parser reads a word of letters as `word`
  (`asciiword` when ASCII alone) and a word joining letters and digits as
  `numword` (`Pokémon2`, `Été85`), hyphenated ones as `hword`/`numhword`
  with their parts `hword_part`/`hword_numpart`/`hword_asciipart`, a word
  of letters, digits and a dot as `file` (`Café2.1`) and an address as
  `email` (`été2@x.fr`); a mapping that leaves out a type keeps that
  type's accents, so `words_ignoring_case_and_accents` puts all nineteen
  types `simple` maps through `unaccent, simple`, `unaccent` handing a
  token without accents to `simple` as it is. `ts_debug`'s `lexemes` shows
  `unaccent`'s output alone (`Café` reads `{Cafe}`); `TO_TSVECTOR` is the
  truth (`'cafe'`). A query's word that is a prefix of the whole
  hyphenated word also matches it, so a case proving `hword_numpart` puts
  the digits in a part after the first (probed 2026-11-11). A word of
  digits reads as `uint` whatever its length (twelve digits,
  `978201210134`, or 24) and keeps its leading zeros (`02`); `n°2` reads
  `n` and `2` (probed 2026-11-11).
- `placing` is a reserved word of PostgreSQL: as a table alias it is a
  syntax error (`syntax error at or near "placing"`).
- A generated column and an index expression take only `IMMUTABLE`
  functions. `unaccent()` is `STABLE`, so a trigram index over unaccented
  text calls it through an `IMMUTABLE` wrapper function; `concat_ws` is
  `STABLE` too, so a generated column joins its texts with `||`.
  `to_tsvector` with its configuration given as a `regconfig` is accepted
  in a generated column, and so is `'#' || volume_number`, although
  `textanycat` is `STABLE`: a SQL function, inlined before the check
  (probed 2026-11-12). `edition.search_text` cannot be one: it carries
  the series' and the authors' names, held in other tables. Probed during
  the search grill, 2026-11-11. `V018`'s wrapper is `without_accents(text)`,
  whose body is SQL-standard, `RETURN UNACCENT('unaccent', $1)`: on
  PostgreSQL 18 an index build runs with `search_path` restricted to
  `pg_catalog, pg_temp`, so a wrapper with a quoted `AS $$ … $$` body
  fails `CREATE INDEX` (`function unaccent(unknown, text) does not
  exist`), while a SQL-standard body binds `unaccent` and its dictionary at
  creation and depends on the extension, so Flyway's clean drops it with
  `unaccent`'s cascade (probed 2026-11-12). A quoted body with `SET
  search_path` is not inlined, so the index's expression would not match
  the clause's.
- `<%` is pg_trgm's word similarity (the query against the nearest extent
  of the text) at `pg_trgm.word_similarity_threshold`, 0.6 by default;
  Libris sets no threshold. Both sides go through `WITHOUT_ACCENTS`:
  *asterik* to the *Astérix* texts is 0.75, 0.375 with the accents kept.
  The slice cases answering none nearest to the threshold are *one piece
  tome 2* (0.588) and *serpe loup* (0.545): a fixture or a threshold that
  moves them past 0.6 turns them near. `V023` built
  `edition_search_trigrams` again over `WITHOUT_ACCENTS(search_text || ' '
  || COALESCE(tag_text, ''))`, and the plan names it (`Index Cond:
  (without_accents(((search_text || ' '::text) || COALESCE(tag_text,
  ''::text))) %> …)`) with `SET enable_seqscan = off` (2026-12-11).
- The full text search never matches an ISBN typed with its hyphens. A
  query that reads as a whole ISBN, `Isbn.of` answering one (hyphens and
  spaces dropped, an ISBN-10 converted), is answered from `isbn13` alone,
  never from `search_vector`. Probed during the search grill, 2026-11-11.
