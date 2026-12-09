package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import fr.amory.libris.library.domain.tag.VisibleTagNames
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository

private const val FIND_VISIBLE_TAG_NAMES_BY_READER =
  """
    SELECT DISTINCT tag_name.name
    FROM reader_tags
    JOIN tag ON tag.reader_tags_id = reader_tags.id
    JOIN tag_name ON tag_name.id = tag.tag_name_id
    WHERE reader_tags.reader_id = :readerId
       OR EXISTS (
          SELECT FROM copy
          JOIN membership ON membership.bookshelf_id = copy.bookshelf_id
          WHERE copy.edition_id = reader_tags.edition_id AND membership.reader_id = :readerId
      )
    """

@Repository
class JdbcVisibleTagNames(private val jdbcClient: JdbcClient) : VisibleTagNames {
  override fun findByReader(readerId: ReaderId): List<TagName> =
    jdbcClient
      .sql(FIND_VISIBLE_TAG_NAMES_BY_READER)
      .param("readerId", readerId.value)
      .query { rs, _ -> TagName(rs.getString("name")) }
      .list()
}
