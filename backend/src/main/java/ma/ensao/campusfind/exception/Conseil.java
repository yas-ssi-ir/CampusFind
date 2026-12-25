package ma.ensao.campusfind.exception;

import java.util.*;
import ma.ensao.campusfind.dto.Erreur;
import org.springframework.dao.*;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.*;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class Conseil {

  @ExceptionHandler(Probleme.class)
  ResponseEntity<Erreur> probleme(Probleme e) {
    return ResponseEntity.status(e.statut).body(e.erreur);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  ResponseEntity<Erreur> validation(MethodArgumentNotValidException e) {
    Map<String, String> champs = new LinkedHashMap<>();
    e.getFieldErrors().forEach(f ->
      champs.putIfAbsent(f.getField(), f.isBindingFailure() ? "Format invalide." : f.getDefaultMessage())
    );
    return ResponseEntity.badRequest().body(new Erreur("INVALIDE", "Vérifiez les champs indiqués.", champs));
  }

  @ExceptionHandler({ MethodArgumentTypeMismatchException.class, HttpMessageNotReadableException.class })
  ResponseEntity<Erreur> format() {
    return ResponseEntity.badRequest().body(new Erreur("FORMAT", "Paramètre, date ou contenu incorrect."));
  }

  @ExceptionHandler(MultipartException.class)
  ResponseEntity<Erreur> taille() {
    return ResponseEntity.badRequest().body(
      new Erreur("FICHIER", "Fichier trop volumineux ou envoi incorrect.")
    );
  }

  @ExceptionHandler({ DataIntegrityViolationException.class, ConcurrencyFailureException.class })
  ResponseEntity<Erreur> doublon() {
    return probleme(Probleme.conflit());
  }

  @ExceptionHandler(NoResourceFoundException.class)
  ResponseEntity<Erreur> absent() {
    return probleme(Probleme.absent());
  }

  @ExceptionHandler(Exception.class)
  ResponseEntity<Erreur> autre(Exception e) {
    org.slf4j.LoggerFactory.getLogger(Conseil.class).error("Erreur interne", e);
    return ResponseEntity.internalServerError().body(
      new Erreur("INTERNE", "Impossible de terminer l’opération. Réessayez.")
    );
  }
}
