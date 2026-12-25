package ma.ensao.campusfind.service;

import java.time.*;

public final class Heure {

  private Heure() {}

  public static final ZoneId MAROC = ZoneId.of("Africa/Casablanca");

  public static LocalDateTime utc() {
    return LocalDateTime.now(ZoneOffset.UTC);
  }

  public static OffsetDateTime locale(LocalDateTime date) {
    return date == null ? null : date.atOffset(ZoneOffset.UTC).atZoneSameInstant(MAROC).toOffsetDateTime();
  }
}
