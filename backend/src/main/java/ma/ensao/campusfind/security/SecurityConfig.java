package ma.ensao.campusfind.security;

import static org.springframework.http.HttpMethod.GET;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Locale;
import ma.ensao.campusfind.dto.Erreur;
import ma.ensao.campusfind.repository.UtilisateurRepository;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.SecurityContextHolderFilter;

@Configuration
public class SecurityConfig {

  private final ObjectMapper json;

  public SecurityConfig(ObjectMapper json) {
    this.json = json;
  }

  @Bean
  PasswordEncoder encoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean
  UserDetailsService members(UtilisateurRepository repo) {
    return raw ->
      repo
        .findByEmail(raw.trim().toLowerCase(Locale.ROOT))
        .map(u -> User.withUsername(u.email).password(u.passwordHash).roles("MEMBRE").build())
        .orElseThrow(() -> new UsernameNotFoundException("Identifiants incorrects."));
  }

  private void error(HttpServletResponse res, int status, String code, String message) throws IOException {
    res.setStatus(status);
    res.setContentType("application/json;charset=UTF-8");
    json.writeValue(res.getOutputStream(), new Erreur(code, message));
  }

  @Bean
  SecurityFilterChain filter(HttpSecurity http) throws Exception {
    return http
      .addFilterBefore(new Inactivite(), SecurityContextHolderFilter.class)
      .authorizeHttpRequests(r ->
        r
          .requestMatchers(GET, "/api/auth/csrf", "/api/categories", "/api/campus")
          .permitAll()
          .requestMatchers("/error")
          .permitAll()
          .anyRequest()
          .authenticated()
      )
      .requestCache(c -> c.disable())
      .formLogin(f ->
        f
          .loginProcessingUrl("/api/auth/login")
          .successHandler((req, res, auth) -> {
            Inactivite.demarrer(req.getSession());
            res.setStatus(204);
          })
          .failureHandler((req, res, ex) ->
            error(res, 401, "IDENTIFIANTS", "E-mail ou mot de passe incorrect.")
          )
          .permitAll()
      )
      .logout(l ->
        l
          .logoutUrl("/api/auth/logout")
          .invalidateHttpSession(true)
          .deleteCookies("JSESSIONID")
          .logoutSuccessHandler((req, res, auth) -> res.setStatus(204))
      )
      .exceptionHandling(e ->
        e
          .authenticationEntryPoint((req, res, ex) -> error(res, 401, "SESSION", "Veuillez vous connecter."))
          .accessDeniedHandler((req, res, ex) ->
            error(
              res,
              403,
              ex instanceof org.springframework.security.web.csrf.CsrfException ? "CSRF" : "INTERDIT",
              "Accès refusé ou session expirée. Actualisez la page."
            )
          )
      )
      .build();
  }
}
