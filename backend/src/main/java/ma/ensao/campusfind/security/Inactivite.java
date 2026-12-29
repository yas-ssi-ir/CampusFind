package ma.ensao.campusfind.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

// Le conteneur compte aussi les requêtes automatiques dans son délai d'inactivité.
public final class Inactivite extends OncePerRequestFilter {

  public static final String ACTIVITE = Inactivite.class.getName() + ".derniere";

  static void demarrer(HttpSession session) {
    session.setAttribute(ACTIVITE, System.currentTimeMillis());
  }

  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
    throws ServletException, IOException {
    var session = req.getSession(false);
    if (session != null) {
      try {
        synchronized (session) {
          if (session.getAttribute(ACTIVITE) instanceof Long dernier) {
            long maintenant = System.currentTimeMillis();
            long limite = session.getMaxInactiveInterval() * 1000L;
            if (limite > 0 && maintenant - dernier >= limite) {
              session.invalidate();
            } else {
              if ("1".equals(req.getHeader("X-Campus-Activite"))) {
                dernier = maintenant;
                session.setAttribute(ACTIVITE, dernier);
              }
              if (limite > 0) res.setHeader("X-Campus-Reste-Ms", Long.toString(limite - (maintenant - dernier)));
            }
          }
        }
      } catch (IllegalStateException ignore) {
        // Une déconnexion simultanée a déjà invalidé la session.
      }
    }
    chain.doFilter(req, res);
  }
}
