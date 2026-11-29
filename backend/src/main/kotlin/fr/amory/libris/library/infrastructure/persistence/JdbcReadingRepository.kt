package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.reading.Rating
import fr.amory.libris.library.domain.reading.Reading
import fr.amory.libris.library.domain.reading.ReadingId
import fr.amory.libris.library.domain.reading.ReadingRepository
import fr.amory.libris.library.domain.reading.ReadingState
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import java.sql.ResultSet
import java.time.OffsetDateTime
import java.time.ZoneOffset.UTC
import java.util.UUID

private const val INSERT_READING =
  """
    INSERT INTO reading (id, reader_id, edition_id, state, rating, created_at, state_set_at)
    VALUES (:id, :readerId, :editionId, :state, :rating, :createdAt, :stateSetAt)
    """

private const val UPDATE_READING =
  """
    UPDATE reading
    SET state = :state, rating = :rating, state_set_at = :stateSetAt
    WHERE reading.id = :id
    """

private const val FIND_READING_BY_READER_AND_EDITION =
  """
    SELECT reading.id, reading.reader_id, reading.edition_id, reading.state, reading.rating, reading.created_at,
      reading.state_set_at
    FROM reading
    WHERE reading.reader_id = :readerId
      AND reading.edition_id = :editionId
    """

private const val FIND_READINGS_BY_EDITION =
  """
    SELECT reading.id, reading.reader_id, reading.edition_id, reading.state, reading.rating, reading.created_at,
      reading.state_set_at
    FROM reading
    WHERE reading.edition_id = :editionId
    """

private const val FIND_READINGS_BY_READER_AND_STATE =
  """
    SELECT reading.id, reading.reader_id, reading.edition_id, reading.state, reading.rating, reading.created_at,
      reading.state_set_at
    FROM reading
    WHERE reading.reader_id = :readerId
      AND reading.state = :state
    """

private const val DELETE_READING =
  """
    DELETE FROM reading
    WHERE reading.id = :id
    """

@Repository
class JdbcReadingRepository(private val jdbcClient: JdbcClient) : ReadingRepository {
  override fun insert(reading: Reading) {
    jdbcClient
      .sql(INSERT_READING)
      .param("id", reading.id.value)
      .param("readerId", reading.readerId.value)
      .param("editionId", reading.editionId.value)
      .param("state", reading.state?.name)
      .param("rating", reading.rating?.value)
      .param("createdAt", reading.createdAt.atOffset(UTC))
      .param("stateSetAt", reading.stateSetAt.atOffset(UTC))
      .update()
  }

  override fun update(reading: Reading) {
    jdbcClient
      .sql(UPDATE_READING)
      .param("id", reading.id.value)
      .param("state", reading.state?.name)
      .param("rating", reading.rating?.value)
      .param("stateSetAt", reading.stateSetAt.atOffset(UTC))
      .update()
  }

  override fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): Reading? =
    jdbcClient
      .sql(FIND_READING_BY_READER_AND_EDITION)
      .param("readerId", readerId.value)
      .param("editionId", editionId.value)
      .query { rs, _ -> readingOf(rs) }
      .optional()
      .orElse(null)

  override fun findByEditionId(editionId: EditionId): List<Reading> =
    jdbcClient
      .sql(FIND_READINGS_BY_EDITION)
      .param("editionId", editionId.value)
      .query { rs, _ -> readingOf(rs) }
      .list()

  override fun findByReaderAndState(readerId: ReaderId, state: ReadingState): List<Reading> =
    jdbcClient
      .sql(FIND_READINGS_BY_READER_AND_STATE)
      .param("readerId", readerId.value)
      .param("state", state.name)
      .query { rs, _ -> readingOf(rs) }
      .list()

  override fun delete(id: ReadingId) {
    jdbcClient
      .sql(DELETE_READING)
      .param("id", id.value)
      .update()
  }

  private fun readingOf(rs: ResultSet): Reading =
    Reading(
      id = ReadingId(rs.getObject("id", UUID::class.java)),
      readerId = ReaderId(rs.getObject("reader_id", UUID::class.java)),
      editionId = EditionId(rs.getObject("edition_id", UUID::class.java)),
      state = rs.getString("state")?.let { ReadingState.valueOf(it) },
      rating = rs.getObject("rating", Int::class.javaObjectType)?.let { Rating(it) },
      createdAt = rs.getObject("created_at", OffsetDateTime::class.java).toInstant(),
      stateSetAt = rs.getObject("state_set_at", OffsetDateTime::class.java).toInstant(),
    )
}
