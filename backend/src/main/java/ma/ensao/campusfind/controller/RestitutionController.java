package ma.ensao.campusfind.controller;

import jakarta.validation.Valid;
import java.util.List;
import ma.ensao.campusfind.dto.Contrat.*;
import ma.ensao.campusfind.service.RestitutionService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/restitutions")
public class RestitutionController {

  private final RestitutionService service;

  public RestitutionController(RestitutionService service) {
    this.service = service;
  }

  @GetMapping
  public List<Remise> liste() {
    return service.liste();
  }

  @PatchMapping("/{id}/planifier")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void planifier(@PathVariable long id, @Valid @RequestBody RendezVous rdv) {
    service.planifier(id, rdv);
  }

  @PatchMapping("/{id}/confirmer")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void confirmer(@PathVariable long id) {
    service.confirmer(id);
  }
}
