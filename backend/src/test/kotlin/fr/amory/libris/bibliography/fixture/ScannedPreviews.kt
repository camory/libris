package fr.amory.libris.bibliography.fixture

import fr.amory.libris.bibliography.domain.Contribution
import fr.amory.libris.bibliography.domain.ContributionRole.ARTIST
import fr.amory.libris.bibliography.domain.ContributionRole.WRITER
import fr.amory.libris.bibliography.domain.Contributions
import fr.amory.libris.bibliography.domain.Kind.BD
import fr.amory.libris.bibliography.domain.Language
import fr.amory.libris.bibliography.domain.cover.CoverSource.INVENTAIRE
import fr.amory.libris.bibliography.domain.lookup.CoverCandidate
import fr.amory.libris.bibliography.domain.photoscan.ScannedPreview

val MURENA_14_SCANNED = ScannedPreview.of(
  isbn = isbnOf("9782505145516"),
  kind = BD,
  title = "À l'ombre de Mithra",
  subtitle = null,
  contributions = Contributions.of(listOf(Contribution("Jean Dufaux", WRITER), Contribution("Jérémy", ARTIST))),
  seriesName = "Murena",
  volumeNumber = 14,
  collection = null,
  publisher = "Dargaud",
  publicationYear = 2026,
  language = Language("fr"),
  summary = null,
)

val MURENA_14_COVER_ON_OFFER =
  CoverCandidate(INVENTAIRE, "https://inventaire.io/img/entities/100x600/34d6e7d9")
