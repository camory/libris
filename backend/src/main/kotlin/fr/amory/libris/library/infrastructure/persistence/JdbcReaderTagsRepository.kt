package fr.amory.libris.library.infrastructure.persistence

import com.fasterxml.uuid.Generators
import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.ReaderTags
import fr.amory.libris.library.domain.tag.ReaderTagsId
import fr.amory.libris.library.domain.tag.ReaderTagsRepository
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.TagNames
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import java.sql.ResultSet
import java.time.Instant
import java.time.OffsetDateTime
import java.time.ZoneOffset.UTC
import java.util.UUID

private const val INSERT_READER_TAGS =
  """
    INSERT INTO reader_tags (id, reader_id, edition_id, created_at)
    VALUES (:id, :readerId, :editionId, :createdAt)
    """

private const val FIND_OR_INSERT_TAG_NAME =
  """
    INSERT INTO tag_name (id, name) VALUES (:id, :name)
    ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
    RETURNING id
    """

private const val INSERT_TAG =
  """
    INSERT INTO tag (reader_tags_id, tag_name_id)
    VALUES (:readerTagsId, :tagNameId)
    """

private const val DELETE_TAGS =
  """
    DELETE FROM tag
    WHERE tag.reader_tags_id = :readerTagsId
    """

private const val READER_TAGS_WITH_NAMES =
  """
    SELECT reader_tags.id, reader_tags.reader_id, reader_tags.edition_id, reader_tags.created_at, tag_name.name
    FROM reader_tags
    JOIN tag ON tag.reader_tags_id = reader_tags.id
    JOIN tag_name ON tag_name.id = tag.tag_name_id
    """

private const val FIND_READER_TAGS_BY_READER_AND_EDITION =
  """
    $READER_TAGS_WITH_NAMES
    WHERE reader_tags.reader_id = :readerId
      AND reader_tags.edition_id = :editionId
    """

private const val FIND_READER_TAGS_BY_EDITION =
  """
    $READER_TAGS_WITH_NAMES
    WHERE reader_tags.edition_id = :editionId
    """

private const val FIND_READER_TAGS_BY_READER =
  """
    $READER_TAGS_WITH_NAMES
    WHERE reader_tags.reader_id = :readerId
    """

private const val FIND_READER_TAGS_BY_EDITIONS =
  """
    $READER_TAGS_WITH_NAMES
    WHERE reader_tags.edition_id IN (:editionIds)
    """

private const val DELETE_READER_TAGS =
  """
    DELETE FROM reader_tags
    WHERE reader_tags.id = :id
    """

private class ReaderTagsRow(
  val id: ReaderTagsId,
  val readerId: ReaderId,
  val editionId: EditionId,
  val createdAt: Instant,
  val name: TagName)

@Repository
class JdbcReaderTagsRepository(private val jdbcClient: JdbcClient) : ReaderTagsRepository {
  private val uuids = Generators.timeBasedEpochGenerator()

  override fun insert(readerTags: ReaderTags): ReaderTags {
    jdbcClient
      .sql(INSERT_READER_TAGS)
      .param("id", readerTags.id.value)
      .param("readerId", readerTags.readerId.value)
      .param("editionId", readerTags.editionId.value)
      .param("createdAt", readerTags.createdAt.atOffset(UTC))
      .update()
    insertTags(readerTags)
    return readerTags
  }

  override fun update(readerTags: ReaderTags): ReaderTags {
    jdbcClient
      .sql(DELETE_TAGS)
      .param("readerTagsId", readerTags.id.value)
      .update()
    insertTags(readerTags)
    return readerTags
  }

  private fun insertTags(readerTags: ReaderTags) {
    readerTags.names.forEach { name ->
      jdbcClient
        .sql(INSERT_TAG)
        .param("readerTagsId", readerTags.id.value)
        .param("tagNameId", tagNameIdOf(name))
        .update()
    }
  }

  private fun tagNameIdOf(name: TagName): UUID =
    jdbcClient
      .sql(FIND_OR_INSERT_TAG_NAME)
      .param("id", uuids.generate())
      .param("name", name.value)
      .query(UUID::class.java)
      .single()

  override fun findByReaderAndEdition(readerId: ReaderId, editionId: EditionId): ReaderTags? =
    jdbcClient
      .sql(FIND_READER_TAGS_BY_READER_AND_EDITION)
      .param("readerId", readerId.value)
      .param("editionId", editionId.value)
      .query { rs, _ -> rowOf(rs) }
      .list()
      .takeIf { it.isNotEmpty() }
      ?.let { readerTagsOf(it) }

  override fun findByEditionId(editionId: EditionId): List<ReaderTags> =
    jdbcClient
      .sql(FIND_READER_TAGS_BY_EDITION)
      .param("editionId", editionId.value)
      .query { rs, _ -> rowOf(rs) }
      .list()
      .let { allReaderTagsOf(it) }

  override fun findByReaderId(readerId: ReaderId): List<ReaderTags> =
    jdbcClient
      .sql(FIND_READER_TAGS_BY_READER)
      .param("readerId", readerId.value)
      .query { rs, _ -> rowOf(rs) }
      .list()
      .let { allReaderTagsOf(it) }

  override fun findByEditionIds(editionIds: List<EditionId>): List<ReaderTags> =
    if (editionIds.isEmpty()) {
      emptyList()
    } else {
      jdbcClient
        .sql(FIND_READER_TAGS_BY_EDITIONS)
        .param("editionIds", editionIds.map { it.value })
        .query { rs, _ -> rowOf(rs) }
        .list()
        .let { allReaderTagsOf(it) }
    }

  override fun delete(id: ReaderTagsId) {
    jdbcClient
      .sql(DELETE_READER_TAGS)
      .param("id", id.value)
      .update()
  }
}

private fun rowOf(rs: ResultSet): ReaderTagsRow =
  ReaderTagsRow(
    id = ReaderTagsId(rs.getObject("id", UUID::class.java)),
    readerId = ReaderId(rs.getObject("reader_id", UUID::class.java)),
    editionId = EditionId(rs.getObject("edition_id", UUID::class.java)),
    createdAt = rs.getObject("created_at", OffsetDateTime::class.java).toInstant(),
    name = TagName(rs.getString("name")),
  )

private fun allReaderTagsOf(rows: List<ReaderTagsRow>): List<ReaderTags> =
  rows
    .groupBy { it.id }
    .values
    .mapNotNull { readerTagsOf(it) }

private fun readerTagsOf(rows: List<ReaderTagsRow>): ReaderTags? =
  rows.first().let { row ->
    TagNames.of(rows.map { it.name })?.let { ReaderTags(row.id, row.readerId, row.editionId, it, row.createdAt) }
  }
