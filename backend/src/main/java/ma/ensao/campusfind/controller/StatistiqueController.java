package ma.ensao.campusfind.controller;

import java.util.Map;
import ma.ensao.campusfind.service.StatistiqueService;
import org.springframework.web.bind.annotation.*;

@RestController
public class StatistiqueController {

  private final StatistiqueService service;

  public StatistiqueController(StatistiqueService service) {
    this.service = service;
  }

  @GetMapping("/api/statistiques")
  public Map<String, Object> tableau() {
    return service.tableau();
  }
}
