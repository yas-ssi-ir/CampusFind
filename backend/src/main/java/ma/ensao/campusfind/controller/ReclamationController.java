package ma.ensao.campusfind.controller;

import jakarta.validation.Valid;
import java.util.List;
import ma.ensao.campusfind.dto.Contrat.*;
import ma.ensao.campusfind.service.*;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ReclamationController {

  private final ReclamationService service;
  private final DecisionService decisions;

  public ReclamationController(ReclamationService service, DecisionService decisions) {
    this.service = service;
    this.decisions = decisions;
  }

  @PostMapping("/annonces/{id}/reclamations")
  @ResponseStatus(HttpStatus.CREATED)
  public Numero deposer(@PathVariable long id, @Valid @ModelAttribute Depot depot) {
    return service.deposer(id, depot);
  }

  @GetMapping("/me/reclamations")
  public List<Demande> envoyees() {
    return service.liste(false);
  }

  @GetMapping("/reclamations/recues")
  public List<Demande> recues() {
    return service.liste(true);
  }

  @GetMapping("/reclamations/{id}/preuve")
  public ResponseEntity<FileSystemResource> preuve(@PathVariable long id) {
    return service.preuve(id);
  }

  @PatchMapping("/reclamations/{id}/decision")
  public Resultat decider(@PathVariable long id, @Valid @RequestBody Decision choix) {
    return decisions.decider(id, choix);
  }
}
