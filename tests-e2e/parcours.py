"""Scénario optionnel sur une instance de démonstration fraîche. Il crée de vraies données."""

from playwright.sync_api import sync_playwright, expect
import os, datetime
from pathlib import Path

racine = Path(__file__).resolve().parents[1]
demo = racine / "demo"
if os.environ.get("SPRING_PROFILES_ACTIVE") != "demo" or not os.environ.get(
    "CF_DEMO_PASSWORD"
):
    raise SystemExit("Chargez la session de démo avant le test.")
if not __debug__:
    raise SystemExit("Les assertions Python doivent être actives.")
url = "http://127.0.0.1:5173"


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


def view(t, width, name):
    t.set_viewport_size(dict(width=width, height=830))
    t.wait_for_timeout(220)
    w = t.evaluate("document.documentElement.scrollWidth")
    shot(t, name + str(width))
    print(name, width, w)
    assert w <= width, (width, w)


def publish(t, nom, photo=False):
    t.locator("#nom").fill(nom)
    t.locator("#categorieId").select_option(label="Accessoires")
    t.locator("#lieuId").select_option(label="Bibliothèque")
    t.locator("#dateEvenement").fill("2026-01-11")
    t.locator("#description").fill("Sur une table près de la fenêtre.")
    if photo:
        t.locator("#photo").set_input_files(str(demo / "gourde-bleue.jpg"))
    btn(t, "Publier l’annonce").click()
    t.locator(".detail h1").wait_for()
    expect(t.locator(".detail h1")).to_have_text(nom)
    print("publié", nom, t.url)
    if photo:
        t.wait_for_function("document.querySelector('.detail img')?.naturalWidth>0")
    return t.url.split("/")[-1]


def call(t, path):
    r = t.request.get(url + "/api" + path)
    assert r.ok, (r.status, r.text()[:300])
    return r.json()


def runner(fn):
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CF_CHROMIUM") or None)
        tabs = []
        errs = []
        for i in range(3):
            t = b.new_page(viewport=dict(width=1280, height=900), locale="fr-FR")
            t.set_default_timeout(15000)
            t.on(
                "console",
                lambda e: errs.append(e.text[:200]) if e.type == "error" else None,
            )
            t.on("pageerror", lambda e: errs.append(str(e)[:250]))
            t.on(
                "response",
                lambda r: (
                    print("HTTP", r.status, r.url)
                    if r.status >= 400 and not r.url.endswith("auth/me")
                    else None
                ),
            )
            t.on("dialog", lambda d: d.accept())
            tabs.append(t)
        try:
            fn(*tabs)
            assert not errs, errs
        except Exception:
            for i, t in enumerate(tabs):
                if t.url != "about:blank":
                    shot(t, "fail" + str(i))
                    print(t.url, t.locator("body").inner_text()[:480])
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


def run(a, b, c):
    login(a, "a")
    items = call(a, "/annonces")
    assert len(items) == 5, "Base de démonstration déjà utilisée"
    expect(a.locator(".carte")).to_have_count(5)
    a.wait_for_function(
        "Array.from(document.querySelectorAll('.carte img')).every(i=>i.naturalWidth>0)"
    )
    shot(a, "cartes")
    go(a, "/declarer/trouve")
    id = publish(a, "Gourde bleue", True)
    stats(a, 25, 0)
    login(b, "b")
    b.locator("[name=q]").fill("  gourde ")
    b.locator("[name=type]").select_option("TROUVE")
    b.locator("[name=lieuId]").select_option(label="Bibliothèque")
    b.locator("[name=q]").press("Enter")
    b.wait_for_url("**/annonces?q=gourde&type=TROUVE&lieuId=1")
    expect(b.locator(".carte")).to_have_count(1)
    link(b, "Voir les détails de Gourde bleue").click()
    link(b, "Retour").click()
    expect(b.locator("[name=lieuId]")).to_have_value("1")
    link(b, "Voir les détails de Gourde bleue").click()
    login(c, "c", "/annonces/" + id)
    for t in [b, c]:
        link(t, "Réclamer cet objet").click()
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
        btn(t, "Envoyer ma demande").click()
        expect(t.locator(".demande").first).to_contain_text("En attente")
    stats(a, 25, 2)
    go(a, "/demandes-recues")
    groupe = a.locator("section").filter(has_text="Gourde bleue").first
    expect(groupe.locator(".demande")).to_have_count(2)
    preuve = next(
        r["preuve"] for r in call(b, "/me/reclamations") if str(r["annonceId"]) == id
    )
    assert c.request.get(url + preuve).status == 403
    assert (
        a.request.get(url + preuve).body()
        == b.request.get(url + preuve).body()
        == (demo / "preuve-B.pdf").read_bytes()
    )
    print("preuve A et B OK, C 403")
    for w in [360, 768, 1280]:
        view(a, w, "demandes")
    demande = groupe.locator(".demande").filter(has_text="Bilal")
    demande.get_by_role("button", name="Accepter").click()
    expect(demande).to_contain_text("Acceptée")
    expect(groupe).to_contain_text("Refusée")
    assert call(a, "/annonces/" + id)["statut"] == "RESERVE"
    stats(a, 25, 0)
    go(a, "/restitutions")
    rdv = a.locator("article").filter(has_text="Gourde bleue")
    rdv.locator("select").select_option(label="Hall A")
    date = (datetime.date.today() + datetime.timedelta(days=4)).isoformat() + "T15:30"
    rdv.locator("[type=datetime-local]").fill(date)
    rdv.get_by_role("button", name="Planifier le rendez-vous").click()
    expect(rdv).to_contain_text("Planifiée")
    go(b, "/restitutions")
    r = next(x for x in call(b, "/restitutions") if str(x["annonceId"]) == id)
    expect(b.locator("article").filter(has_text="Gourde bleue")).to_contain_text(
        "15:30"
    )
    assert not any(str(x["annonceId"]) == id for x in call(c, "/restitutions"))
    assert patch(c, "/restitutions/" + str(r["id"]) + "/confirmer").status == 403
    stats(b, 25, 0)
    print("rdv visible B, C interdit")
    rdv.get_by_role("button", name="Confirmer la remise").click()
    rdv.get_by_role("button", name="Oui, objet remis").click()
    expect(rdv).to_contain_text("Terminée")
    go(a, "/mon-espace?vue=historique")
    expect(a.locator(".carte").filter(has_text="Gourde bleue")).to_have_count(1)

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
    for w in [360, 768, 1280]:
        view(a, w, "stats")
    s = stats(a, 50, 0)
    assert {x["nom"]: x["effectif"] for x in s["categories"]} == {
        "Accessoires": 2,
        "Électronique": 3,
        "Documents": 1,
    }
    assert [x["effectif"] for x in s["lieux"]] == [2, 2, 2]
    print("DÉMONSTRATION RÉUSSIE")


runner(run)
