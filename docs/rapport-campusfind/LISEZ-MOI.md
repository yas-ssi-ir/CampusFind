# CampusFind — rapport de projet

Le fichier principal est `main.tex`. Le rapport se compile avec **XeLaTeX**. Les 24 captures, les deux logos et les chapitres sont inclus. La compilation ne nécessite ni base de données ni serveur CampusFind.

## Sur Overleaf

1. Créer un projet en important le fichier ZIP complet.
2. Dans les réglages, choisir **XeLaTeX** et vérifier que **main.tex** est le document principal.
3. Recompiler. Si les numéros de pages ne sont pas encore à jour, relancer la compilation.

## Sur Windows avec MiKTeX

Ouvrir un terminal dans le dossier qui contient `main.tex`. Les trois passes mettent à jour la bibliographie, les liens et les listes.

```powershell
1..3 | ForEach-Object {
  xelatex -interaction=nonstopmode -halt-on-error main.tex
  if ($LASTEXITCODE -ne 0) { throw "Compilation interrompue" }
}
```

Le résultat local est `main.pdf`. Utiliser une installation LaTeX à jour avec les paquets indiqués dans le préambule, notamment Polyglossia, TikZ et les polices Latin Modern. Pour l’arabe, le projet choisit Amiri lorsqu’elle est disponible, sinon Times New Roman.

## Personnalisation

- La couverture et les résumés se trouvent dans `chapitres/00-garde.tex` et `chapitres/01-liminaires.tex`.
- Les diagrammes TikZ sont modifiables dans les chapitres sur les besoins, le pilotage et la réalisation.
- Les responsabilités et le registre des risques se trouvent dans les fichiers `raci-*.tex` et `risques-*.tex`.
- Les pages de présentation des écrans se trouvent dans `chapitres/06-interfaces.tex` et `chapitres/09-annexes.tex`. Les images proviennent de la démonstration avec des comptes fictifs.
- Les références sont intégrées dans `chapitres/08-conclusion.tex`. Il n’y a pas de commande BibTeX à lancer.
- Les dates de réunions non attestées et les cinq points communs à US11 et US12 sont explicités dans le texte. Le numéro de groupe ne figure pas sur la couverture.

Pour actualiser une capture, utiliser uniquement des données de démonstration et conserver le nom du fichier sous `figures/`. Vérifier ensuite la page correspondante dans le PDF.
