package fr.amory.libris.library.infrastructure.persistence

import fr.amory.libris.bibliography.domain.edition.EditionId
import fr.amory.libris.library.domain.bookshelf.BookshelfId
import fr.amory.libris.library.domain.copy.CatalogueEditions
import fr.amory.libris.library.domain.copy.CatalogueQuery
import fr.amory.libris.library.domain.copy.EditionIdPage
import fr.amory.libris.library.domain.reader.ReaderId
import fr.amory.libris.library.domain.tag.TagName
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.jdbc.core.simple.JdbcClient.StatementSpec
import org.springframework.stereotype.Repository
import java.util.UUID

private const val RANKED =
  """
    WITH ranked AS NOT MATERIALIZED (
        SELECT edition.id,
               edition.isbn13,
               edition.search_text,
               edition.search_vector,
               edition.tag_text,
               COALESCE(series.name, edition.title) COLLATE ignoring_case_and_accents AS name,
               edition.volume_number,
               edition.title COLLATE ignoring_case_and_accents AS title
        FROM edition
        LEFT JOIN series ON series.id = edition.series_id
    )
    """

private const val HELD_BY_READER =
  """
    EXISTS (
          SELECT FROM copy
          JOIN membership ON membership.bookshelf_id = copy.bookshelf_id
          WHERE copy.edition_id = ranked.id AND membership.reader_id = :readerId
      )
    """

private const val HELD_BY_READER_AFTER =
  """
    $HELD_BY_READER
      AND (CAST(:after AS uuid) IS NULL OR EXISTS (
          SELECT FROM ranked AS place
          WHERE place.id = :after
            AND (ranked.name > place.name
                 OR ranked.name = place.name
                    AND (ranked.volume_number > place.volume_number
                         OR ranked.volume_number IS NULL AND place.volume_number IS NOT NULL
                         OR ranked.volume_number IS NOT DISTINCT FROM place.volume_number
                            AND (ranked.title > place.title
                                 OR ranked.title = place.title AND ranked.id > place.id)))
      ))
    """

private const val CATALOGUE_KEYS = "name, volume_number, title, id"

private const val IN_CATALOGUE_ORDER =
  """
    ORDER BY $CATALOGUE_KEYS
    LIMIT :size
    """

private const val FIND_PAGE =
  """
    $RANKED
    SELECT ranked.id, FALSE AS near
    FROM ranked
    WHERE $HELD_BY_READER_AFTER
    $IN_CATALOGUE_ORDER
    """

private const val CARRYING_TAG =
  """
    EXISTS (
          SELECT FROM reader_tags
          JOIN tag ON tag.reader_tags_id = reader_tags.id
          JOIN tag_name ON tag_name.id = tag.tag_name_id
          WHERE reader_tags.edition_id = ranked.id AND BTRIM(tag_name.name) COLLATE ignoring_case_and_accents = :tag
      )
    """

private const val FIND_PAGE_OF_TAG =
  """
    $RANKED
    SELECT ranked.id, FALSE AS near
    FROM ranked
    WHERE $CARRYING_TAG
      AND $HELD_BY_READER_AFTER
    $IN_CATALOGUE_ORDER
    """

private const val FIND_PAGE_OF_ISBN =
  """
    $RANKED
    SELECT ranked.id, FALSE AS near
    FROM ranked
    WHERE ranked.isbn13 = :isbn13
      AND $HELD_BY_READER_AFTER
    $IN_CATALOGUE_ORDER
    """

private const val FOUND_BY_WORDS =
  """
    ranked.search_vector @@ (
          SELECT CAST(STRING_AGG(
                     CASE WHEN word.lexeme ~ '^[0-9]+$'
                          THEN '(' || QUOTE_LITERAL(word.lexeme) || ':* | '
                               || QUOTE_LITERAL('#' || CAST(CAST(word.lexeme AS numeric) AS text)) || ')'
                          ELSE QUOTE_LITERAL(word.lexeme) || ':*'
                     END,
                     ' & ') AS tsquery)
          FROM UNNEST(TO_TSVECTOR('words_ignoring_case_and_accents', :words)) AS word
      )
    """

private val FIND_PAGE_OF_WORDS = wordsPageAmong("")

private const val FIND_PAGE_OF_ISBN_AMONG_TAG =
  """
    $RANKED
    SELECT ranked.id, FALSE AS near
    FROM ranked
    WHERE ranked.isbn13 = :isbn13
      AND $CARRYING_TAG
      AND $HELD_BY_READER_AFTER
    $IN_CATALOGUE_ORDER
    """

private val FIND_PAGE_OF_WORDS_AMONG_TAG = wordsPageAmong("AND $CARRYING_TAG")

private const val ON_BOOKSHELF =
  """
    EXISTS (
          SELECT FROM copy
          JOIN membership ON membership.bookshelf_id = copy.bookshelf_id
          WHERE copy.edition_id = ranked.id
            AND copy.bookshelf_id = :bookshelfId
            AND membership.reader_id = :readerId
      )
    """

private const val FIND_PAGE_OF_BOOKSHELF =
  """
    $RANKED
    SELECT ranked.id, FALSE AS near
    FROM ranked
    WHERE $ON_BOOKSHELF
      AND $HELD_BY_READER_AFTER
    $IN_CATALOGUE_ORDER
    """

private const val FIND_FIRST_OF_EACH_SERIES =
  """
    SELECT DISTINCT ON (edition.series_id) edition.id
    FROM edition
    WHERE edition.series_id IS NOT NULL
      AND EXISTS (
          SELECT FROM copy
          JOIN membership ON membership.bookshelf_id = copy.bookshelf_id
          WHERE copy.edition_id = edition.id AND membership.reader_id = :readerId
      )
    ORDER BY edition.series_id, edition.volume_number, edition.title COLLATE ignoring_case_and_accents, edition.id
    """

private const val FIND_LATEST =
  """
    $RANKED
    SELECT ranked.id
    FROM ranked
    JOIN (
        SELECT copy.edition_id, MAX(copy.added_at) AS added_at
        FROM copy
        JOIN membership ON membership.bookshelf_id = copy.bookshelf_id
        WHERE membership.reader_id = :readerId
        GROUP BY copy.edition_id
    ) AS latest ON latest.edition_id = ranked.id
    ORDER BY latest.added_at DESC, $CATALOGUE_KEYS
    LIMIT :size
    """

private fun wordsPageAmong(narrowing: String): String =
  """
    $RANKED
    SELECT matched.id, matched.near
    FROM (
        SELECT ranked.id, FALSE AS near, ranked.name, ranked.volume_number, ranked.title
        FROM ranked
        WHERE $FOUND_BY_WORDS
          $narrowing
          AND $HELD_BY_READER_AFTER
        UNION ALL
        SELECT ranked.id, TRUE AS near, ranked.name, ranked.volume_number, ranked.title
        FROM ranked
        WHERE NOT EXISTS (SELECT FROM ranked WHERE $FOUND_BY_WORDS $narrowing AND $HELD_BY_READER)
          AND WITHOUT_ACCENTS(:words) <% WITHOUT_ACCENTS(ranked.search_text || ' ' || COALESCE(ranked.tag_text, ''))
          $narrowing
          AND $HELD_BY_READER_AFTER
    ) AS matched
    $IN_CATALOGUE_ORDER
    """

@Repository
class JdbcCatalogueEditions(private val jdbcClient: JdbcClient) : CatalogueEditions {
  override fun findPage(readerId: ReaderId, after: EditionId?, size: Int): EditionIdPage =
    pageOf(jdbcClient.sql(FIND_PAGE), readerId, after, size)

  override fun findPage(readerId: ReaderId, tag: TagName, after: EditionId?, size: Int): EditionIdPage =
    pageOf(jdbcClient.sql(FIND_PAGE_OF_TAG).param("tag", tag.value), readerId, after, size)

  override fun findPage(readerId: ReaderId, query: CatalogueQuery, after: EditionId?, size: Int): EditionIdPage =
    pageOf(searchOf(query), readerId, after, size)

  override fun findPage(
    readerId: ReaderId,
    tag: TagName,
    query: CatalogueQuery,
    after: EditionId?,
    size: Int): EditionIdPage =
    pageOf(searchAmongOf(query).param("tag", tag.value), readerId, after, size)

  override fun findPage(readerId: ReaderId, bookshelfId: BookshelfId, after: EditionId?, size: Int): EditionIdPage =
    pageOf(jdbcClient.sql(FIND_PAGE_OF_BOOKSHELF).param("bookshelfId", bookshelfId.value), readerId, after, size)

  override fun findFirstOfEachSeries(readerId: ReaderId): Set<EditionId> =
    jdbcClient
      .sql(FIND_FIRST_OF_EACH_SERIES)
      .param("readerId", readerId.value)
      .query { rs, _ -> EditionId(rs.getObject("id", UUID::class.java)) }
      .set()

  override fun findLatest(readerId: ReaderId, size: Int): List<EditionId> =
    jdbcClient
      .sql(FIND_LATEST)
      .param("readerId", readerId.value)
      .param("size", size)
      .query { rs, _ -> EditionId(rs.getObject("id", UUID::class.java)) }
      .list()

  private fun searchOf(query: CatalogueQuery): StatementSpec =
    query.isbn
      ?.let { jdbcClient.sql(FIND_PAGE_OF_ISBN).param("isbn13", it.digits) }
      ?: jdbcClient.sql(FIND_PAGE_OF_WORDS).param("words", query.text)

  private fun searchAmongOf(query: CatalogueQuery): StatementSpec =
    query.isbn
      ?.let { jdbcClient.sql(FIND_PAGE_OF_ISBN_AMONG_TAG).param("isbn13", it.digits) }
      ?: jdbcClient.sql(FIND_PAGE_OF_WORDS_AMONG_TAG).param("words", query.text)

  private fun pageOf(statement: StatementSpec, readerId: ReaderId, after: EditionId?, size: Int): EditionIdPage {
    val following = statement
      .param("readerId", readerId.value)
      .param("after", after?.value)
      .param("size", size + 1)
      .query { rs, _ -> PageRow(EditionId(rs.getObject("id", UUID::class.java)), rs.getBoolean("near")) }
      .list()
    val page = following.take(size)
    return EditionIdPage(
      page.map { it.editionId },
      if (following.size > size) page.last().editionId else null,
      page.any { it.near },
    )
  }
}

private data class PageRow(val editionId: EditionId, val near: Boolean)
