"""Scénario optionnel sur une instance de démonstration fraîche. Il crée de vraies données."""

from playwright.sync_api import sync_playwright, expect
import os, datetime
from uuid import UUID
from pathlib import Path

racine = Path(__file__).resolve().parents[1]
demo = racine / "demo"
if os.environ.get("SPRING_PROFILES_ACTIVE") != "demo" or not os.environ.get(
    "CF_DEMO_PASSWORD"
):
    raise SystemExit("Chargez la session de démo avant le test.")
if not __debug__:
    raise SystemExit("Les assertions Python doivent être actives.")
try:
    port = int(os.environ["CF_E2E_PORT"])
    marqueur = str(UUID(os.environ["CAMPUS_REPETITION"]))
except (KeyError, ValueError):
    raise SystemExit("Indiquez CF_E2E_PORT et CAMPUS_REPETITION pour une répétition isolée.")
if not 1024 <= port <= 65535 or port in (5173, 8080):
    raise SystemExit("Utilisez un port de répétition distinct des serveurs habituels.")
url = f"http://127.0.0.1:{port}"
expect.set_options(timeout=15000)
interruptions = []


def couper(t, chemin):
    cible = url + chemin
    def interrompre(route):
        interruptions.append(cible)
        route.abort("internetdisconnected")
    t.route(cible, interrompre, times=1)


def console(e, erreurs):
    if e.type != "error":
        return
    cible = e.location.get("url")
    if cible in interruptions and "ERR_INTERNET_DISCONNECTED" in e.text:
        interruptions.remove(cible)
        return
    erreurs.append(e.text[:200])


def verifier_preuve(t):
    with t.expect_download() as resultat:
        btn(t, "Télécharger la preuve").click()
    fichier = resultat.value
    assert fichier.suggested_filename == "preuve.pdf"
    assert fichier.path().read_bytes() == (demo / "preuve-B.pdf").read_bytes()


def go(t, path):
    t.goto(url + path)
    t.locator("main h1,main .vide,main .retour,main [role=alert]").first.wait_for()


def btn(t, text):
    return t.get_by_role("button", name=text, exact=True).first


def link(t, text):
    return t.get_by_role("link", name=text, exact=True).first


def login(t, l, path="/annonces", direct=True):
    if direct:
        go(t, path)
    t.locator("#username").fill(l + "@example.test")
    btn(t, "Afficher le mot de passe").click()
    expect(t.locator("#password")).to_have_attribute("type", "text")
    btn(t, "Masquer le mot de passe").click()
    expect(t.locator("#password")).to_have_attribute("type", "password")
    t.locator("#password").fill(os.environ["CF_DEMO_PASSWORD"])
    btn(t, "Se connecter").click()
    t.wait_for_url(url + path)
    t.locator("main h1").first.wait_for()
    print("login", l, path)


def shot(t, name):
    if os.getenv("CF_CAPTURES"):
        dossier = Path(os.environ["CF_CAPTURES"])
        dossier.mkdir(parents=True, exist_ok=True)
        t.screenshot(path=str(dossier / (name + ".png")), full_page=True)


def view(t, width, name, height=830):
    t.set_viewport_size(dict(width=width, height=height))
    t.wait_for_timeout(220)
    w = t.evaluate("document.documentElement.scrollWidth")
    shot(t, name + str(width))
    print(name, width, w)
    assert w <= width, (width, w)


def publish(t, nom, photo=False):
    t.locator("#nom").wait_for()
    for w in [320, 390, 627, 628, 768, 1280]:
        view(t, w, "trouvaille" if photo else "perte")
    if not photo:
        t.set_viewport_size(dict(width=360, height=830))
    btn(t, "Publier l’annonce").click()
    expect(t.locator("#nom")).to_be_focused()
    expect(t.locator("main [aria-invalid=true]")).to_have_count(5)
    t.locator("#nom").fill(nom)
    t.locator("#categorieId").select_option(label="Accessoires")
    t.locator("#lieuId").select_option(label="Bibliothèque")
    t.locator("#dateEvenement").fill("2026-01-11")
    description = "Sur une table près de la fenêtre."
    t.locator("#description").fill(description)
    expect(t.locator(".texte-compte span")).to_have_text(f"{len(description)} / 1500")
    if photo:
        t.locator("#photo").set_input_files(str(demo / "gourde-bleue.jpg"))
        btn(t, "Retirer le fichier").click()
        assert t.locator("#photo").evaluate("el => !el.files.length")
        t.locator("#photo").set_input_files(str(demo / "gourde-bleue.jpg"))
        couper(t, "/api/annonces")
        btn(t, "Publier l’annonce").click()
        expect(t.get_by_role("alert")).to_contain_text("Envoi non confirmé")
        expect(t.locator("#nom")).to_have_value(nom)
        assert t.locator("#photo").evaluate("el => el.files.length") == 1
        assert len(call(t, "/annonces")) == 5
    btn(t, "Publier l’annonce").click()
    t.locator(".detail h1").wait_for()
    expect(t.locator(".detail h1")).to_have_text(nom)
    print("publié", nom, t.url)
    if photo:
        t.wait_for_function("document.querySelector('.detail img')?.naturalWidth>0")
    return t.url.split("/")[-1]


def call(t, path):
    r = t.request.get(url + "/api" + path)
    assert r.ok, (path, r.status)
    return r.json()


def runner(fn):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CF_CHROMIUM") or None)
        tabs = []
        errs = []
        for i in range(3):
            context = b.new_context(viewport=dict(width=1280, height=900), locale="fr-FR")
            t = context.new_page()
            t.set_default_timeout(15000)
            t.on("console", lambda e: console(e, errs))
            t.on("pageerror", lambda e: errs.append(str(e)[:250]))
            t.on(
                "response",
                lambda r: (
                    print("HTTP", r.status, r.url)
                    if r.status >= 400 and not r.url.endswith("auth/me")
                    else None
                ),
            )
            tabs.append(t)
        try:
            fn(*tabs)
            assert not errs, errs
        except Exception:
            for i, t in enumerate(tabs):
                if t.url != "about:blank":
                    shot(t, "fail" + str(i))
                    print(t.url)
            raise
        finally:
            print("console", errs[:8])
            b.close()


def stats(t, taux, attente, total=6):
    s = call(t, "/statistiques")
    print("indicateurs", s)
    assert [
        s[x] for x in ("total", "perdus", "trouves", "restitues", "enAttente", "taux")
    ] == [total, 2, total - 2, 2 if taux == 50 else 1, attente, taux]
    return s


def patch(t, path, data=None):
    csrf = call(t, "/auth/csrf")
    return t.request.patch(
        url + "/api" + path, headers={csrf["headerName"]: csrf["token"]}, data=data
    )


def sessions(a):
    autre = a.context.new_page()
    try:
        go(autre, "/demandes-recues")
        expect(autre.locator(".secret").first).to_be_visible()
        btn(a, "Mon espace").click()
        btn(a, "Déconnexion").click()
        expect(autre.locator("#username")).to_be_visible()
        expect(autre.locator(".secret")).to_have_count(0)
        assert autre.request.get(url + "/api/auth/me").status == 401
        login(a, "b")
        expect(a.locator(".carte img")).to_have_count(4)
        a.wait_for_function("Array.from(document.querySelectorAll('.carte img')).every(i=>i.naturalWidth>0)")
        expect(autre.locator("main h1")).to_contain_text("Bilal")
        expect(autre.locator(".secret")).to_have_count(0)
        btn(autre, "Mon espace").click()
        btn(autre, "Déconnexion").click()
        expect(a.locator("#username")).to_be_visible()
        login(a, "a", "/declarer/perdu")
        expect(a.locator("#nom")).to_be_visible()
        autre.close()
        a.context.clear_cookies()
        a.evaluate("window.dispatchEvent(new Event('focus'))")
        expect(a.locator("#username")).to_be_visible()
        expect(a.locator("main")).to_contain_text("session a expiré")
        print("Déconnexion bidirectionnelle, changement de compte et perte du cookie vérifiés")
    finally:
        if not autre.is_closed():
            autre.close()


def accueil(t):
    go(t, "/campus")
    expect(t).to_have_title("Infos campus · CampusFind · ENSA d’Oujda")
    t.keyboard.press("Tab")
    expect(link(t, "Aller au contenu")).to_be_focused()
    t.keyboard.press("Enter")
    expect(t.locator("main")).to_be_focused()
    expect(t.locator(".question-campus")).to_have_count(4)
    expect(link(t, "Statistiques")).to_have_count(0)
    t.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i=>i.naturalWidth>0)")
    for w in [320, 390, 627, 628, 768, 1280]:
        view(t, w, "campus")
    prive = t.locator(".question-campus button").nth(1)
    prive.press("Enter")
    expect(prive).to_have_attribute("aria-expanded", "true")
    expect(link(t, "Voir les annonces")).to_be_hidden()
    t.locator(".question-campus button").nth(2).click()
    link(t, "Voir les objets trouvés").click()
    expect(t.locator("#username")).to_be_visible()
    go(t, "/")
    expect(t.locator("main h1")).to_have_text("Que cherchez-vous ?")
    expect(t.locator(".recentes")).to_have_count(0)
    t.locator("[name=q]").fill("  calculatrice  ")
    t.locator("[name=q]").press("Enter")
    t.locator("#username").wait_for()
    for w in [320, 390, 768, 1280]:
        view(t, w, "connexion")
    login(t, "a", "/annonces?q=calculatrice", direct=False)
    assert call(t, "/repetition") == marqueur, "Serveur de répétition incorrect"
    expect(t.locator(".carte")).to_have_count(1)
    link(t, "Accueil").click()
    expect(t.locator(".apercu")).to_have_count(3)
    t.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i=>i.naturalWidth>0)")
    for w in [320, 390, 768, 1280]:
        view(t, w, "accueil")
        assert t.locator(".hamburger").is_visible() == (w < 628)
    t.locator(".apercu").first.click()
    expect(t.locator(".detail")).to_be_visible()
    link(t, "Retour à l’accueil").click()
    btn(t, "Déclarer").click()
    t.keyboard.press("Escape")
    expect(btn(t, "Déclarer")).to_be_focused()
    link(t, "Tout voir").click()
    expect(t.locator(".carte")).to_have_count(5)


def accueil_tactile(browser):
    contexte = browser.new_context(
        viewport=dict(width=390, height=844), is_mobile=True, has_touch=True, locale="fr-FR"
    )
    erreurs = []
    try:
        t = contexte.new_page()
        t.set_default_timeout(15000)
        t.on("console", lambda e: console(e, erreurs))
        t.on("pageerror", lambda e: erreurs.append(str(e)[:250]))
        go(t, "/")
        t.locator(".declarations a").last.tap()
        t.locator("#username").wait_for()
        view(t, 390, "connexionTactile", 844)
        login(t, "a", "/declarer/trouve", direct=False)
        assert call(t, "/repetition") == marqueur
        t.locator("#nom").fill("Casque")
        t.locator("#photo").set_input_files(str(demo / "gourde-bleue.jpg"))
        btn(t, "Retirer le fichier").tap()
        expect(t.locator("#photo")).to_be_focused()
        expect(t.locator("#nom")).to_have_value("Casque")
        view(t, 390, "trouvailleTactile", 844)
        btn(t, "Menu").tap()
        link(t, "J’ai perdu").tap()
        expect(t.locator("#nom")).to_have_value("")
        t.locator("#description").fill("Casque violet")
        expect(t.locator(".texte-compte span")).to_have_text("13 / 1500")
        view(t, 390, "perteTactile", 844)
        t.locator("header .marque").tap()
        expect(t.locator(".apercu")).to_have_count(3)
        t.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i=>i.naturalWidth>0)")
        view(t, 390, "tactile", 844)
        t.locator("summary").tap()
        expect(t.locator(".etapes")).to_be_visible()
        t.locator(".hamburger").tap()
        expect(t.locator("#menu-mobile")).to_be_visible()
        btn(t, "Mon espace").tap()
        expect(t.locator("#menu-mobile")).to_have_count(0)
        t.locator("#menu-compte").get_by_role("link", name="Mes demandes").tap()
        t.wait_for_url(url + "/mon-espace?vue=demandes")
        choix = t.get_by_role("combobox", name="Rubrique de mon espace")
        expect(choix).to_have_value("/mon-espace?vue=demandes")
        for label, cible in [
            ("Mes annonces", ".fiche-espace"),
            ("Demandes reçues", ".groupe-demandes"),
            ("Rendez-vous", ".remise"),
            ("Historique", ".fiche-espace"),
        ]:
            choix.select_option(label=label)
            t.locator(cible).first.wait_for()
            t.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i=>i.naturalWidth>0)")
            view(t, 390, "espaceTactile" + label.split()[0], 844)
        t.locator("header .marque").tap()
        t.locator("[name=q]").fill("Clés")
        btn(t, "Rechercher").tap()
        expect(t.locator(".carte")).to_have_count(1)
        expect(t.locator(".carte h3")).to_contain_text("Clés")
        t.locator(".carte").tap()
        expect(t.locator(".detail h1")).to_contain_text("Clés")
        view(t, 390, "ficheTactile", 844)
        link(t, "Réclamer cet objet").tap()
        t.locator("#message").fill("Test tactile")
        view(t, 390, "reclamationTactile", 844)
        link(t, "Retour à la fiche").tap()
        expect(t.locator(".detail h1")).to_contain_text("Clés")
        link(t, "Retour aux annonces").tap()
        expect(t.locator("[name=q]")).to_have_value("Clés")
        btn(t, "Filtres").tap()
        t.locator("[name=lieuId]").select_option(label="Cafétéria")
        btn(t, "Voir 1 résultat").tap()
        expect(t.locator(".carte h3")).to_contain_text("Clés")
        btn(t, "Tout effacer").tap()
        expect(t.locator(".carte")).to_have_count(5)
        t.wait_for_function("Array.from(document.querySelectorAll('.carte img')).every(i=>i.naturalWidth>0)")
        view(t, 390, "annoncesTactile", 844)
        btn(t, "Menu").tap()
        link(t, "Infos campus").tap()
        t.locator(".question-campus button").last.wait_for()
        expect(t.locator(".question-campus")).to_have_count(4)
        t.locator(".question-campus button").last.tap()
        expect(link(t, "Mes rendez-vous")).to_be_visible()
        view(t, 390, "campusTactile", 844)
        btn(t, "Menu").tap()
        link(t, "Statistiques").tap()
        expect(t.locator(".ring")).to_contain_text("33,3 %")
        expect(t.locator("a.mesure").first).to_be_visible()
        view(t, 390, "statsTactile", 844)
        t.locator(".chiffres a").nth(2).tap()
        expect(t).to_have_url(url + "/annonces?type=TROUVE")
        expect(t.locator(".carte")).to_have_count(3)
        btn(t, "Mon espace").tap()
        btn(t, "Déconnexion").tap()
        expect(link(t, "Connexion")).to_be_visible()
        expect(t.locator("main h1")).to_have_text("Que cherchez-vous ?")
        expect(t).to_have_url(url + "/")
        expect(t.locator(".recentes")).to_have_count(0)
        link(t, "Connexion").tap()
        login(t, "a", "/mon-espace", direct=False)
        expect(t.locator(".fiche-espace")).to_have_count(2)
        assert not erreurs, erreurs
        print("Accueil tactile, menus, aide, déclaration, recherche et déconnexion vérifiés")
    finally:
        contexte.close()


def run(a, b, c):
    accueil(a)
    accueil_tactile(a.context.browser)
    sessions(a)
    login(a, "a")
    assert call(a, "/repetition") == marqueur, "Cible modifiée"
    items = call(a, "/annonces")
    assert len(items) == 5, "Base de démonstration déjà utilisée"
    expect(a.locator(".carte")).to_have_count(5)
    a.wait_for_function(
        "Array.from(document.querySelectorAll('.carte img')).every(i=>i.naturalWidth>0)"
    )
    shot(a, "cartes")
    couper(a, "/api/categories")
    btn(a, "Déclarer").click()
    link(a, "J’ai trouvé").click()
    btn(a, "Réessayer").click()
    expect(a.locator("#categorieId option")).to_have_count(7)
    id = publish(a, "Gourde bleue", True)
    stats(a, 25, 0)
    login(b, "b")
    expect(b.locator(".carte")).to_have_count(6)
    b.wait_for_function("Array.from(document.querySelectorAll('.carte img')).every(i=>i.naturalWidth>0)")
    for w in [320, 390, 627, 628, 768, 1280]:
        view(b, w, "annonces")
    b.locator("[name=q]").fill("calculatrice")
    expect(b.locator(".suggestion")).to_have_count(1)
    for w in [320, 390, 768, 1280]:
        view(b, w, "suggestions")
    btn(b, "Rechercher").click()
    expect(b.locator(".bilan h2")).to_be_focused()
    expect(b.locator(".carte")).to_have_count(1)
    btn(b, "Tout effacer").click()
    expect(b.locator(".bilan h2")).to_be_focused()
    expect(b.locator(".carte")).to_have_count(6)
    expect(b.locator("[name=q]")).to_have_value("")
    btn(b, "Perdus").click()
    expect(b.locator(".carte")).to_have_count(2)
    btn(b, "Tous").click()
    expect(b.locator(".carte")).to_have_count(6)
    b.locator("[name=q]").fill("  gourde ")
    btn(b, "Filtres").click()
    btn(b, "Trouvés").click()
    b.locator("[name=lieuId]").select_option(label="Bibliothèque")
    expect(btn(b, "Voir 1 résultat")).to_be_visible()
    for w in [320, 390, 768, 1280]:
        view(b, w, "filtres")
    b.locator("[name=q]").press("Enter")
    b.wait_for_url("**/annonces?q=gourde&type=TROUVE&lieuId=1")
    expect(b.locator(".bilan h2")).to_be_focused()
    expect(b.locator(".carte")).to_have_count(1)
    link(b, "Voir les détails de Gourde bleue").click()
    expect(b.locator(".detail h1")).to_have_text("Gourde bleue")
    b.wait_for_function("document.querySelector('.detail img')?.naturalWidth>0")
    for w in [320, 390, 768, 1280]:
        view(b, w, "fiche")
    link(b, "Retour aux annonces").click()
    btn(b, "Filtres").click()
    expect(b.locator("[name=lieuId]")).to_have_value("1")
    btn(b, "Réinitialiser").click()
    expect(b.locator("[name=q]")).to_have_value("")
    b.keyboard.press("Escape")
    expect(btn(b, "Filtres")).to_be_focused()
    expect(b.locator("[name=q]")).to_have_value("gourde")
    link(b, "Voir les détails de Gourde bleue").click()
    login(c, "c", "/annonces/" + id)
    for t in [b, c]:
        link(t, "Réclamer cet objet").click()
        if t == b:
            expect(t.locator(".bandeau-formulaire strong")).to_have_text("Gourde bleue")
            t.wait_for_function("document.querySelector('.photo-reclamee img')?.naturalWidth>0")
            for w in [320, 390, 627, 628, 768, 1280]:
                view(t, w, "reclamation")
        t.locator("#message").fill(
            "Je reconnais ma gourde." if t == b else "Je pense que c’est la mienne."
        )
        t.locator("#justification").fill(
            "Mes initiales sont gravées sous le bouchon"
            if t == b
            else "Elle porte un autocollant."
        )
        if t == b:
            t.locator("#preuve").set_input_files(str(demo / "preuve-B.pdf"))
            btn(t, "Retirer le fichier").click()
            assert t.locator("#preuve").evaluate("el => !el.files.length")
            t.locator("#preuve").set_input_files(str(demo / "preuve-B.pdf"))
            couper(t, "/api/auth/csrf")
            t.evaluate("window.dispatchEvent(new Event('focus'))")
            expect(t.locator("#justification")).to_be_hidden()
            btn(t, "Réessayer").click()
            expect(t.locator("#justification")).to_be_visible()
            couper(t, f"/api/annonces/{id}/reclamations")
            btn(t, "Envoyer ma demande").click()
            expect(t.get_by_role("alert")).to_contain_text("Envoi non confirmé")
            expect(t.locator("#message")).to_have_value("Je reconnais ma gourde.")
            expect(t.locator("#justification")).to_have_value("Mes initiales sont gravées sous le bouchon")
            assert t.locator("#preuve").evaluate("el => el.files[0].name") == "preuve-B.pdf"
        btn(t, "Envoyer ma demande").click()
        expect(t.locator(".envoyee").filter(has_text="Gourde bleue")).to_contain_text("En attente")
    stats(a, 25, 2)
    go(a, "/mon-espace")
    expect(a.locator(".raccourci")).to_contain_text("2 demandes à examiner")
    expect(a.locator(".liste-espace .fiche-espace")).to_have_count(3)
    a.wait_for_function("Array.from(document.querySelectorAll('main img')).every(i=>i.naturalWidth>0)")
    for w in [320, 390, 670, 671, 768, 1280]:
        view(a, w, "espace")
        assert a.locator(".choix-rubrique").is_visible() == (w <= 670)
    expect(a.locator(".rubriques [aria-current]")).to_have_text("Mes annonces")
    assert a.locator(".rubriques a").evaluate_all(
        "els => getComputedStyle(els[0]).color !== getComputedStyle(els[1]).color"
    )
    a.locator(".raccourci").click()
    groupe = a.locator("section").filter(has_text="Gourde bleue").first
    expect(groupe.locator(".demande")).to_have_count(2)
    preuve = next(
        r["preuve"] for r in call(b, "/me/reclamations") if str(r["annonceId"]) == id
    )
    assert c.request.get(url + preuve).status == 403
    b.locator(".envoyee").filter(has_text="Gourde bleue").locator("summary").click()
    expect(btn(b, "Télécharger la preuve")).to_be_visible()
    couper(b, preuve)
    btn(b, "Télécharger la preuve").click()
    expect(b.locator(".secret [role=alert]")).to_contain_text("Serveur indisponible")
    verifier_preuve(b)
    verifier_preuve(a)
    assert (
        a.request.get(url + preuve).body()
        == b.request.get(url + preuve).body()
        == (demo / "preuve-B.pdf").read_bytes()
    )
    print("preuve A et B OK, C 403")
    for w in [360, 768, 1280]:
        view(a, w, "demandes")
    demande = groupe.locator(".demande").filter(has_text="Bilal")
    btn(demande, "Accepter").click()
    expect(btn(demande, "Annuler")).to_be_focused()
    a.keyboard.press("Escape")
    expect(btn(demande, "Accepter")).to_be_focused()
    btn(demande, "Accepter").click()
    btn(demande, "Accepter et réserver").click()
    expect(demande).to_contain_text("Acceptée")
    expect(groupe).to_contain_text("Refusée")
    assert call(a, "/annonces/" + id)["statut"] == "RESERVE"
    stats(a, 25, 0)
    go(a, "/restitutions")
    rdv = a.locator("article").filter(has_text="Gourde bleue")
    rdv.locator("select").select_option(label="Hall A")
    for w in [320, 390, 768, 1280]:
        view(a, w, "rdv")
    date = (datetime.date.today() + datetime.timedelta(days=4)).isoformat() + "T15:30"
    rdv.locator("[type=datetime-local]").fill(date)
    couper(a, "/api/restitutions")
    a.evaluate("window.dispatchEvent(new Event('focus'))")
    expect(a.get_by_role("alert")).to_be_visible()
    btn(a, "Réessayer").click()
    expect(a.get_by_role("alert")).to_have_count(0)
    expect(rdv.locator("[type=datetime-local]")).to_have_value(date)
    expect(rdv.locator("select")).to_have_value("2")
    numero = next(x["id"] for x in call(a, "/restitutions") if str(x["annonceId"]) == id)
    couper(a, f"/api/restitutions/{numero}/planifier")
    btn(a, "Planifier le rendez-vous").click()
    expect(rdv.get_by_role("alert")).to_contain_text("Envoi non confirmé")
    expect(rdv.locator("[type=datetime-local]")).to_have_value(date)
    rdv.get_by_role("button", name="Planifier le rendez-vous").click()
    expect(rdv).to_contain_text("Planifiée")
    go(b, "/mon-espace?vue=demandes")
    link(b, "Voir le rendez-vous").click()
    b.wait_for_url(url + "/restitutions")
    r = next(x for x in call(b, "/restitutions") if str(x["annonceId"]) == id)
    expect(b.locator("article").filter(has_text="Gourde bleue")).to_contain_text(
        "15:30"
    )
    assert not any(str(x["annonceId"]) == id for x in call(c, "/restitutions"))
    assert patch(c, "/restitutions/" + str(r["id"]) + "/confirmer").status == 403
    stats(b, 25, 0)
    print("rdv visible B, C interdit")
    rdv.get_by_role("button", name="Confirmer la remise").click()
    expect(btn(a, "Annuler")).to_be_focused()
    a.keyboard.press("Escape")
    expect(btn(a, "Confirmer la remise")).to_be_focused()
    btn(a, "Confirmer la remise").click()
    btn(a, "Annuler").click()
    expect(btn(a, "Confirmer la remise")).to_be_focused()
    expect(rdv).to_contain_text("Planifiée")
    btn(a, "Confirmer la remise").click()
    rdv.get_by_role("button", name="Oui, objet remis").click()
    expect(rdv).to_contain_text("Terminée")
    go(a, "/mon-espace?vue=historique")
    expect(a.locator(".fiche-espace").filter(has_text="Gourde bleue")).to_have_count(1)

    def remises():
        return [x for x in call(a, "/restitutions") if str(x["annonceId"]) == id]

    avant = remises()
    assert len(avant) == 1 and avant[0]["dateEffective"]
    assert patch(a, "/restitutions/" + str(r["id"]) + "/confirmer").status == 409
    csrf = call(c, "/auth/csrf")
    assert (
        c.request.post(
            url + "/api/annonces/" + id + "/reclamations",
            headers={csrf["headerName"]: csrf["token"]},
            multipart={"message": "Encore", "justification": "Test"},
        ).status
        == 409
    )
    assert avant == remises()
    go(a, "/statistiques")
    expect(a.locator(".ring")).to_contain_text("50 %")
    with a.expect_response(url + "/api/statistiques") as reponse:
        btn(a, "Actualiser").click()
    assert reponse.value.ok
    expect(a.locator(".actualisation [role=status]")).to_be_visible()
    expect(a.locator("a.mesure")).to_have_count(6)
    for w in [320, 390, 627, 628, 768, 1280]:
        view(a, w, "stats")
    s = stats(a, 50, 0)
    assert {x["nom"]: x["effectif"] for x in s["categories"]} == {
        "Accessoires": 2,
        "Électronique": 3,
        "Documents": 1,
    }
    assert [x["effectif"] for x in s["lieux"]] == [2, 2, 2]
    for nom, parametre, nombre in [
        ("Électronique", "categorieId", 3),
        ("Bibliothèque", "lieuId", 2),
        ("Objets restitués", "statut", 2),
    ]:
        a.locator("a.mesure, .chiffres a").filter(has_text=nom).click()
        expect(a.locator(".carte")).to_have_count(nombre)
        assert a.url.startswith(url + "/annonces?" + parametre + "=")
        link(a, "Statistiques").click()
        expect(a.locator(".ring")).to_contain_text("50 %")
    autres_parcours(a, b, c)


def autres_parcours(a, b, c):
    assert call(a, "/repetition") == marqueur
    objet = next(x for x in call(a, "/annonces") if x["nom"] == "Calculatrice")
    assert objet["estAuteur"] and objet["statut"] == "DISPONIBLE"
    chemin = "/annonces/" + str(objet["id"])
    for t in [b, c]:
        go(t, chemin + "/reclamer")
        t.locator("#message").fill("Demande de test")
        t.locator("#justification").fill("Marquage fictif")
        btn(t, "Envoyer ma demande").click()
        expect(t.locator(".envoyee").filter(has_text="Calculatrice")).to_contain_text("En attente")
    go(a, "/demandes-recues")
    groupe = a.locator("section").filter(has_text="Calculatrice").first
    bilal = groupe.locator(".demande").filter(has_text="Bilal")
    btn(bilal, "Refuser").click()
    btn(bilal, "Annuler").click()
    expect(btn(bilal, "Refuser")).to_be_focused()
    expect(bilal).to_contain_text("En attente")
    btn(bilal, "Refuser").click()
    btn(bilal, "Confirmer le refus").click()
    expect(bilal).to_contain_text("Refusée")
    expect(groupe.locator(".demande").filter(has_text="Chaïma")).to_contain_text("En attente")
    assert call(a, chemin)["statut"] == "DISPONIBLE"
    assert all(r["annonceId"] != objet["id"] for r in call(a, "/restitutions"))
    assert not call(b, chemin)["peutReclamer"]
    go(b, "/mon-espace?vue=demandes")
    expect(b.locator(".envoyee").filter(has_text="Calculatrice")).to_contain_text("Refusée")
    b.set_viewport_size(dict(width=360, height=830))
    btn(b, "Menu").click()
    expect(link(b, "J’ai trouvé")).to_be_visible()
    b.keyboard.press("Escape")
    expect(btn(b, "Menu")).to_have_attribute("aria-expanded", "false")
    btn(b, "Menu").click()
    link(b, "J’ai perdu").click()
    expect(b.locator("main h1")).to_contain_text("perdu")
    perte = publish(b, "Écharpe de répétition")
    assert call(b, "/annonces/" + perte)["statut"] == "EN_RECHERCHE"
    print("Refus manuel, seconde demande, navigation mobile et perte vérifiés")


runner(run)
print("DÉMONSTRATION RÉUSSIE")
