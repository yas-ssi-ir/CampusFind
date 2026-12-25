package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;

class AnnonceLectureTest extends BaseIntegration {

  @Test
  void videDetailEtPrive() throws Exception {
    voir(A, "/annonces").andExpect(content().json("[]"));
    voir(A, "/annonces/123").andExpect(status().isNotFound());
    objet(1, "Calculatrice", "TROUVE", 2);
    voir(A, "/annonces/1").andExpect(jsonPath("$.peutReclamer").value(false));
    voir(B, "/annonces/1")
      .andExpect(jsonPath("$.peutReclamer").value(true))
      .andExpect(jsonPath("$.email").doesNotExist())
      .andExpect(jsonPath("$.auteur").doesNotExist())
      .andExpect(jsonPath("$.preuve").doesNotExist());
    voir(B, "/me/annonces").andExpect(content().json("[]"));
    voir(A, "/me/annonces").andExpect(jsonPath("$[0].nom").value("Calculatrice"));
  }
}
