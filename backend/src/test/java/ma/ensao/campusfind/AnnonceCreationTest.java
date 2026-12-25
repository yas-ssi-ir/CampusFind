package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.nio.file.*;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

class AnnonceCreationTest extends BaseIntegration {

  private org.springframework.test.web.servlet.ResultActions cree(
    String type,
    String cat,
    String date,
    byte[] image
  ) throws Exception {
    var req = multipart("/api/annonces");
    if (image != null) req.file(new MockMultipartFile("photo", "../nom.jpg", "image/jpeg", image));
    return mvc.perform(
      req
        .with(user(A))
        .with(csrf())
        .param("type", type)
        .param("nom", "Stylo")
        .param("description", "Stylo bleu")
        .param("categorieId", cat)
        .param("lieuId", "1")
        .param("dateEvenement", date)
        .param("auteurId", "3")
        .param("statut", "RESERVE")
    );
  }

  @Test
  void statutImposeEtPhoto() throws Exception {
    cree(
      "TROUVE",
      "1",
      "2024-01-01",
      Files.readAllBytes(Path.of("src/main/resources/demo/F3.jpg"))
    ).andExpect(status().isCreated());
    voir(B, "/annonces/" + scalaire("SELECT id FROM annonces") + "/photo").andExpect(
      content().contentType("image/jpeg")
    );
    assertEquals("DISPONIBLE", scalaire("SELECT statut FROM annonces"));
    assertEquals(1, nombre("SELECT auteur_id FROM annonces"));
    cree("PERDU", "1", "2024-01-01", null).andExpect(status().isCreated());
    assertEquals("EN_RECHERCHE", scalaire("SELECT statut FROM annonces WHERE type='PERDU'"));
  }

  @Test
  void parametresEtFauxJpeg() throws Exception {
    cree("TROUVE", "9999", "2024-01-01", null).andExpect(status().isBadRequest());
    cree("TROUVE", "1", "2999-01-01", null).andExpect(jsonPath("$.champs.dateEvenement").exists());
    cree("PERDU", "1", "2024-01-01", new byte[] { 1, 2, 3 }).andExpect(jsonPath("$.champs.photo").exists());
    cree("AUTRE", "1", "2024-01-01", null).andExpect(status().isBadRequest());
    assertEquals(0, nombre("SELECT COUNT(*) FROM annonces"));
  }

  @org.springframework.beans.factory.annotation.Autowired
  ma.ensao.campusfind.service.FichierService fichiers;

  @org.springframework.beans.factory.annotation.Autowired
  org.springframework.transaction.PlatformTransactionManager tx;

  @Test
  void suppressionApresRollback() throws Exception {
    var transaction = new org.springframework.transaction.support.TransactionTemplate(tx);
    var contenu = Files.readAllBytes(Path.of("src/main/resources/demo/F3.jpg"));
    var image = new MockMultipartFile("photo", "photo.jpg", "image/jpeg", contenu);
    transaction.executeWithoutResult(statut -> {
      var nom = fichiers.deposer(image, false);
      assertTrue(Files.exists(tmp.resolve(nom)));
      statut.setRollbackOnly();
    });
    try (var files = Files.list(tmp)) {
      assertEquals(0, files.count());
    }
  }

  @Test
  void tailleLimiteEtFaussePreuve() throws Exception {
    cree("PERDU", "1", "2024-01-01", new byte[5 * 1024 * 1024 + 1]).andExpect(status().isBadRequest());
    objet(5, "Clés", "TROUVE", 1);
    mvc
      .perform(
        multipart("/api/annonces/5/reclamations")
          .file(
            new MockMultipartFile(
              "preuve",
              "faux.pdf",
              "application/pdf",
              "%PDF-contenu incorrect".getBytes()
            )
          )
          .param("message", "Bonjour")
          .param("justification", "Initiales")
          .with(user(B))
          .with(csrf())
      )
      .andExpect(status().isBadRequest())
      .andExpect(jsonPath("$.champs.preuve").exists());
    assertEquals(0, nombre("SELECT COUNT(*) FROM reclamations"));
  }
}
