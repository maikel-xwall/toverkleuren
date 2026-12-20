import './styles.css';
import { route, startRouter } from './ui/router';
import { homeScreen, themesScreen, pagesScreen, galleryScreen, settingsScreen } from './ui/screens';
import { colorScreen } from './ui/color';
import { sound } from './audio/sound';
import { registerSW } from 'virtual:pwa-register';

route(/^$/, homeScreen);
route(/^themas$/, themesScreen);
route(/^thema\/([\w-]+)$/, pagesScreen);
route(/^tekeningen(?:\/(ouder))?$/, galleryScreen);
route(/^instellingen$/, settingsScreen);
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
