package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.wish.Wish
import fr.amory.libris.library.domain.wish.WishId
import fr.amory.libris.library.domain.wish.WishRepository
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import java.sql.ResultSet
import java.time.OffsetDateTime
import java.time.ZoneOffset.UTC
import java.util.UUID

private const val FIND_OR_INSERT_WISH =
  """
    INSERT INTO wish (id, reader_id, edition_id, wished_at)
    VALUES (:id, :readerId, :editionId, :wishedAt)
    ON CONFLICT (reader_id, edition_id) DO UPDATE
    SET wished_at = wish.wished_at
    RETURNING id, reader_id, edition_id, wished_at
    """

private const val FIND_WISH_BY_READER_AND_EDITION =
  """
    SELECT wish.id, wish.reader_id, wish.edition_id, wish.wished_at
    FROM wish
    WHERE wish.reader_id = :readerId
      AND wish.edition_id = :editionId
    """

private const val FIND_WISHES_BY_READER =
  """
    SELECT wish.id, wish.reader_id, wish.edition_id, wish.wished_at
    FROM wish
    WHERE wish.reader_id = :readerId
    """

private const val FIND_WISHES_BY_READERS =
  """
    SELECT wish.id, wish.reader_id, wish.edition_id, wish.wished_at
    FROM wish
    WHERE wish.reader_id IN (:readerIds)
    """

private const val FIND_WISHES_BY_EDITION =
  """
    SELECT wish.id, wish.reader_id, wish.edition_id, wish.wished_at
    FROM wish
    WHERE wish.edition_id = :editionId
    """

private const val DELETE_WISH =
  """
    DELETE FROM wish
    WHERE wish.id = :id
    """

@Repository
class JdbcWishRepository(private val jdbcClient: JdbcClient) : WishRepository {
  override fun findOrInsert(wish: Wish): Wish =
    jdbcClient
      .sql(FIND_OR_INSERT_WISH)
      .param("id", wish.id.value)
      .param("readerId", wish.readerId.value)
      .param("editionId", wish.editionId.value)
      .param("wishedAt", wish.wishedAt.atOffset(UTC))
      .query { rs, _ -> wishOf(rs) }
      .single()

  override fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): Wish? =
    jdbcClient
      .sql(FIND_WISH_BY_READER_AND_EDITION)
      .param("readerId", readerId.value)
      .param("editionId", editionId.value)
      .query { rs, _ -> wishOf(rs) }
      .optional()
      .orElse(null)

  override fun findByReader(readerId: ReaderId): List<Wish> =
    jdbcClient
      .sql(FIND_WISHES_BY_READER)
      .param("readerId", readerId.value)
      .query { rs, _ -> wishOf(rs) }
      .list()

  override fun findByReaderIds(readerIds: List<ReaderId>): List<Wish> =
    if (readerIds.isEmpty()) {
      emptyList()
    } else {
      jdbcClient
        .sql(FIND_WISHES_BY_READERS)
        .param("readerIds", readerIds.map { it.value })
        .query { rs, _ -> wishOf(rs) }
        .list()
    }

  override fun findByEditionId(editionId: EditionId): List<Wish> =
    jdbcClient
      .sql(FIND_WISHES_BY_EDITION)
      .param("editionId", editionId.value)
      .query { rs, _ -> wishOf(rs) }
      .list()

  override fun delete(id: WishId) {
    jdbcClient
      .sql(DELETE_WISH)
      .param("id", id.value)
      .update()
  }

  private fun wishOf(rs: ResultSet): Wish =
    Wish(
      id = WishId(rs.getObject("id", UUID::class.java)),
      readerId = ReaderId(rs.getObject("reader_id", UUID::class.java)),
      editionId = EditionId(rs.getObject("edition_id", UUID::class.java)),
      wishedAt = rs.getObject("wished_at", OffsetDateTime::class.java).toInstant(),
    )
}
