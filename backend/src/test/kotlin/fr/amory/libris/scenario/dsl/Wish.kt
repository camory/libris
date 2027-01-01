package fr.amory.libris.scenario.dsl

import java.time.Instant

data class Wish(val wishedAt: Instant)

data class ReaderWish(val reader: KnownReader, val wishedAt: Instant)

data class WhoWishes(val myWish: Wish?, val wishes: List<ReaderWish>)

data class WishedEdition(val editionId: String, val myWish: Wish?, val wishes: List<ReaderWish>)

data class WishedBy(
  val id: String,
  val isbn13: String?,
  val title: String,
  val subtitle: String?,
  val contributions: Set<Author>,
  val series: SeriesEntry?,
  val copies: List<Copy>,
  val coverUrl: String?,
  val wishes: List<ReaderWish>) {
  val edition: Edition
    get() = Edition(id, isbn13, title, subtitle, contributions, series, copies, coverUrl)
}

data class Wishes(val readers: List<KnownReader>, val editions: List<WishedBy>)

fun Reader.wishes(edition: Edition): Answer<Wish> =
  libris.put(this, "/api/v1/me/wishes/${edition.id}") { read<Wish>(it) }

fun Reader.wishes(edition: NewEdition): Answer<WishedEdition> =
  libris.post(this, "/api/v1/me/wishes", edition) { read<WishedEdition>(it) }

fun Reader.wishes(edition: NewEditionWithoutIsbn): Answer<WishedEdition> =
  libris.post(this, "/api/v1/me/wishes", edition) { read<WishedEdition>(it) }

fun Reader.hasWished(edition: Edition): Wish =
  wishes(edition).value

fun Reader.hasWished(edition: NewEdition): Edition =
  wishedEditionOf(wishes(edition).value)

fun Reader.hasWished(edition: NewEditionWithoutIsbn): Edition =
  wishedEditionOf(wishes(edition).value)

fun Reader.takesBackWishFor(edition: Edition): Answer<Unit> =
  libris.delete(this, "/api/v1/me/wishes/${edition.id}")

fun Reader.opensWishes(): Answer<Wishes> =
  libris.get(this, "/api/v1/wishes") { read<Wishes>(it) }

fun Reader.wishedEditions(): List<WishedBy> =
  opensWishes().value.editions

fun Reader.whoWishesOnCardOf(isbn: String): WhoWishes =
  libris.get(this, "/api/v1/isbn/$isbn") { read<WhoWishes>(it) }.value

fun Reader.whoWishesOnPageOf(edition: Edition): WhoWishes =
  libris.get(this, "/api/v1/editions/${edition.id}") { read<WhoWishes>(it) }.value

fun Reader.wishFor(edition: Edition): Wish =
  checkNotNull(whoWishesOnPageOf(edition).myWish)

fun Reader.adds(edition: Edition, to: Bookshelf): Answer<AddedCopy> =
  libris.post(this, "/api/v1/bookshelves/${to.id}/editions/${edition.id}/copies") { read<AddedCopy>(it) }

fun Reader.wish(at: Instant) =
  ReaderWish(KnownReader(id, displayName), at)

private fun Reader.wishedEditionOf(wished: WishedEdition): Edition =
  wishedEditions().single { it.id == wished.editionId }.edition
