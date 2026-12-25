package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;

class AnnonceFilterTest extends BaseIntegration {

  void verifier(String suffixe, int n) throws Exception {
    voir(B, "/annonces" + suffixe)
      .andExpect(status().isOk())
      .andExpect(jsonPath("$.length()").value(n));
  }

  @Test
  void troisGourdes() throws Exception {
    objet(1, "Gourde rouge", "TROUVE", 2);
    objet(2, "Gourde grise", "PERDU", 1);
    objet(3, "Gourde verte", "TROUVE", 1);
    verifier("?q=   Gourde   ", 3);
    verifier("?q=gourde&type=TROUVE", 2);
    verifier("?q=gourde&type=TROUVE&lieuId=1", 1);
    verifier("?q=gourde&type=TROUVE&lieuId=1&categorieId=1&date=2025-01-15&statut=DISPONIBLE", 1);
    verifier("?q=perle", 0);
    verifier("", 3);
    verifier("?q=métal", 3);
    verifier("?q=Accessoires", 3);
    verifier("?q=Hall", 1);
    verifier("?q=_", 0);
  }
}
