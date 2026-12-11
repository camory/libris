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

private const val LOCK_TAG_NAMES = "LOCK TABLE tag_name IN SHARE ROW EXCLUSIVE MODE"

private const val INSERT_READER_TAGS =
  """
    INSERT INTO reader_tags (id, reader_id, edition_id, created_at)
    VALUES (:id, :readerId, :editionId, :createdAt)
    """

private const val FIND_OR_INSERT_TAG_NAME =
  """
    INSERT INTO tag_name (id, name) VALUES (:id, :name)
    ON CONFLICT ((BTRIM(name)) COLLATE ignoring_case_and_accents) DO UPDATE SET name = tag_name.name
    RETURNING id, name
    """

private const val INSERT_TAG =
  """
    INSERT INTO tag (reader_tags_id, tag_name_id)
    VALUES (:readerTagsId, :tagNameId)
    ON CONFLICT (reader_tags_id, tag_name_id) DO NOTHING
    """

private const val WRITE_TAG_TEXT =
  """
    UPDATE edition
    SET tag_text = (
        SELECT STRING_AGG(DISTINCT tag_name.name, ' ')
        FROM reader_tags
        JOIN tag ON tag.reader_tags_id = reader_tags.id
        JOIN tag_name ON tag_name.id = tag.tag_name_id
        WHERE reader_tags.edition_id = edition.id
    )
    WHERE edition.id = :editionId
    """

private const val DELETE_TAGS =
  """
    DELETE FROM tag
    WHERE tag.reader_tags_id = :readerTagsId
    RETURNING tag.tag_name_id
    """

private const val FORGET_TAG_NAMES =
  """
    DELETE FROM tag_name
    WHERE tag_name.id IN (:ids)
      AND NOT EXISTS (SELECT FROM tag WHERE tag.tag_name_id = tag_name.id)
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

private const val DELETE_READER_TAGS =
  """
    DELETE FROM reader_tags
    WHERE reader_tags.id = :id
    RETURNING reader_tags.edition_id
    """

private class ReaderTagsRow(
  val id: ReaderTagsId,
  val readerId: ReaderId,
  val editionId: EditionId,
  val createdAt: Instant,
  val name: TagName)

private class StoredTagName(val id: UUID, val name: TagName)

@Repository
class JdbcReaderTagsRepository(private val jdbcClient: JdbcClient) : ReaderTagsRepository {
  private val uuids = Generators.timeBasedEpochGenerator()

  override fun insert(readerTags: ReaderTags): ReaderTags {
    jdbcClient
      .sql(LOCK_TAG_NAMES)
      .update()
    jdbcClient
      .sql(INSERT_READER_TAGS)
      .param("id", readerTags.id.value)
      .param("readerId", readerTags.readerId.value)
      .param("editionId", readerTags.editionId.value)
      .param("createdAt", readerTags.createdAt.atOffset(UTC))
      .update()
    return readerTags.copy(names = insertTags(readerTags))
  }

  override fun update(readerTags: ReaderTags): ReaderTags =
    removingTags(readerTags.id) { readerTags.copy(names = insertTags(readerTags)) }

  private fun insertTags(readerTags: ReaderTags): TagNames =
    readerTags.names
      .map { name ->
        val stored = storedNameOf(name)
        jdbcClient
          .sql(INSERT_TAG)
          .param("readerTagsId", readerTags.id.value)
          .param("tagNameId", stored.id)
          .update()
        stored.name
      }
      .let { checkNotNull(TagNames.of(it)) }
      .also {
        jdbcClient
          .sql(WRITE_TAG_TEXT)
          .param("editionId", readerTags.editionId.value)
          .update()
      }

  private fun storedNameOf(name: TagName): StoredTagName =
    jdbcClient
      .sql(FIND_OR_INSERT_TAG_NAME)
      .param("id", uuids.generate())
      .param("name", name.value)
      .query { rs, _ -> StoredTagName(rs.getObject("id", UUID::class.java), TagName(rs.getString("name"))) }
      .single()

  private fun <T> removingTags(readerTagsId: ReaderTagsId, write: () -> T): T {
    jdbcClient
      .sql(LOCK_TAG_NAMES)
      .update()
    val removed = jdbcClient
      .sql(DELETE_TAGS)
      .param("readerTagsId", readerTagsId.value)
      .query { rs, _ -> rs.getObject("tag_name_id", UUID::class.java) }
      .list()
    val written = write()
    if (removed.isNotEmpty()) {
      jdbcClient
        .sql(FORGET_TAG_NAMES)
        .param("ids", removed)
        .update()
    }
    return written
  }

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
      .groupBy { it.id }
      .values
      .mapNotNull { readerTagsOf(it) }

  override fun delete(id: ReaderTagsId) {
    removingTags(id) {
      jdbcClient
        .sql(DELETE_READER_TAGS)
        .param("id", id.value)
        .query { rs, _ -> rs.getObject("edition_id", UUID::class.java) }
        .list()
        .forEach { editionId ->
          jdbcClient
            .sql(WRITE_TAG_TEXT)
            .param("editionId", editionId)
            .update()
        }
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

  private fun readerTagsOf(rows: List<ReaderTagsRow>): ReaderTags? =
    rows.first().let { row ->
      TagNames.of(rows.map { it.name })?.let { ReaderTags(row.id, row.readerId, row.editionId, it, row.createdAt) }
    }
}
