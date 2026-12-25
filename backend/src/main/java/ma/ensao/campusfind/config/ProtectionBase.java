package ma.ensao.campusfind.config;

import java.sql.Connection;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.flyway.FlywayMigrationStrategy;
import org.springframework.context.annotation.*;

@Configuration
public class ProtectionBase {

  @Bean
  FlywayMigrationStrategy migrationSure(@Value("${campus.profile}") String profil) {
    return flyway -> {
      try (Connection c = flyway.getConfiguration().getDataSource().getConnection()) {
        if (
          !("campusfind_" + profil).equals(c.getCatalog()) ||
          !"MySQL".equals(c.getMetaData().getDatabaseProductName())
        ) throw new IllegalStateException("La base MySQL ne correspond pas au profil sélectionné.");
      } catch (java.sql.SQLException e) {
        throw new IllegalStateException("Vérifiez la connexion MySQL.", e);
      }
      flyway.migrate();
    };
  }
}
