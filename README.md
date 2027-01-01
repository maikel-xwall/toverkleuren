# Toverkleuren

Kleurapp voor kinderen (4–8 jaar): kleuren, glitter en de tekening komt tot leven.
Installeerbare webapp (PWA), volledig offline, geen account, geen advertenties, geen tracking.

Speel online: https://maikel-xwall.github.io/toverkleuren/ — installeren op je telefoon: zie [docs/INSTALLEREN.md](docs/INSTALLEREN.md).

6 thema's × 10 kleurplaten: Prinsessen, Jungle, Kinderboerderij, Huisdieren, Zee, Eenhoorns en feeën.

## Code

De site opent pas na het invullen van een code (`src/poort.ts`). In deze repository staat alleen een versleutelde controle (`src/poort.json`), nooit de code zelf.
Een nieuwe code instellen: `node tools/poort.mjs "nieuwe code"`, daarna publiceren. Alle toestellen vragen er dan opnieuw om.

De code houdt bezoekers tegen, maar is geen echte beveiliging: deze repository en de bestanden van de site zijn openbaar.

## Ontwikkelen

```bash
npm install
npm run dev        # lokale server (ook bereikbaar vanaf je telefoon op hetzelfde wifi)
npm run build      # productieversie in dist/
npm run art        # kleurplaat-SVG's opnieuw genereren uit tools/art/pages
node tools/art/preview.cjs <thema>          # overzichtsplaat van een thema (met Playwright)
node tools/test/leven.cjs <poort> <thema> <id>  # test het tot leven komen in de app (dev-server)
```

## Mappen

- `src/engine`: tekening (PageView), verf en glitter, effecten- en deeltjeslaag, animator met bouwstenen
- `src/ui`: schermen (start, thema's, kleurplaten, kleurscherm), router, iconen
- `src/audio`: geluiden en muziek (bestanden uit `assets/sounds`, anders tijdelijke synthgeluiden)
- `src/store`: lokale opslag van voortgang en instellingen
- `src/i18n/nl.ts`: alle teksten
- `assets/pages/<thema>`: kleurplaten (SVG + animatie-JSON), themategel en achtergrond
- `assets/sounds`: geluiden (zie README daar)
- `tools/poes3d`: Minoes (Pratende poes) en haar kamer in Blender; `model.py` maakt `minoes.bin`, `kamer.py` en `buiten.py` maken de kamers, `kleren.py` maakt `kleren.bin`
- `docs/KLEURPLAAT-FORMAAT.md`: het vaste formaat voor kleurplaten
- `.github/workflows/pages.yml`: publiceert naar GitHub Pages bij een push naar `main`
