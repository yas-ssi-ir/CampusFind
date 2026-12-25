package ma.ensao.campusfind.controller;

import jakarta.validation.Valid;
import java.util.List;
import ma.ensao.campusfind.dto.Contrat.*;
import ma.ensao.campusfind.service.AnnonceService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class AnnonceController {

  private final AnnonceService service;

  public AnnonceController(AnnonceService service) {
    this.service = service;
  }

  @PostMapping("/annonces")
  @ResponseStatus(HttpStatus.CREATED)
  public Numero publier(@Valid @ModelAttribute Publication p) {
    return service.publier(p);
  }

  @GetMapping("/annonces")
  public List<Fiche> liste(@ModelAttribute Criteres criteres) {
    return service.recherche(criteres);
  }

  @GetMapping("/annonces/{id}")
  public Fiche detail(@PathVariable long id) {
    return service.detail(id);
  }

  @GetMapping("/annonces/{id}/photo")
  public ResponseEntity<FileSystemResource> photo(@PathVariable long id) {
    return service.photo(id);
  }

  @GetMapping("/me/annonces")
  public List<Fiche> personnelles() {
    return service.personnelles();
  }
}
