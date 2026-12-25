package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;

class StatistiqueTest extends BaseIntegration {

  @Test
  void sansTrouvaille() throws Exception {
    voir(A, "/statistiques")
      .andExpect(jsonPath("$.total").value(0))
      .andExpect(jsonPath("$.taux").value(org.hamcrest.Matchers.nullValue()));
    objet(1, "Sac", "PERDU", 1);
    voir(A, "/statistiques")
      .andExpect(jsonPath("$.perdus").value(1))
      .andExpect(jsonPath("$.taux").value(org.hamcrest.Matchers.nullValue()));
  }

  @Test
  void comptesDistincts() throws Exception {
    concurrence();
    objet(2, "Clés", "TROUVE", 1);
    objet(3, "Classeur", "PERDU", 2);
    db.update("UPDATE annonces SET statut='RESTITUE' WHERE id=2");
    voir(A, "/statistiques").andExpect(jsonPath("$.enAttente").value(2));
    decision(A, 2, "ACCEPTER").andExpect(status().isOk());
    voir(A, "/statistiques")
      .andExpect(jsonPath("$.total").value(3))
      .andExpect(jsonPath("$.trouves").value(2))
      .andExpect(jsonPath("$.restitues").value(1))
      .andExpect(jsonPath("$.taux").value(50.0))
      .andExpect(jsonPath("$.categories[0].effectif").value(3))
      .andExpect(jsonPath("$.lieux[0].effectif").value(2))
      .andExpect(jsonPath("$.enAttente").value(0));
  }
}
