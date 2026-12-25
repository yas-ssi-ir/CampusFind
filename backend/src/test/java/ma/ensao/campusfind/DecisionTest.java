package ma.ensao.campusfind;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.concurrent.*;
import ma.ensao.campusfind.dto.Contrat.Decision;
import ma.ensao.campusfind.service.DecisionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

class DecisionTest extends BaseIntegration {

  @Autowired
  DecisionService service;

  @Autowired
  PlatformTransactionManager tx;

  @Test
  void deuxAppelsEnParallele() throws Exception {
    concurrence();
    var barriere = new CyclicBarrier(2);
    try (var pool = Executors.newFixedThreadPool(2)) {
      java.util.List<Future<Integer>> resultats = new java.util.ArrayList<>();
      for (int id : new int[] { 2, 3 })
        resultats.add(
          pool.submit(() -> {
            barriere.await(10, TimeUnit.SECONDS);
            return decision(A, id, "ACCEPTER").andReturn().getResponse().getStatus();
          })
        );
      int[] codes = {
        resultats.getFirst().get(20, TimeUnit.SECONDS),
        resultats.getLast().get(20, TimeUnit.SECONDS),
      };
      java.util.Arrays.sort(codes);
      assertArrayEquals(new int[] { 200, 409 }, codes);
    }
    assertEquals(1, nombre("SELECT COUNT(*) FROM reclamations WHERE statut='ACCEPTEE'"));
    assertEquals(1, nombre("SELECT COUNT(*) FROM reclamations WHERE statut='REFUSEE'"));
    assertEquals("RESERVE", scalaire("SELECT statut FROM annonces"));
    assertEquals(1, nombre("SELECT COUNT(*) FROM restitutions"));
  }

  @Test
  void refusEtTiers() throws Exception {
    concurrence();
    decision(B, 3, "ACCEPTER").andExpect(status().isForbidden());
    decision(A, 2, "REFUSER").andExpect(jsonPath("$.statut").value("REFUSEE"));
    assertEquals("DISPONIBLE", scalaire("SELECT statut FROM annonces"));
    assertEquals("EN_ATTENTE", scalaire("SELECT statut FROM reclamations WHERE id=3"));
  }

  @Test
  void contraintesMysql() {
    concurrence();
    assertThrows(DataIntegrityViolationException.class, () ->
      db.update("UPDATE annonces SET lieu_id=999999")
    );
    assertThrows(DataIntegrityViolationException.class, () ->
      db.update("UPDATE reclamations SET demandeur_id=2 WHERE id=3")
    );
    db.update("UPDATE reclamations SET statut='ACCEPTEE',date_decision=UTC_TIMESTAMP() WHERE id=2");
    assertThrows(DataIntegrityViolationException.class, () ->
      db.update("UPDATE reclamations SET statut='ACCEPTEE',date_decision=UTC_TIMESTAMP() WHERE id=3")
    );
  }

  @Test
  @WithMockUser(username = A)
  void panneApresEcriture() {
    concurrence();
    var transaction = new TransactionTemplate(tx);
    assertThrows(IllegalStateException.class, () ->
      transaction.executeWithoutResult(s -> {
        service.decider(2, new Decision("ACCEPTER"));
        assertEquals(1, nombre("SELECT COUNT(*) FROM restitutions"));
        throw new IllegalStateException("Panne simulée avant commit");
      })
    );
    assertEquals(0, nombre("SELECT COUNT(*) FROM restitutions"));
    assertEquals(2, nombre("SELECT COUNT(*) FROM reclamations WHERE statut='EN_ATTENTE'"));
    assertEquals("DISPONIBLE", scalaire("SELECT statut FROM annonces"));
  }
}
