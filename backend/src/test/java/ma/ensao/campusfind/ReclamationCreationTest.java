package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.nio.file.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

class ReclamationCreationTest extends BaseIntegration {

  @Test
  void preuveEtConfidentialite() throws Exception {
    objet(1, "Clés", "TROUVE", 1);
    var pdf = Files.readAllBytes(Path.of("../demo/preuve-B.pdf"));
    mvc
      .perform(
        multipart("/api/annonces/1/reclamations")
          .file(new MockMultipartFile("preuve", "test.pdf", "application/pdf", pdf))
          .param("message", "Bonjour")
          .param("justification", "Détail privé")
          .with(user(B))
          .with(csrf())
      )
      .andExpect(status().isCreated());
    var chemin = "/reclamations/" + scalaire("SELECT id FROM reclamations") + "/preuve";
    voir(A, chemin)
      .andExpect(content().bytes(pdf))
      .andExpect(content().contentType("application/pdf"))
      .andExpect(header().string("Content-Disposition", "attachment; filename=\"preuve.pdf\""))
      .andExpect(header().string("Cache-Control", "no-store"));
    voir(B, chemin).andExpect(content().bytes(pdf));
    voir(C, chemin).andExpect(status().isForbidden());
    voir(C, "/reclamations/recues").andExpect(content().json("[]"));
    voir(B, "/annonces/1").andExpect(jsonPath("$.peutReclamer").value(false));
    mvc.perform(get("/api" + chemin)).andExpect(status().isUnauthorized());
    // Référence fictive absente sur le disque, sans supprimer de fichier.
    db.update("UPDATE reclamations SET preuve_path = ?", java.util.UUID.randomUUID() + ".pdf");
    voir(A, chemin).andExpect(status().isNotFound());
    voir(C, chemin).andExpect(status().isForbidden());
  }

  @Test
  void refusManuelConserveLesAutresDemandes() throws Exception {
    concurrence();
    decision(A, 2, "REFUSER").andExpect(status().isOk());
    decision(A, 2, "REFUSER").andExpect(status().isConflict());
    voir(B, "/me/reclamations").andExpect(jsonPath("$[0].statut").value("REFUSEE"));
    voir(C, "/me/reclamations").andExpect(jsonPath("$[0].statut").value("EN_ATTENTE"));
    voir(B, "/reclamations/2/preuve").andExpect(status().isNotFound());
    assertEquals(0, nombre("SELECT COUNT(*) FROM restitutions"));
    assertEquals("DISPONIBLE", scalaire("SELECT statut FROM annonces"));
    decision(A, 3, "ACCEPTER").andExpect(status().isOk());
    assertEquals(3, nombre("SELECT reclamation_id FROM restitutions"));
  }

  void essai(String qui, int id, int code) throws Exception {
    mvc
      .perform(
        multipart("/api/annonces/" + id + "/reclamations")
          .with(user(qui))
          .with(csrf())
          .param("message", "Je reconnais cet objet")
          .param("justification", "Initiales")
      )
      .andExpect(status().is(code));
  }

  @Test
  void reglesDeDepot() throws Exception {
    concurrence();
    objet(2, "Sac", "PERDU", 1);
    essai(A, 1, 403);
    essai(B, 2, 409);
    essai(B, 1, 409);
    decision(A, 2, "REFUSER").andExpect(status().isOk());
    essai(B, 1, 409);
  }
}
