package fr.amory.libris.bibliography.infrastructure.persistence

import fr.amory.libris.bibliography.domain.Kind
import fr.amory.libris.bibliography.domain.series.CarriedSeries
import fr.amory.libris.bibliography.domain.series.SeriesId
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Repository
import java.sql.ResultSet
import java.util.UUID

private const val FIND_ALL_CARRIED_SERIES =
  "SELECT edition.series_id FROM edition WHERE edition.series_id IS NOT NULL"

private const val FIND_KINDS_OF_CARRIED_SERIES =
  "SELECT edition.series_id, edition.kind FROM edition WHERE edition.series_id IS NOT NULL"

@Repository
class JdbcCarriedSeries(private val jdbcClient: JdbcClient) : CarriedSeries {
  override fun findAll(): Set<SeriesId> =
    jdbcClient
      .sql(FIND_ALL_CARRIED_SERIES)
      .query { rs, _ -> seriesIdOf(rs) }
      .set()

  override fun findKinds(): Map<SeriesId, Set<Kind>> =
    jdbcClient
      .sql(FIND_KINDS_OF_CARRIED_SERIES)
      .query { rs, _ -> seriesIdOf(rs) to Kind.valueOf(rs.getString("kind")) }
      .list()
      .groupBy({ (seriesId, _) -> seriesId }, { (_, kind) -> kind })
      .mapValues { (_, kinds) -> kinds.toSet() }

  private fun seriesIdOf(rs: ResultSet): SeriesId =
    SeriesId(rs.getObject("series_id", UUID::class.java))
}
