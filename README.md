# Live Python voor Jupyter Book 2 · 0.1.0

Kopieer de hele map `live` naast je bestaande `myst.yml`. Voeg aan de bestaande lijst onder project.plugins deze regel toe. Bewaar beide mjs-bestanden bij elkaar.

```yaml
version: 1
project:
  plugins:
    - live/plugin.mjs
site:
  template: book-theme
```

Gebruik een recente JB2 met MyST Anywidget-ondersteuning. De test gebruikte MyST CLI 1.15.0 en Book Theme. Gebruik deze plugin op de betreffende pagina's als enige live uitvoerder. Zet daar geen tweede JupyterLite-sessie aan. Er is geen Python-package voor de plugin nodig.

## Probeer het voorbeeldboek

Voer in deze uitgepakte map met Node 22 of nieuwer uit:

```sh
npx --yes mystmd@1.15.0 build --html
python -m http.server 8000 --directory _build/html
```

Open http://localhost:8000. Het notebook bevat al de opgeslagen resultaten 21 en 42. Klik boven de eerste cel op Live Code, vervang 21 door 33 en kies Alles uitvoeren. Verwacht 33 en 66. Probeer ook de pagina Markdown. De derde cel heeft de tag `disable-execution-cell` en blijft statisch.

Voor vooraf berekende resultaten in Markdown gebruik je in je eigen omgeving met Jupyter, ipykernel en de benodigde Python-pakketten `jupyter book build --html --execute` of `myst build --html --execute`. Voer alleen vertrouwde boeken uit. Zonder --execute blijft bestaande notebookuitvoer beschikbaar en zijn de Markdown-cellen in deze demo aanvankelijk leeg.

## Werking

De MyST-transform voegt vóór iedere uitvoerbare Python-cel een Anywidget toe. De broncel en uitvoer blijven staan. Gewone Python-codeblokken zonder code-cell blijven ongemoeid. De widget gebruikt de aangrenzende Book Theme-cel en de klasse .myst-code. Test na themawijzigingen opnieuw. Bij een onbekende structuur blijft de cel statisch.

- Live Code wisselt de bronweergave voor een eenvoudige teksteditor. Geen CodeMirror of syntaxkleuring tijdens bewerken.
- Shift+Enter voert één cel uit. Alles uitvoeren werkt op volgorde en stopt bij de eerste fout. De browser start met een lege Python-sessie. Opgeslagen uitvoer bevat geen variabelen.
- Een geslaagde uitvoering vervangt de getoonde uitvoer. Bij een fout blijft het vorige resultaat staan. Herstel cel herstelt bron en weergave, zonder Python-variabelen terug te draaien.
- Herstart Python beëindigt ook een vastgelopen worker, herstelt de statische resultaten en bewaart de bewerkingen. Live Code sluiten doet hetzelfde en toont de oorspronkelijke code. Herladen wist wijzigingen.
- Pyodide 0.27.7 wordt bij eerste uitvoering van jsDelivr geladen in een aparte Web Worker. De website moet blob-workers, WebAssembly en toegang tot de CDN toestaan. De worker is geen beveiligingsgrens. Voer alleen vertrouwde code uit.
- Ondersteunt tekst, repr van de laatste expressie en een experimentele PNG-weergave van open Matplotlib-figuren. Imports worden via loadPackagesFromImports geladen. Geen volwaardige Jupyter-kernel, IPython-magics, interactieve invoer, automatische databestanden of rijke widgetuitvoer. Gebruik zichtbare initialisatiecellen. Geen garantie voor PDF, verborgen cellen, hergebruikte fragmenten of andere thema's.

## Regressietest

Bouw eerst de HTML. Installeer daarna in deze map de testafhankelijkheden:

```sh
npm install --no-save playwright@1.66.0 pyodide@0.27.7
npx playwright install chromium
node test.mjs
```

De test serveert de gebouwde HTML en de echte Pyodide-runtime via lokale Playwright-routes. Hij controleert beide formaten, gedeelde variabelen, uitvoer, foutafhandeling en terugkeer naar de statische code. Hij test geen externe CDN-bereikbaarheid, extra Python-pakketten of uitvoering tijdens de build.
