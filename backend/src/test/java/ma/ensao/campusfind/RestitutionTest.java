package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

class RestitutionTest extends BaseIntegration {

  ResultActions agir(String qui, String url, String json) throws Exception {
    return mvc.perform(patch(url).with(user(qui)).with(csrf()).contentType("application/json").content(json));
  }

  @Test
  void participantsEtDoubleConfirmation() throws Exception {
    concurrence();
    decision(A, 2, "ACCEPTER").andExpect(status().isOk());
    String base = "/api/restitutions/" + scalaire("SELECT id FROM restitutions") + "/";
    String futur = "{\"lieuId\":2,\"datePrevue\":\"2099-07-04T09:30:00+01:00\"}";
    agir(A, base + "confirmer", "").andExpect(status().isConflict());
    agir(C, base + "planifier", futur).andExpect(status().isForbidden());
    agir(A, base + "planifier", futur.replace("2099", "2000")).andExpect(status().isBadRequest());
    agir(A, base + "planifier", futur).andExpect(status().isNoContent());
    voir(B, "/restitutions").andExpect(jsonPath("$[0].lieu").value("Hall A"));
    voir(C, "/restitutions").andExpect(content().json("[]"));
    agir(B, base + "confirmer", "").andExpect(status().isForbidden());
    agir(A, base + "confirmer", "").andExpect(status().isNoContent());
    String date = scalaire("SELECT date_effective FROM restitutions");
    assertNotNull(date);
    agir(A, base + "confirmer", "").andExpect(status().isConflict());
    assertEquals(date, scalaire("SELECT date_effective FROM restitutions"));
    assertEquals("RESTITUE", scalaire("SELECT statut FROM annonces"));
    mvc
      .perform(
        multipart("/api/annonces/1/reclamations")
          .with(user(C))
          .with(csrf())
          .param("message", "Objet")
          .param("justification", "Détail")
      )
      .andExpect(status().isConflict());
  }
}
