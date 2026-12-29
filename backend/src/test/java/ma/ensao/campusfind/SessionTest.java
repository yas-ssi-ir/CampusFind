package ma.ensao.campusfind;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpSession;
import ma.ensao.campusfind.security.Inactivite;
import static org.junit.jupiter.api.Assertions.*;

class SessionTest extends BaseIntegration {

  @Test
  void lecturesAutomatiquesEtExpiration() throws Exception {
    var session = (MockHttpSession) mvc
      .perform(post("/api/auth/login").with(csrf()).param("username", A).param("password", SECRET))
      .andExpect(status().isNoContent())
      .andReturn().getRequest().getSession(false);
    assertNotNull(session.getAttribute(Inactivite.ACTIVITE));
    session.setMaxInactiveInterval(60);
    long avant = System.currentTimeMillis() - 30000;
    session.setAttribute(Inactivite.ACTIVITE, avant);
    mvc.perform(get("/api/statistiques").session(session)).andExpect(status().isOk());
    mvc.perform(get("/api/auth/csrf").session(session))
      .andExpect(header().exists("X-Campus-Reste-Ms"))
      .andExpect(jsonPath("$.connecte").value(true));
    assertEquals(avant, session.getAttribute(Inactivite.ACTIVITE));
    mvc.perform(get("/api/auth/csrf").session(session).header("X-Campus-Activite", "1"))
      .andExpect(status().isOk());
    assertTrue((long) session.getAttribute(Inactivite.ACTIVITE) > avant);
    session.setAttribute(Inactivite.ACTIVITE, System.currentTimeMillis() - 61000);
    mvc.perform(get("/api/auth/me").session(session).header("X-Campus-Activite", "1"))
      .andExpect(status().isUnauthorized());
    assertTrue(session.isInvalid());
  }

  @Test
  void loginEtFinDeSession() throws Exception {
    mvc.perform(get("/api/auth/csrf")).andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty());
    var session = (MockHttpSession) mvc
      .perform(post("/api/auth/login").with(csrf()).param("username", A).param("password", SECRET))
      .andExpect(status().isNoContent())
      .andReturn()
      .getRequest()
      .getSession(false);
    mvc
      .perform(get("/api/auth/me").session(session))
      .andExpect(jsonPath("$.email").value(A))
      .andExpect(jsonPath("$.passwordHash").doesNotExist());
    mvc
      .perform(post("/api/auth/logout").session(session).with(csrf()))
      .andExpect(status().isNoContent())
      .andExpect(cookie().maxAge("JSESSIONID", 0));
    mvc
      .perform(get("/api/auth/me").cookie(new jakarta.servlet.http.Cookie("JSESSIONID", session.getId())))
      .andExpect(status().isUnauthorized());
  }

  @Test
  void mauvaisSecretEtCsrf() throws Exception {
    mvc
      .perform(post("/api/auth/login").with(csrf()).param("username", A).param("password", "incorrect"))
      .andExpect(status().isUnauthorized());
    mvc.perform(post("/api/auth/login")).andExpect(status().isForbidden());
    mvc.perform(multipart("/api/annonces").with(user(A))).andExpect(status().isForbidden());
    mvc.perform(get("/api/annonces")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/lieux")).andExpect(status().isUnauthorized());
    mvc.perform(get("/api/campus")).andExpect(status().isOk());
  }
}
