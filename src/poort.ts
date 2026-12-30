// The door of the site: first the code, then the app. Until then nothing of the app is loaded, and there is no manifest or
// service worker, so a phone cannot install it either. The code itself is nowhere in this repository: poort.json only holds
// a salted, slow hash. Another code: node tools/poort.mjs "new code". Every device then asks for it again.
// Mind: this keeps visitors out, not someone who reads the source; the repository and its files are public.
import './poort.css';
import slot from './poort.json';

const SLEUTEL = 'speelparadijs:poort';
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const tekst = (s: string) => new TextEncoder().encode(s);
/** Capitals, spaces and dashes make no difference. */
const netjes = (s: string) => s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '');

async function sleutelVan(code: string) {
  const k = await crypto.subtle.importKey('raw', tekst(netjes(code)), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: tekst(slot.zout), iterations: slot.rondes }, k, 256));
}
const past = async (sleutel: string | null) => !!sleutel && hex(await crypto.subtle.digest('SHA-256', tekst(sleutel))) === slot.controle;
const bewaard = () => { try { return localStorage.getItem(SLEUTEL); } catch { return null; } };
const bewaar = (s: string) => { try { localStorage.setItem(SLEUTEL, s); } catch { /* then it asks again next time */ } };

// Chrome tells when the app can be installed; that can be before our button is there.
type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };
let installeer: InstallEvent | null = null, bijInstalleer = () => {};
addEventListener('beforeinstallprompt', e => { if (vraagt) { e.preventDefault(); installeer = e as InstallEvent; bijInstalleer(); } });
let vraagt = false;

function open() {
  if (!document.querySelector('link[rel=manifest]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'manifest', href: 'manifest.webmanifest' }));
  return import('./main');
}

const maak = <K extends keyof HTMLElementTagNameMap>(soort: K, klas: string, inhoud = '') => { const e = document.createElement(soort); e.className = klas; e.textContent = inhoud; return e; };

// A device that was here before first shows the version it kept, which may still know another code. As soon as the new version
// has arrived the door reloads; the code that was just typed is tried again by itself.
const PROBEER = 'speelparadijs:poort-probeer';
const onthoud = (s: string) => { try { sessionStorage.setItem(PROBEER, s); } catch { /* then it is typed again */ } };
const typte = () => { try { const s = sessionStorage.getItem(PROBEER); sessionStorage.removeItem(PROBEER); return s ?? ''; } catch { return ''; } };
/** Is there a newer version of the site online than the one that is on screen? */
async function nieuwer() {
  try {
    const html = await (await fetch(`index.html?${Date.now()}`, { cache: 'no-store' })).text(), hier = document.querySelector<HTMLScriptElement>('script[type=module][src]')?.src.split('/').pop();
    return !!hier && html.includes('<script') && !html.includes(hier);
  } catch { return false; }
}

function vraagCode() {
  vraagt = true;
  document.getElementById('splash')?.remove();
  const laag = maak('div', 'poort'), kaart = maak('form', 'poort-kaart');
  const beeld = Object.assign(maak('img', 'poort-beeld'), { src: 'icons/icon-192.png', alt: '' });
  const veld = Object.assign(maak('input', 'poort-veld'), { type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, enterKeyHint: 'go', placeholder: 'Code', maxLength: 60 });
  veld.setAttribute('aria-label', 'Code');
  if (slot.cijfers) veld.inputMode = 'numeric';
  const melding = maak('p', 'poort-melding'), knop = maak('button', 'poort-knop', 'Openen');
  melding.setAttribute('role', 'alert');
  kaart.append(beeld, maak('h1', '', "Mila's Speelparadijs"), maak('p', '', 'Vul de code in om binnen te komen.'), veld, melding, knop);
  laag.append(kaart); document.body.append(laag); veld.focus();
  veld.addEventListener('input', () => { melding.textContent = ''; });
  let bezig = false;
  navigator.serviceWorker?.addEventListener('controllerchange', () => { if (!vraagt || kaart.querySelector('h1')?.textContent === 'Gelukt!') return; onthoud(veld.value); location.reload(); });
  const eerder = typte();
  kaart.addEventListener('submit', async e => {
    e.preventDefault(); if (bezig) return; if (!netjes(veld.value)) { melding.textContent = 'Vul eerst de code in.'; veld.focus(); return; }
    bezig = true; knop.disabled = true; knop.textContent = 'Even kijken…'; melding.textContent = '';
    const s = await sleutelVan(veld.value).catch(() => null), goed = await past(s);
    if (!goed && await nieuwer()) {                       // the kept version is old: fetch the new one, then this code is tried again
      melding.textContent = 'De site wordt even bijgewerkt…'; onthoud(veld.value);
      const r = await navigator.serviceWorker?.getRegistration(); void r?.update().catch(() => {});
      setTimeout(() => location.reload(), r ? 20000 : 300); return;
    }
    bezig = false; knop.disabled = false; knop.textContent = 'Openen';
    if (!goed) { melding.textContent = 'Deze code klopt niet. Probeer het nog eens.'; kaart.classList.remove('schud'); void kaart.offsetWidth; kaart.classList.add('schud'); veld.select(); return; }
    bewaar(s!); void open();
    if (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone) { vraagt = false; laag.remove(); } else klaar(laag, kaart);
  });
  if (eerder) { veld.value = eerder; kaart.requestSubmit(); }
}

/** The code was right: offer to install the app, or just play. */
function klaar(laag: HTMLElement, kaart: HTMLElement) {
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), android = /Android/.test(navigator.userAgent);
  const uitleg = maak('p', '', iphone ? 'Tik in Safari op het deel-icoon (vierkantje met pijl) en kies "Zet op beginscherm". Vul de code daarna in de app nog één keer in.'
    : android ? 'Tik rechtsboven op de drie puntjes en kies "App installeren".' : 'Klik in de adresbalk op het installatie-icoon om hem als app te installeren.');
  const knop = maak('button', 'poort-knop', 'Installeren'), spelen = maak('button', 'poort-knop licht', 'Nu spelen');
  knop.type = spelen.type = 'button'; knop.hidden = true;
  bijInstalleer = () => { knop.hidden = false; uitleg.textContent = 'Zet hem als app op dit toestel, dan werkt hij ook zonder internet.'; };
  if (installeer) bijInstalleer();
  const dicht = () => { vraagt = false; bijInstalleer = () => {}; laag.remove(); };
  knop.addEventListener('click', async () => { const e = installeer; if (!e) return; installeer = null; await e.prompt(); await e.userChoice; dicht(); });
  spelen.addEventListener('click', dicht);
  kaart.replaceChildren(kaart.querySelector('.poort-beeld')!, maak('h1', '', 'Gelukt!'), uitleg, knop, spelen);
}

if (import.meta.env.DEV) void open(); else void past(bewaard()).then(ok => ok ? void open() : vraagCode());
