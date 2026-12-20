# Kleurplaatformaat

Een nieuwe kleurplaat toevoegen = twee bestanden in `assets/pages/<thema>/` zetten, zonder code te wijzigen:

- `<id>.svg`: de tekening
- `<id>.json`: wat er gebeurt als de tekening tot leven komt

Een thema is een map met `theme.json`, `tegel.svg` (illustratie voor de themakeuze) en `achtergrond.svg`
(de achtergrond die verschijnt bij het tot leven komen; mag CSS-animaties bevatten).

## De SVG

- `viewBox="0 0 1000 1000"`, geen vaste breedte of hoogte.
- **Kleurbaar vlak:** een gesloten `<path class="region" id="unieke-id" d="…"/>`. Vlakken die later in het bestand
  staan, liggen bovenop eerdere. Maak vlakken groot genoeg voor kindervingers (bij voorkeur ≥ 50 px doorsnede).
- **Contourlijnen:** `<path class="line" fill="none" stroke="#2b2233" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" …/>`
  (minimaal 8 px), boven de vlakken. Lijnen reageren niet op tikken.
- **Vaste zwarte of witte vormen** (pupillen, glimlichtjes): `class="ink"`. Die zijn niet kleurbaar.
- **Bewegende delen:** `<g data-part="staart" data-pivot="290 500">…</g>` met de eigen vlakken en lijnen erin.
  `data-pivot` is het draaipunt (x y in tekeningcoördinaten). Delen mogen in elkaar zitten (bijvoorbeeld een oog in een oogsteel).
  Zet geen `transform` op delen.
- Het deel `figuur` is de hele figuur. Ontbreekt het, dan wordt de hele tekening automatisch het figuurdeel.

## Het animatiebestand (`<id>.json`)

```json
{
  "titel": "Vis",
  "volgorde": 1,
  "geluid": "dier-vis",
  "verhaal": "Dit is Vin, het visje. Vin ademt onder water met zijn kieuwen. ...",
  "duur": 7,
  "figuur": [ { "type": "zwem", "afstand": 170, "snelheid": 0.14 } ],
  "delen": {
    "staart": [ { "type": "wiebel", "hoek": 20, "snelheid": 2.6 } ],
    "oog": [ { "type": "knipper", "elke": 2.2 } ]
  },
  "deeltjes": [ { "type": "belletjes", "bij": [760, 520], "deel": "figuur", "per_seconde": 3 } ],
  "geluiden": [ { "op": 0.4, "naam": "dier-vis" } ]
}
```

- `volgorde`: plaats in de lijst van het thema. `duur`: seconden (6–8).
- `figuur`: bewegingen van de hele figuur. `delen`: bewegingen per `data-part`.
- Elke beweging mag `van` en `tot` (seconden) hebben. Alles start en eindigt zacht en komt weer in de rusthouding terug.
- `snelheid` is in herhalingen per seconde, `fase` (0..1) verschuift de beweging in de tijd.

### Bouwstenen

| type | wat | parameters |
|---|---|---|
| `wiebel` | heen en weer draaien rond het draaipunt | `hoek` (graden), `midden` (graden verschuiving), `snelheid`, `fase` |
| `klapper` | klapperen (vleugels, vinnen) | `as`: `draai` (standaard, met `hoek`) of `x`/`y` (inklappen, met `diepte` 0..1) |
| `stuiter` | springen met inveren | `hoogte`, `snelheid` |
| `zweef` | zacht op en neer (en eventueel opzij) | `hoogte`, `breedte`, `snelheid` |
| `zwem` | heen en weer bewegen, omdraaien bij de keerpunten | `afstand`, `snelheid`, `deining`, `omdraaien` (false = zijwaarts lopen) |
| `draai` | rondjes draaien | `rondjes` (binnen `van`–`tot`) |
| `knipper` | knipperen (schaal in hoogte) | `elke` (seconden), `fase` |
| `pulseer` | groter/kleiner | `schaal` (bijv. 0.08), `plat` (true = breed/plat zoals een kwal) |

Extra bij elke beweging: `dx`, `dy` (vaste verschuiving).

### Deeltjes

`belletjes`, `sterren`, `hartjes`, `noten`, `confetti`, `toverstof`, `wolkjes`, `druppels`, `zzz`, `blaadjes`.
Velden: `bij` [x, y] (in de rusthouding), `deel` (volgt dat deel mee), `per_seconde`, `van`, `tot`,
`richting` (graden, 0 = omhoog), `kracht`.

### Geluid

`geluid` klinkt bij de start, `geluiden` op vaste momenten. Namen verwijzen naar bestanden in `assets/sounds/`
(zie de README daar).

`verhaal` is een kort, leerzaam verhaaltje (±35 woorden, ±15 seconden) dat wordt voorgelezen terwijl de tekening beweegt,
met ondertitels in beeld. De app zet er zelf een kleurzin voor ("Wauw, jij koos veel rood!"). Zolang het verhaal loopt blijft de
tekening bewegen; daarna volgen Wauw en de eindknoppen. Voorlezen gebeurt met de Nederlandse stem van het apparaat, of met een
ingesproken bestand `assets/sounds/verhaal-<thema>-<id>.mp3` als dat er is. Ouders kunnen voorlezen uitzetten bij Instellingen.

## Hulpmiddel

De huidige kleurplaten zijn gemaakt met `npm run art` (scripts in `tools/art/pages/`). Een illustrator kan
de gegenereerde SVG's in `assets/pages/` ook gewoon vervangen door zelfgetekende SVG's in dit formaat.
