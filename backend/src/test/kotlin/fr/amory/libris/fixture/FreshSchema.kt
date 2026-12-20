package fr.amory.libris.fixture

import org.junit.jupiter.api.extension.BeforeEachCallback
import org.junit.jupiter.api.extension.ExtensionContext
import org.springframework.test.context.junit.jupiter.SpringExtension.getApplicationContext
import javax.sql.DataSource

class FreshSchema : BeforeEachCallback {
  override fun beforeEach(context: ExtensionContext) {
    val dataSource = getApplicationContext(context).getBean(DataSource::class.java)
    dataSource.connection.use { connection ->
      connection.createStatement().use { statement ->
        val tables = statement
          .executeQuery(TABLES)
          .use { rows -> generateSequence { if (rows.next()) rows.getString(1) else null }.toList() }
        val names = tables.joinToString { "\"$it\"" }
        if (tables.isNotEmpty()) statement.execute("TRUNCATE $names RESTART IDENTITY CASCADE")
      }
    }
  }
}

private const val TABLES =
  "SELECT tablename FROM pg_tables WHERE schemaname = current_schema() AND tablename <> 'flyway_schema_history'"
