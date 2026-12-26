import './styles.css';
import { route, startRouter } from './ui/router';
import { homeScreen, themesScreen, pagesScreen, galleryScreen, settingsScreen, boekjeScreen } from './ui/screens';
import { spellenScreen, spelScreen, levendScreen } from './ui/spellen';
import { colorScreen } from './ui/color';
import { lerenScreen, categorieScreen, leerSpelScreen } from './ui/leren';
import { sound } from './audio/sound';
import { registerSW } from 'virtual:pwa-register';

route(/^$/, homeScreen);
route(/^themas$/, themesScreen);
route(/^thema\/([\w-]+)$/, pagesScreen);
route(/^tekeningen(?:\/(ouder))?$/, galleryScreen);
route(/^instellingen$/, settingsScreen);
route(/^boekje$/, boekjeScreen);
route(/^spelletjes$/, spellenScreen);
route(/^levend$/, levendScreen);
route(/^spel\/(\w+)$/, spelScreen);
route(/^leren$/, lerenScreen);
route(/^leren\/(\w+)$/, categorieScreen);
route(/^leer\/(\w+)$/, leerSpelScreen);
route(/^kleur\/([\w-]+)\/([\w-]+)$/, colorScreen);

// geluid mag pas na de eerste aanraking
addEventListener('pointerdown', () => sound.unlock(), { once: true, capture: true });
// geen zoom / contextmenu / tekst selecteren door kinderhanden
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });

startRouter(document.getElementById('app')!);
if (import.meta.env.PROD) registerSW({ immediate: true });

const splash = document.getElementById('splash');
if (splash) setTimeout(() => { splash.classList.add('weg'); setTimeout(() => splash.remove(), 500); }, 700);
