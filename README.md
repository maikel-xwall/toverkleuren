# Toverkleuren

Kleurapp voor kinderen (4–8 jaar): kleuren, glitter en de tekening komt tot leven.
Installeerbare webapp (PWA), volledig offline, geen account, geen advertenties, geen tracking.

## Ontwikkelen

```bash
npm install
npm run dev        # lokale server (ook bereikbaar vanaf je telefoon op hetzelfde wifi)
npm run build      # productieversie in dist/
npm run art        # kleurplaat-SVG's opnieuw genereren uit tools/art/pages
```

## Mappen

- `src/engine`: tekening (PageView), verf en glitter, effecten- en deeltjeslaag, animator met bouwstenen
- `src/ui`: schermen (start, thema's, kleurplaten, kleurscherm), router, iconen
- `src/audio`: geluiden en muziek (bestanden uit `assets/sounds`, anders tijdelijke synthgeluiden)
- `src/store`: lokale opslag van voortgang en instellingen
- `src/i18n/nl.ts`: alle teksten
- `assets/pages/<thema>`: kleurplaten (SVG + animatie-JSON), themategel en achtergrond
- `assets/sounds`: geluiden (zie README daar)
- `docs/KLEURPLAAT-FORMAAT.md`: het vaste formaat voor kleurplaten
- `.github/workflows/pages.yml`: publiceert naar GitHub Pages bij een push naar `main`
