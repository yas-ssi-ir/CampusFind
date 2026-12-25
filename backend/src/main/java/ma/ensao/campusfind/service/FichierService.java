package ma.ensao.campusfind.service;

import static ma.ensao.campusfind.exception.Probleme.*;

import java.io.*;
import java.nio.file.*;
import java.util.*;
import javax.imageio.*;
import org.apache.pdfbox.Loader;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.*;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FichierService {

  private final Path dossier;
  private final int max;

  public FichierService(@Value("${campus.storage}") String racine, @Value("${campus.max-mb}") int max) {
    if (max < 1 || max > 20) throw new IllegalArgumentException("CF_MAX_MB doit être compris entre 1 et 20.");
    this.max = max;
    dossier = Path.of(racine).toAbsolutePath().normalize();
  }

  public String deposer(MultipartFile fichier, boolean prive) {
    if (fichier == null || (fichier.isEmpty() && "".equals(fichier.getOriginalFilename()))) return null;
    String champ = prive ? "preuve" : "photo";
    if (fichier.getSize() > max * 1048576L) throw invalide(champ, "Maximum " + max + " Mo.");
    byte[] contenu;
    String ext;
    try {
      byte[] brut = fichier.getBytes();
      if (
        prive &&
        brut.length > 5 &&
        new String(brut, 0, 5, java.nio.charset.StandardCharsets.US_ASCII).equals("%PDF-")
      ) {
        try (var pdf = Loader.loadPDF(brut)) {
          if (pdf.isEncrypted() || pdf.getNumberOfPages() < 1) throw new IOException();
        }
        ext = "pdf";
        contenu = brut;
      } else {
        try (var entree = ImageIO.createImageInputStream(new ByteArrayInputStream(brut))) {
          var lecteurs = ImageIO.getImageReaders(entree);
          if (!lecteurs.hasNext()) throw new IOException();
          var lecteur = lecteurs.next();
          try {
            ext = lecteur.getFormatName().toLowerCase(Locale.ROOT);
            if (!Set.of("jpeg", "png").contains(ext)) throw new IOException();
            lecteur.setInput(entree, true, true);
            if ((long) lecteur.getWidth(0) * lecteur.getHeight(0) > 20000000L) throw new IOException();
            var sortie = new ByteArrayOutputStream();
            if (!ImageIO.write(lecteur.read(0), ext, sortie)) throw new IOException();
            contenu = sortie.toByteArray();
          } finally {
            lecteur.dispose();
          }
        }
      }
    } catch (IOException | RuntimeException ex) {
      throw invalide(
        champ,
        "Fichier illisible ou non autorisé. Choisissez un JPEG, un PNG (20 Mpx max.)" +
          (prive ? " ou un PDF non protégé." : ".")
      );
    }
    return enregistrer(contenu, ext);
  }

  public String exemple(String ref) {
    if (!Set.of("F2", "F3", "F4", "P1").contains(ref)) throw absent();
    try (
      var in = new org.springframework.core.io.ClassPathResource("demo/" + ref + ".jpg").getInputStream()
    ) {
      return enregistrer(in.readAllBytes(), "jpeg");
    } catch (IOException ex) {
      throw new UncheckedIOException(ex);
    }
  }

  private String enregistrer(byte[] contenu, String ext) {
    String nom = UUID.randomUUID() + "." + ext;
    Path destination = dossier.resolve(nom);
    TransactionSynchronizationManager.registerSynchronization(
      new TransactionSynchronization() {
        public void afterCompletion(int status) {
          if (status == STATUS_ROLLED_BACK) {
            try {
              Files.deleteIfExists(destination);
            } catch (IOException ex) {
              throw new UncheckedIOException(ex);
            }
          }
        }
      }
    );
    try {
      Files.createDirectories(dossier);
      Files.write(destination, contenu, StandardOpenOption.CREATE_NEW);
    } catch (IOException ex) {
      throw new UncheckedIOException(ex);
    }
    return nom;
  }

  public ResponseEntity<FileSystemResource> ouvrir(String nom, boolean prive) {
    if (nom == null || !nom.matches("[a-f0-9-]{36}\\.(png|jpeg|pdf)")) throw absent();
    var path = dossier.resolve(nom);
    if (!Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)) throw absent();
    String ext = nom.substring(37);
    return ResponseEntity.ok()
      .cacheControl(CacheControl.noStore())
      .header("Content-Disposition", prive ? "attachment; filename=\"preuve." + ext + "\"" : "inline")
      .contentType(MediaType.parseMediaType(ext.equals("pdf") ? "application/pdf" : "image/" + ext))
      .body(new FileSystemResource(path));
  }
}
