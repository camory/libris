package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.series.Series
import fr.amory.libris.bibliography.domain.series.SeriesId
import fr.amory.libris.bibliography.domain.series.SeriesRepository
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import java.sql.ResultSet
import java.util.UUID

private const val INSERT_SERIES =
  """
    INSERT INTO series (id, name, kind) VALUES (:id, :name, :kind)
    ON CONFLICT ((BTRIM(name)) COLLATE ignoring_case_and_accents, kind) DO UPDATE
    SET name = CASE WHEN series.id = :ownSeriesId THEN EXCLUDED.name ELSE series.name END
    RETURNING id, name, kind
    """

private const val FIND_SERIES_BY_NAME =
  """
    SELECT series.id, series.name, series.kind FROM series
    WHERE BTRIM(series.name) COLLATE ignoring_case_and_accents = BTRIM(:name)
    """

private const val RESPELL_SERIES =
  """
    UPDATE series SET name = :name
    WHERE BTRIM(series.name) COLLATE ignoring_case_and_accents = BTRIM(:name)
    """

private const val FIND_SERIES_BY_ID =
  "SELECT series.id, series.name, series.kind FROM series WHERE series.id = :id"

private const val FIND_SERIES_BY_IDS =
  "SELECT series.id, series.name, series.kind FROM series WHERE series.id IN (:ids)"

@Repository
class JdbcSeriesRepository(private val jdbcClient: JdbcClient) : SeriesRepository {
  override fun findOrInsert(series: Series): Series =
    respellOrFindOrInsert(series, ownSeriesId = null)

  override fun respellOrFindOrInsert(series: Series, ownSeriesId: SeriesId?): Series =
    jdbcClient
      .sql(INSERT_SERIES)
      .param("id", series.id.value)
      .param("name", series.name)
      .param("kind", series.kind.name)
      .param("ownSeriesId", ownSeriesId?.value)
      .query { rs, _ -> seriesOf(rs) }
      .single()

  override fun findByName(name: String): List<Series> =
    jdbcClient
      .sql(FIND_SERIES_BY_NAME)
      .param("name", name)
      .query { rs, _ -> seriesOf(rs) }
      .list()

  override fun respell(name: String) {
    jdbcClient
      .sql(RESPELL_SERIES)
      .param("name", name)
      .update()
  }

  override fun findById(seriesId: SeriesId): Series? =
    jdbcClient
      .sql(FIND_SERIES_BY_ID)
      .param("id", seriesId.value)
      .query { rs, _ -> seriesOf(rs) }
      .optional()
      .orElse(null)

  override fun findByIds(seriesIds: List<SeriesId>): List<Series> =
    if (seriesIds.isEmpty()) {
      emptyList()
    } else {
      jdbcClient
        .sql(FIND_SERIES_BY_IDS)
        .param("ids", seriesIds.map { it.value })
        .query { rs, _ -> seriesOf(rs) }
        .list()
    }

  private fun seriesOf(rs: ResultSet): Series =
    Series(
      SeriesId(rs.getObject("id", UUID::class.java)),
      rs.getString("name"),
      Kind.valueOf(rs.getString("kind")),
    )
}
