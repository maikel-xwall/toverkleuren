// Geluidenspel V6: titel > instellingen > thema > spel > uitslag.
// Alle schermen worden als één laag boven het Construct-canvas getekend; de layouts bepalen welk scherm in beeld is.
import { categories, visualFor, answerFor, soundsAlike } from './content.js';
import { VoicePlayer } from './voice.js';
import { KLEUR, SPELERS, ICOON, LOGO, KAART, SCENES, TOT_ONDER, fotoVan, bestand, vorm, klok, medaille } from './beeld.js';

const $ = (s, r = document) => r.querySelector(s);
const h = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wacht = ms => new Promise(r => setTimeout(r, ms));

const translations = {
 nl: { title: 'Geluidenspel', touch: 'Raak de muur aan om te beginnen', home: 'Beginscherm', settings: 'Instellingen', choose: 'Kies een thema', players: 'Spelers', rounds: 'Rondes', difficulty: 'Niveau', lang: 'Taal', easy: 'Makkelijk', normal: 'Normaal', hard: 'Moeilijk', back: 'Terug', next: 'Opnieuw', listen: 'Luister goed!', which: 'Welk geluid hoor je?', pick: 'Raak het juiste antwoord!', sum: 'Hoeveel is het?', rhyme: 'Raak het rijmwoord!', initial: 'Raak de beginletter!', round: 'Ronde', player: 'Speler', correct: 'Goed gedaan!', wrong: 'Probeer het nog eens!', done: 'Fantastisch gespeeld!', first: 'In één keer goed', streak: 'Beste reeks', points: 'punten', replay: 'Speel geluid opnieuw', music: 'Muziek', words: 'Woord tonen', voice: 'Gesproken feedback', sound: 'Geluid', bronze: 'Brons', silver: 'Zilver', gold: 'Goud', tie: 'Gedeelde eerste plaats', winner: 'Winnaar', pictures: 'plaatjes', on: 'aan', off: 'uit' },
 en: { title: 'Sound Challenge', touch: 'Touch the wall to start', home: 'Home', settings: 'Settings', choose: 'Choose a theme', players: 'Players', rounds: 'Rounds', difficulty: 'Level', lang: 'Language', easy: 'Easy', normal: 'Normal', hard: 'Hard', back: 'Back', next: 'Play again', listen: 'Listen carefully!', which: 'Which sound do you hear?', pick: 'Touch the correct answer!', sum: 'How much is it?', rhyme: 'Touch the rhyming word!', initial: 'Touch the first letter!', round: 'Round', player: 'Player', correct: 'Well done!', wrong: 'Try again!', done: 'Fantastic work!', first: 'Correct first try', streak: 'Best streak', points: 'points', replay: 'Play sound again', music: 'Music', words: 'Show word', voice: 'Spoken feedback', sound: 'Sound', bronze: 'Bronze', silver: 'Silver', gold: 'Gold', tie: 'Shared first place', winner: 'Winner', pictures: 'pictures', on: 'on', off: 'off' },
 de: { title: 'Geräusche-Spiel', touch: 'Berühre die Wand, um zu beginnen', home: 'Startseite', settings: 'Einstellungen', choose: 'Wähle ein Thema', players: 'Spieler', rounds: 'Runden', difficulty: 'Stufe', lang: 'Sprache', easy: 'Leicht', normal: 'Normal', hard: 'Schwer', back: 'Zurück', next: 'Nochmal', listen: 'Hör gut zu!', which: 'Welches Geräusch hörst du?', pick: 'Berühre die richtige Antwort!', sum: 'Wie viel ist das?', rhyme: 'Berühre das Reimwort!', initial: 'Berühre den Anfangsbuchstaben!', round: 'Runde', player: 'Spieler', correct: 'Gut gemacht!', wrong: 'Versuch es noch einmal!', done: 'Fantastisch gespielt!', first: 'Beim ersten Versuch', streak: 'Beste Serie', points: 'Punkte', replay: 'Ton erneut abspielen', music: 'Musik', words: 'Wort anzeigen', voice: 'Sprachfeedback', sound: 'Ton', bronze: 'Bronze', silver: 'Silber', gold: 'Gold', tie: 'Geteilter erster Platz', winner: 'Gewinner', pictures: 'Bilder', on: 'an', off: 'aus' },
 fr: { title: 'Jeu des sons', touch: 'Touche le mur pour commencer', home: 'Accueil', settings: 'Réglages', choose: 'Choisis un thème', players: 'Joueurs', rounds: 'Manches', difficulty: 'Niveau', lang: 'Langue', easy: 'Facile', normal: 'Normal', hard: 'Difficile', back: 'Retour', next: 'Rejouer', listen: 'Écoute bien !', which: 'Quel bruit entends-tu ?', pick: 'Touche la bonne réponse !', sum: 'Combien ça fait ?', rhyme: 'Touche la rime !', initial: 'Touche la première lettre !', round: 'Manche', player: 'Joueur', correct: 'Bien joué !', wrong: 'Essaie encore !', done: 'Fantastique, bien joué !', first: 'Du premier coup', streak: 'Meilleure série', points: 'points', replay: 'Réécouter le son', music: 'Musique', words: 'Afficher le mot', voice: 'Voix', sound: 'Son', bronze: 'Bronze', silver: 'Argent', gold: 'Or', tie: 'Premiers ex æquo', winner: 'Gagnant', pictures: 'images', on: 'oui', off: 'non' },
 es: { title: 'Juego de sonidos', touch: 'Toca la pared para empezar', home: 'Inicio', settings: 'Ajustes', choose: 'Elige un tema', players: 'Jugadores', rounds: 'Rondas', difficulty: 'Nivel', lang: 'Idioma', easy: 'Fácil', normal: 'Normal', hard: 'Difícil', back: 'Atrás', next: 'Otra vez', listen: '¡Escucha bien!', which: '¿Qué sonido oyes?', pick: '¡Toca la respuesta correcta!', sum: '¿Cuánto es?', rhyme: '¡Toca la rima!', initial: '¡Toca la primera letra!', round: 'Ronda', player: 'Jugador', correct: '¡Muy bien!', wrong: '¡Inténtalo otra vez!', done: '¡Fantástico, bien jugado!', first: 'A la primera', streak: 'Mejor racha', points: 'puntos', replay: 'Repetir el sonido', music: 'Música', words: 'Mostrar palabra', voice: 'Voz', sound: 'Sonido', bronze: 'Bronce', silver: 'Plata', gold: 'Oro', tie: 'Empate', winner: 'Ganador', pictures: 'imágenes', on: 'sí', off: 'no' }
};
const TALEN = [['nl', 'Nederlands'], ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español']];

// Maten zijn in pixels op een scherm van 1920 x 1080 en schalen mee met het canvas (1920 px = 100cqw).
const cqw = n => (n / 19.2).toFixed(3) + 'cqw';
const maat = s => s.replace(/(-?\d*\.?\d+)px/g, (_, n) => cqw(+n));
const css = maat(`
#xw-sound-v2{position:fixed;z-index:20;overflow:hidden;isolation:isolate;container-type:size;box-sizing:border-box;cursor:none;touch-action:manipulation;user-select:none;-webkit-user-select:none;font-family:RubikXW,Rubik,'Arial Rounded MT Bold',Arial,sans-serif;font-weight:700;color:#14213D;background:#fff}
#xw-sound-v2 *{box-sizing:border-box}
#xw-sound-v2 button{font:inherit;color:inherit;border:0;margin:0;padding:0;background:none;cursor:inherit;touch-action:manipulation}
#xw-sound-v2 h1,#xw-sound-v2 h2,#xw-sound-v2 p{margin:0;font-size:inherit;font-weight:inherit}
#xw-sound-v2 img{display:block;pointer-events:none;-webkit-user-drag:none}
#xw-sound-v2 .ic{width:1.1em;height:1.1em;flex:none;display:block}
#xw-sound-v2 .scene{position:absolute;inset:0;overflow:hidden;background:#fff}
#xw-sound-v2 .kop{position:absolute;left:0;top:0;width:1920px;height:158px;background:#fff;z-index:3}
#xw-sound-v2 .rand{position:absolute;top:34px;height:90px;display:flex;align-items:center;justify-content:center;gap:16px;padding:0 34px;background:#fff;border:5px solid #14213D;border-radius:45px;font-size:36px}
#xw-sound-v2 .rand.links{left:36px}#xw-sound-v2 .rand.rechts{right:36px}
#xw-sound-v2 .rand.vol{background:#14213D;color:#fff}
#xw-sound-v2 .kop h1{position:absolute;left:460px;width:1000px;top:38px;text-align:center;font-weight:900;font-size:74px;line-height:80px;letter-spacing:-2px;white-space:nowrap}
/* titel */
#xw-sound-v2 .paneel{position:absolute;top:0;width:480px;height:640px;overflow:hidden}
#xw-sound-v2 .paneel img{position:absolute;opacity:0}
#xw-sound-v2 .paneel img.op{opacity:1;animation:xwomhoog .5s cubic-bezier(.2,.9,.3,1.15) both}
@keyframes xwomhoog{from{translate:0 360px}to{translate:0 0}}
#xw-sound-v2 .titel{position:absolute;left:0;top:640px;width:1920px;height:440px;background:#fff}
#xw-sound-v2 .titel h1{position:absolute;left:0;width:1920px;top:24px;height:262px;line-height:262px;text-align:center;font-weight:900;letter-spacing:-.034em;white-space:nowrap}
#xw-sound-v2 .begin{position:absolute;left:430px;top:308px;width:1060px;height:96px;border-radius:48px;background:#14213D;color:#fff;font-size:50px;display:flex;align-items:center;justify-content:center;white-space:nowrap;animation:xwadem 1.8s ease-in-out infinite}
@keyframes xwadem{50%{transform:scale(1.035)}}
#xw-sound-v2 .logo{position:absolute;display:block;color:#14213D}
#xw-sound-v2 .titel .logo{left:56px;top:326px;width:200px}
#xw-sound-v2 .titel .rand{top:314px;height:84px;font-size:32px;right:36px;padding:0 28px}
/* instellingen */
#xw-sound-v2 .blok{position:absolute;padding:26px 44px 36px;display:flex;flex-direction:column;gap:18px}
#xw-sound-v2 .blok h2{font-weight:900;font-size:58px;line-height:64px;letter-spacing:-1px}
#xw-sound-v2 .keuzes{flex:1;min-height:0;display:grid;grid-auto-rows:minmax(0,1fr);gap:16px}
#xw-sound-v2 .keuze{position:relative;border-radius:22px;background:var(--licht);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-size:42px;line-height:1.05;text-align:center;border:9px solid transparent}
#xw-sound-v2 .keuze.aan{background:#fff;color:#14213D;border-color:#14213D}
#xw-sound-v2 .keuze.drie{grid-column:span 3}#xw-sound-v2 .keuze.twee{grid-column:span 2;font-size:38px}
#xw-sound-v2 .keuze b{font-weight:900;font-size:88px;line-height:.9}
#xw-sound-v2 .keuze small{font-size:27px;font-weight:500}
#xw-sound-v2 .keuze.rij{flex-direction:row;justify-content:space-between;padding:0 26px;font-size:36px;text-align:left}
#xw-sound-v2 .keuze.rij.aan{border-color:#fff}
#xw-sound-v2 .poppetjes{display:flex;gap:4px;font-size:62px}
#xw-sound-v2 .poppetjes .ic{width:1em;height:1em}
#xw-sound-v2 .minis{display:grid;gap:8px;justify-content:center}
#xw-sound-v2 .minis i{width:36px;height:36px;border-radius:8px;background:currentColor}
#xw-sound-v2 .knopje{position:relative;flex:none;width:92px;height:50px;border-radius:25px;background:#0B1326}
#xw-sound-v2 .knopje:after{content:'';position:absolute;left:6px;top:6px;width:38px;height:38px;border-radius:50%;background:#fff}
#xw-sound-v2 .aan .knopje{background:#2C9C5E}#xw-sound-v2 .aan .knopje:after{left:48px}
#xw-sound-v2 .voet{position:absolute;left:0;top:922px;width:1920px;height:158px;background:#fff;display:flex;align-items:center;justify-content:center}
#xw-sound-v2 .voet .verder{width:1060px;height:112px;border-radius:56px;background:#14213D;color:#fff;font-weight:900;font-size:58px;letter-spacing:-1px;display:flex;align-items:center;justify-content:center;gap:24px}
/* thema's */
#xw-sound-v2 .themas{position:absolute;left:0;top:158px;width:1920px;height:922px;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(4,1fr)}
#xw-sound-v2 .thema{position:relative;overflow:hidden;background:var(--vlak);color:var(--tekst)}
#xw-sound-v2 .thema:last-child:nth-child(6n+5){grid-column:span 2}
#xw-sound-v2 .thema span.naam{position:absolute;left:8px;right:8px;bottom:12px;height:62px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:31px;line-height:31px;text-align:center;letter-spacing:-.4px}
#xw-sound-v2 .thema .plaat{position:absolute;left:20px;right:20px;top:14px;height:142px;display:flex;align-items:center;justify-content:center;gap:14px}
#xw-sound-v2 .thema .plaat img{height:142px;max-width:250px;object-fit:contain;min-width:0}
#xw-sound-v2 .thema .plaat.meer img{height:112px;max-width:112px}
#xw-sound-v2 .thema .groot{font-weight:900;font-size:112px;line-height:1;letter-spacing:-3px}
#xw-sound-v2 .thema .tekening{height:130px;width:130px}
#xw-sound-v2 .vormen{display:flex;gap:10px}#xw-sound-v2 .vormen .tekening{width:82px;height:82px}
#xw-sound-v2 .stalen{display:grid;grid-template-columns:repeat(3,62px);gap:10px}#xw-sound-v2 .stalen i{height:58px;border-radius:12px;border:4px solid #fff}
#xw-sound-v2 .thema.gekozen:before{content:'';position:absolute;inset:0;border:12px solid #fff;z-index:2}
/* spel */
#xw-sound-v2 .vraag{position:absolute;left:520px;top:26px;width:880px;height:106px;border-radius:53px;background:#F2583A;color:#fff;display:flex;align-items:center;justify-content:center;gap:18px;font-weight:900;letter-spacing:-1px;white-space:nowrap}
#xw-sound-v2 .vraag .ic{width:62px;height:62px}
#xw-sound-v2 .vraag.speelt .ic{animation:xwklink .5s ease-in-out infinite alternate}
@keyframes xwklink{to{transform:scale(1.18)}}
#xw-sound-v2 .thema-naam{position:absolute;right:36px;top:30px;width:460px;text-align:right;font-size:36px;line-height:44px;white-space:nowrap}
#xw-sound-v2 .thema-naam em{font-style:normal;font-weight:500}
#xw-sound-v2 .voortgang{position:absolute;right:36px;top:90px;width:400px;height:26px;display:flex;gap:6px}
#xw-sound-v2 .voortgang i{flex:1;border-radius:6px;background:#D9DDE6}#xw-sound-v2 .voortgang i.klaar{background:#F2583A}#xw-sound-v2 .voortgang i.nu{background:#14213D}
#xw-sound-v2 .baan{position:absolute;top:158px;height:922px;background:var(--vlak);color:var(--tekst);overflow:hidden}
#xw-sound-v2 .baan-kop{position:absolute;left:30px;right:30px;top:18px;height:92px;display:flex;align-items:center;justify-content:space-between;font-weight:900;font-size:56px;letter-spacing:-1px;white-space:nowrap}
#xw-sound-v2 .baan-kop .points{font-size:80px}
#xw-sound-v2 .answers{position:absolute;inset:0}
#xw-sound-v2 .answer{position:absolute;border-radius:22px;background:var(--licht);color:#14213D;overflow:hidden;animation:xwpop .24s both}
#xw-sound-v2 .answer .beeld{position:absolute;inset:16px;display:flex;align-items:center;justify-content:center}
#xw-sound-v2 .answer .beeld img{width:100%;height:100%;object-fit:contain}
#xw-sound-v2 .answer .beeld.onder{bottom:0}#xw-sound-v2 .answer .beeld.onder img{object-position:bottom}
#xw-sound-v2 .answer .beeld.vol{inset:0}#xw-sound-v2 .answer .beeld.vol img{object-fit:cover;object-position:50% 18%}
#xw-sound-v2 .answer .beeld b{font-weight:900;line-height:1;letter-spacing:-.03em}
#xw-sound-v2 .answer .beeld .tekening{width:88%;height:88%}
#xw-sound-v2 .answer .beeld .appels{display:grid;justify-content:center;align-content:center;gap:6px}
#xw-sound-v2 .answer .beeld.kleur{inset:14px;border-radius:14px;border:6px solid #fff}
@keyframes xwpop{from{transform:scale(.8);opacity:0}}
#xw-sound-v2 .answer .kruis{position:absolute;inset:0;display:none;align-items:center;justify-content:center;color:#fff}#xw-sound-v2 .answer .kruis .ic{width:130px;height:130px}
#xw-sound-v2 .answer.wrong{animation:xwschud .3s}#xw-sound-v2 .answer.wrong .kruis{display:flex}#xw-sound-v2 .answer.wrong .beeld{opacity:.32;filter:grayscale(1)}
@keyframes xwschud{25%,75%{transform:translateX(8px)}50%{transform:translateX(-8px)}}
#xw-sound-v2 .answer.gone{pointer-events:none;background:color-mix(in srgb,var(--licht) 45%,transparent)}#xw-sound-v2 .answer.gone .beeld{opacity:.16}
#xw-sound-v2 .answer.good{z-index:2;background:#2C9C5E;color:#fff;border:12px solid #fff;animation:xwgoed .45s both}
#xw-sound-v2 .answer.good .beeld{inset:12px}#xw-sound-v2 .answer.good .beeld.onder{bottom:0}#xw-sound-v2 .answer.good .beeld.vol{inset:0}
@keyframes xwgoed{40%{transform:scale(1.08)}}
#xw-sound-v2 .baan.klaar .answer:not(.good){opacity:.35;pointer-events:none;transition:opacity .25s}
#xw-sound-v2 .tussen{position:absolute;left:30px;right:30px;top:124px;bottom:30px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:44px;text-align:center;font-weight:900;letter-spacing:-1px}
#xw-sound-v2 .staafjes{display:flex;align-items:center;gap:20px;height:260px}
#xw-sound-v2 .staafjes i{width:34px;height:100%;border-radius:17px;background:currentColor;transform:scaleY(.3);animation:xwstaaf .7s ease-in-out infinite alternate}
@keyframes xwstaaf{to{transform:scaleY(1)}}
#xw-sound-v2 .succes{position:absolute;left:30px;right:30px;top:124px;bottom:30px;border-radius:26px;background:#2C9C5E;border:12px solid #fff;color:#fff;overflow:hidden;animation:xwpop .25s both}
#xw-sound-v2 .succes .beeld{position:absolute;left:36px;right:36px;top:30px;bottom:236px;display:flex;align-items:center;justify-content:center;color:#fff}
#xw-sound-v2 .succes .beeld img{max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}
#xw-sound-v2 .succes .beeld.vol{left:0;right:0;top:0}#xw-sound-v2 .succes .beeld.vol img{object-fit:cover;object-position:50% 18%}
#xw-sound-v2 .succes .beeld.onder img{object-position:bottom}
#xw-sound-v2 .succes .beeld .tekening{width:80%;height:80%}
#xw-sound-v2 .succes .beeld b{font-weight:900;line-height:1}
#xw-sound-v2 .succes .beeld .appels{display:grid;justify-content:center;align-content:center;gap:10px}
#xw-sound-v2 .succes .beeld.kleur{border-radius:18px;border:8px solid #fff}
#xw-sound-v2 .succes .woord{position:absolute;left:12px;right:12px;bottom:118px;height:104px;display:flex;align-items:center;justify-content:center;font-weight:900;letter-spacing:-1px;line-height:1;text-align:center;text-wrap:balance}
#xw-sound-v2 .succes div.onder{position:absolute;left:12px;right:12px;bottom:26px;height:80px;display:flex;align-items:center;justify-content:center;gap:16px;font-size:44px;white-space:nowrap}
#xw-sound-v2 .succes div.onder .ic{width:64px;height:64px}
#xw-sound-v2 .feedback{position:absolute;left:24px;right:150px;top:20px;height:88px;padding:0 14px;z-index:4;pointer-events:none;border-radius:44px;background:#14213D;color:#fff;line-height:1.05;text-align:center;text-wrap:balance;display:none;align-items:center;justify-content:center}
#xw-sound-v2 .feedback.zie{display:flex;animation:xwpop .2s both}
#xw-sound-v2 .pointfloat{position:absolute;z-index:6;pointer-events:none;color:#fff;background:#14213D;border-radius:40px;padding:10px 26px;font-size:52px;font-weight:900;translate:-50% -50%;animation:xwpunten 1s ease-out forwards}
@keyframes xwpunten{60%{opacity:1}to{transform:translateY(-120px);opacity:0}}
#xw-sound-v2 .particle{position:absolute;z-index:5;pointer-events:none;width:24px;height:24px;animation:xwspat .8s ease-out forwards}
@keyframes xwspat{to{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}
#xw-sound-v2 .wave{position:absolute;z-index:5;width:80px;height:80px;margin:-40px;border:10px solid #fff;border-radius:50%;pointer-events:none;animation:xwring .6s forwards}
@keyframes xwring{to{transform:scale(6);opacity:0}}
#xw-sound-v2 .intro{position:absolute;inset:0;background:var(--vlak);color:var(--tekst)}
#xw-sound-v2 .intro h1{position:absolute;left:0;right:0;bottom:120px;text-align:center;font-weight:900;font-size:130px;letter-spacing:-3px}
#xw-sound-v2 .intro .plaat{position:absolute;left:460px;top:90px;width:1000px;height:640px;display:flex;align-items:center;justify-content:center;gap:40px}
#xw-sound-v2 .intro .plaat img{height:100%;max-width:100%;object-fit:contain;min-width:0;animation:xwpop .3s both}#xw-sound-v2 .intro .plaat.meer img{height:46%}
#xw-sound-v2 .intro .groot{font-size:420px;font-weight:900;line-height:1;letter-spacing:-12px}#xw-sound-v2 .intro .tekening{height:560px;width:560px}
#xw-sound-v2 .intro .vormen .tekening{width:290px;height:290px}#xw-sound-v2 .intro .stalen{grid-template-columns:repeat(3,240px);gap:30px}#xw-sound-v2 .intro .stalen i{height:220px;border-radius:30px;border-width:10px}
/* uitslag */
#xw-sound-v2 .uit{position:absolute;top:158px;height:922px;background:var(--vlak);color:var(--tekst);text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:30px 20px 34px}
#xw-sound-v2 .uit h2{font-weight:900;font-size:60px;line-height:66px;letter-spacing:-1px;white-space:nowrap}
#xw-sound-v2 .uit .plek{height:64px;display:flex;align-items:center;gap:14px;font-size:38px;white-space:nowrap;padding:0 30px;border-radius:32px}
#xw-sound-v2 .uit .plek.eerst{background:#14213D;color:#fff}
#xw-sound-v2 .uit .bigscore{font-weight:900;font-size:250px;line-height:210px;letter-spacing:-9px}
#xw-sound-v2 .uit .eenheid{font-size:38px;margin-top:10px}
#xw-sound-v2 .medaille{height:190px;width:152px;display:block}
#xw-sound-v2 .uit .rij{display:flex;gap:16px;align-self:stretch;justify-content:center}
#xw-sound-v2 .metric{flex:1;max-width:330px;background:var(--licht);border-radius:22px;padding:20px 10px 16px;font-size:27px;line-height:30px;font-weight:500;color:#14213D}
#xw-sound-v2 .metric strong{display:block;font-weight:900;font-size:66px;line-height:74px;letter-spacing:-1px}
#xw-sound-v2 .uit.ruim .medaille{height:250px;width:200px}#xw-sound-v2 .uit.smal .metric strong{font-size:52px}#xw-sound-v2 .uit.smal .metric{padding:16px 4px 12px;font-size:24px;line-height:26px}
`);

const PRAISE = ['super', 'fantastic', 'right', 'listened'];
const TITELFOTOS = [ // vier panelen; elk paneel wisselt rustig van foto
 { kleur: KLEUR.geel, fotos: [['haan', 14, 110, 800], ['uil', 40, 90, 420], ['gitaar', -120, 200, 820]] },
 { kleur: KLEUR.blauw, fotos: [['trompet', -52, 130, 590, -24], ['schaap', -40, 150, 660], ['tractor', -90, 170, 720]] },
 { kleur: KLEUR.rood, fotos: [['koe', 8, 150, 900], ['drum', -30, 170, 540], ['paard', -260, 80, 900]] },
 { kleur: KLEUR.groen, fotos: [['papegaai', -40, 60, 760], ['leeuw', -330, 90, 860], ['saxofoon', -30, 60, 560]] }
];

export class Experience {
 constructor(runtime) {
  this.runtime = runtime;
  this.cfg = { lang: 'nl', players: 1, rounds: 10, difficulty: 6, category: 'animals', music: true, words: true, voice: true };
  this.step = 'settings'; this.token = 0; this.timer = []; this.cache = new Map(); this.images = new Map();
  this.voice = new VoicePlayer(n => this.asset(n)); this.lastEffect = {}; this.music = null; this.active = false; this.state = '';
  this.startText = '';
  this.fonts();
 }
 t(k) { return translations[this.cfg.lang][k] || k; }
 langName(x) { return x[this.cfg.lang]; }
 get cat() { return categories.find(c => c.id === this.cfg.category) || categories[0]; }
 get themas() { return categories.filter(c => !c.nlOnly || this.cfg.lang === 'nl'); }
 kleurVan(c) { const i = this.themas.indexOf(c); return [KLEUR.geel, KLEUR.blauw, KLEUR.rood, KLEUR.groen][(i % 6 + 2 * Math.floor(i / 6)) % 4]; }
 stijl(k) { return '--vlak:' + k.vlak + ';--licht:' + k.licht + ';--tekst:' + k.tekst + ';'; }

 /* ---------- bestanden ---------- */
 async asset(name) { if (!this.cache.has(name)) this.cache.set(name, Promise.resolve(this.runtime.assets.getProjectFileUrl(name)).catch(() => null)); return this.cache.get(name); }
 async fonts() {
  for (const w of [500, 700, 900]) try { const url = await this.asset('v4_rubik-' + w + '.woff2'); const f = new FontFace('RubikXW', 'url("' + url + '")', { weight: String(w) }); await f.load(); document.fonts.add(f); } catch { /* dan het reservelettertype */ }
 }
 /** Haalt foto's op en decodeert ze alvast, zodat ze zonder flits in beeld komen. */
 async foto(naam) {
  if (!this.images.has(naam)) this.images.set(naam, (async () => { const url = await this.asset(bestand(naam)); if (!url) return null; const im = new Image(); im.src = url; try { await im.decode(); } catch { return null; } this.images.set(naam + ':url', url); this.images.set(naam + ':im', im); return url; })());
  return this.images.get(naam);
 }
 img(naam, stijl = '') { const url = this.images.get(naam + ':url'); return url ? '<img src="' + h(url) + '" alt=""' + (stijl ? ' style="' + stijl + '"' : '') + '>' : '<img data-foto="' + naam + '" alt=""' + (stijl ? ' style="' + stijl + '"' : '') + '>'; }
 vulFotos() { for (const im of this.root.querySelectorAll('img[data-foto]')) { const n = im.dataset.foto; this.foto(n).then(u => { if (u && im.dataset.foto === n) { im.src = u; delete im.dataset.foto; } }); } }

 /* ---------- laag boven het canvas ---------- */
 get speaking() { return this.voice.busy; }
 stopSound() { this.voice.stop(); }
 clear() { this.token++; this.timer.forEach(clearTimeout); this.timer = []; this.stopSound(); clearInterval(this.fade); if (this.music) { this.music.pause(); this.music = null; } }
 later(fn, ms) { const token = this.token; const id = setTimeout(() => { if (token === this.token && this.active) fn(); }, ms); this.timer.push(id); }
 /** Terug naar het X-Wall-portaal (link.txt). Zonder portaal: terug naar de titel. */
 exit(stil = false) {
  const link = this.runtime.globalVars?.LINK;
  if (link) { this.clear(); globalThis.location.href = link; }
  else if (this.state !== 'title') this.goto('MainMenu_LO');
  else if (!stil) try { this.runtime.callFunction('v2_exit'); } catch { /* geen portaal */ }
 }
 mount() {
  this.active = true; this.lastInteraction = Date.now();
  if (this.root) return;
  if (!$('#xw-sound-v2-css')) { const style = document.createElement('style'); style.id = 'xw-sound-v2-css'; style.textContent = css; document.head.append(style); }
  this.root = document.createElement('div'); this.root.id = 'xw-sound-v2'; this.root.setAttribute('role', 'application');
  this.root.addEventListener('pointerdown', e => {
   this.lastInteraction = Date.now(); e.stopPropagation();
   const r = this.root.getBoundingClientRect(); // hoek linksboven 2,5 s vasthouden: terug naar het portaal
   if (e.clientX - r.left < r.width * .17 && e.clientY - r.top < r.height * .14) { clearTimeout(this.hold); this.hold = setTimeout(() => { if (this.active) this.exit(); }, 2500); }
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) this.root.addEventListener(type, () => clearTimeout(this.hold));
  this.root.addEventListener('click', e => e.stopPropagation());
  document.body.append(this.root); this.position();
  this.raf = requestAnimationFrame(() => this.follow());
 }
 follow() { if (!this.root) return; if (Date.now() - this.lastInteraction > 180000) { this.lastInteraction = Date.now(); this.exit(true); } this.position(); this.raf = requestAnimationFrame(() => this.follow()); }
 position() {
  const canvas = [...document.querySelectorAll('canvas')].filter(c => c.getBoundingClientRect().width > 0).sort((a, b) => b.width * b.height - a.width * a.height)[0];
  let r = canvas?.getBoundingClientRect(); if (!r || !r.width) r = { left: 0, top: 0, width: innerWidth, height: innerHeight };
  const w = Math.min(r.width, r.height * 16 / 9), ht = w * 9 / 16, plek = [r.left + (r.width - w) / 2, r.top + (r.height - ht) / 2, w, ht].join();
  if (plek === this.plek) return; this.plek = plek;
  const [left, top] = plek.split(','), s = this.root.style; s.left = left + 'px'; s.top = top + 'px'; s.width = w + 'px'; s.height = ht + 'px';
 }
 unmount() { clearTimeout(this.hold); this.clear(); this.active = false; this.root?.remove(); this.root = null; this.plek = ''; cancelAnimationFrame(this.raf); }
 /** Naar een andere layout. De laag blijft staan tot het volgende scherm klaar is, dus zonder flits. */
 goto(name) { clearTimeout(this.hold); this.clear(); this.active = false; this.runtime.goToLayout(name); }
 scene(html, klik) { this.root.innerHTML = '<div class="scene">' + html + '</div>'; this.root.onclick = klik; this.vulFotos(); }
 kop(titel, terug, rechts = '') { return '<div class="kop"><button class="rand links" data-action="' + terug + '">' + ICOON.terug + this.t('back') + '</button><h1>' + h(titel) + '</h1>' + rechts + '</div>'; }

 /* ---------- 1. titel ---------- */
 title() {
  this.clear(); this.mount(); this.state = 'title'; this.step = 'settings';
  const naam = this.t('title'), groot = Math.min(262, 3130 / naam.length);
  const cta = this.startText || this.t('touch'), ctaGroot = Math.min(50, 1640 / cta.length);
  const plaat = ([n, x, y, b, r]) => '<img data-foto="' + n + '" alt="" style="left:' + cqw(x) + ';top:' + cqw(y) + ';width:' + cqw(b) + (r ? ';rotate:' + r + 'deg' : '') + '">';
  this.scene(TITELFOTOS.map((p, i) => '<div class="paneel" style="left:' + cqw(i * 480) + ';background:' + p.kleur.vlak + '">' + plaat(p.fotos[0]) + '</div>').join('') +
   '<div class="titel"><h1 style="font-size:' + cqw(groot) + '">' + h(naam) + '</h1>' + LOGO + '<div class="begin" style="font-size:' + cqw(ctaGroot) + '">' + h(cta) + '</div><button class="rand rechts" data-action="exit">' + ICOON.raster + this.t('home') + '</button></div>',
   e => { if (e.target.closest('[data-action=exit]')) { this.exit(); return; } this.goto('ChooseMode_LO'); });
  const token = this.token, panelen = [...this.root.querySelectorAll('.paneel')];
  const toon = im => { const n = im.dataset.naam; this.foto(n).then(u => { if (u) { im.src = u; im.classList.add('op'); } }); };
  panelen.forEach((p, i) => { const im = $('img', p); im.dataset.naam = im.dataset.foto; delete im.dataset.foto; this.later(() => toon(im), 90 * i); });
  // rustig wisselen: om de 3 seconden één paneel
  (async () => {
   for (const p of TITELFOTOS) for (const f of p.fotos) await this.foto(f[0]);
   for (let k = 0; token === this.token; k++) {
    await wacht(3000); if (token !== this.token) return;
    const i = [0, 2, 1, 3][k % 4], f = TITELFOTOS[i].fotos, nr = (Math.floor(k / 4) + 1) % f.length;
    panelen[i].innerHTML = plaat(f[nr]).replace('data-foto', 'data-naam'); toon($('img', panelen[i]));
   }
  })();
 }

 /* ---------- 2. instellingen en 3. thema ---------- */
 menu() { this.clear(); this.mount(); this.state = 'menu'; if (this.step === 'theme') this.themeScreen(); else this.settingsScreen(); }
 keuze(key, value, inhoud, extra = '') { return '<button class="keuze ' + extra + (String(this.cfg[key]) === String(value) ? ' aan' : '') + '" data-key="' + key + '" data-value="' + value + '">' + inhoud + '</button>'; }
 blok(x, y, b, hgt, k, titel, kolommen, inhoud) { return '<div class="blok" style="' + this.stijl(k) + 'background:var(--vlak);color:var(--tekst);left:' + cqw(x) + ';top:' + cqw(y) + ';width:' + cqw(b) + ';height:' + cqw(hgt) + '"><h2>' + titel + '</h2><div class="keuzes" style="grid-template-columns:repeat(' + kolommen + ',1fr)">' + inhoud + '</div></div>'; }
 settingsScreen() {
  this.step = 'settings';
  const mini = n => '<span class="minis" style="grid-template-columns:repeat(' + (n === 8 ? 4 : 3) + ',auto)">' + '<i></i>'.repeat(n) + '</span>';
  this.scene(this.kop(this.t('settings'), 'back') +
   this.blok(0, 158, 960, 382, KLEUR.blauw, this.t('players'), 4, [1, 2, 3, 4].map(n => this.keuze('players', n, '<b>' + n + '</b><span class="poppetjes" style="font-size:' + cqw(n > 2 ? 40 : 62) + '">' + ICOON.speler.repeat(n) + '</span>')).join('')) +
   this.blok(960, 158, 960, 382, KLEUR.geel, this.t('difficulty'), 3, [[3, 'easy'], [6, 'normal'], [8, 'hard']].map(([n, k]) => this.keuze('difficulty', n, mini(n) + this.t(k) + '<small>' + n + ' ' + this.t('pictures') + '</small>')).join('')) +
   this.blok(0, 540, 520, 382, KLEUR.rood, this.t('rounds'), 2, [5, 10, 15, 20].map(n => this.keuze('rounds', n, '<b>' + n + '</b>')).join('')) +
   this.blok(520, 540, 760, 382, KLEUR.groen, this.t('lang'), 6, TALEN.map(([k, n], i) => this.keuze('lang', k, n, i < 2 ? 'drie' : 'twee')).join('')) +
   this.blok(1280, 540, 640, 382, { vlak: '#14213D', licht: '#34415F', tekst: '#fff' }, this.t('sound'), 1, ['music', 'words', 'voice'].map(k => '<button class="keuze rij' + (this.cfg[k] ? ' aan' : '') + '" data-toggle="' + k + '" aria-pressed="' + !!this.cfg[k] + '">' + this.t(k) + '<span class="knopje"></span></button>').join('')) +
   '<div class="voet"><button class="verder" data-action="theme">' + this.t('choose') + ICOON.verder + '</button></div>',
   e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.key) { this.cfg[d.key] = d.key === 'lang' ? d.value : Number(d.value); if (d.key === 'lang' && !this.themas.includes(this.cat)) this.cfg.category = 'animals'; this.settingsScreen(); }
    else if (d.toggle) { this.cfg[d.toggle] = !this.cfg[d.toggle]; this.settingsScreen(); }
    else if (d.action === 'theme') this.themeScreen();
    else if (d.action === 'back') this.goto('MainMenu_LO');
   });
 }
 /** Themanaam op de kaart: een te lang woord mag afbreken, de letter past zich aan het langste stuk aan. */
 kaartNaam(c) {
  const naam = this.langName(c).replace(/(Muziek|Musik|Anfangs)(?=[a-z]{8})/, '$1\u00ad');
  return '<span class="naam" style="font-size:' + cqw(Math.min(31, 440 / Math.max(...naam.split(/[ \u00ad]/).map(w => w.length)))) + '">' + h(naam) + '</span>';
 }
 plaat(id) { const k = [KAART[id]].flat(); return '<span class="plaat' + (k.length > 1 ? ' meer' : '') + '">' + k.map(x => x.startsWith('<') ? x : this.img(x)).join('') + '</span>'; }
 themeScreen() {
  this.step = 'theme';
  this.scene(this.kop(this.t('choose'), 'settings') + '<div class="themas">' + this.themas.map(c => '<button class="thema" data-cat="' + c.id + '" style="' + this.stijl(this.kleurVan(c)) + '">' + this.plaat(c.id) + this.kaartNaam(c) + '</button>').join('') + '</div>',
   e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.action === 'settings') { this.settingsScreen(); return; }
    if (b.dataset.cat) { this.cfg.category = b.dataset.cat; b.classList.add('gekozen'); this.root.onclick = null; this.later(() => this.goto('Game_p' + this.cfg.players + '_LO'), 220); }
   });
 }

 /* ---------- geluid ---------- */
 // Korte effecten (goed/fout). Dezelfde klank nooit dubbel, en nooit door een stem heen.
 async effect(name, volume = .45) { const now = Date.now(); if (now - (this.lastEffect[name] || 0) < 350) return; this.lastEffect[name] = now; const tk = this.token, url = await this.asset(name); if (!url || tk !== this.token || !this.active || this.speaking) return; try { const a = new Audio(url); a.volume = volume; a.play().catch(() => {}); } catch { /* zonder effect verder */ } }
 async background() { if (!this.cfg.music) return; const tk = this.token, url = await this.asset('v2_music.webm'); if (tk !== this.token || !url || this.state !== 'game') return; this.music = new Audio(url); this.music.loop = true; this.music.volume = .03; this.music.play().catch(() => {}); this.duck(this.speaking || this.phase === 'listen'); }
 // Muziek zacht laten zakken tijdens luisteren en spreken, daarna rustig terug.
 duck(on) { this.root?.querySelector('.vraag')?.classList.toggle('speelt', on && this.speaking); if (!this.music) return; const goal = on ? .02 : .13; clearInterval(this.fade); this.fade = setInterval(() => { const m = this.music; if (!m) { clearInterval(this.fade); return; } const d = goal - m.volume; if (Math.abs(d) < .008) { m.volume = goal; clearInterval(this.fade); } else m.volume = Math.max(0, Math.min(1, m.volume + d * .35)); }, 40); }
 // Speelt bestanden na elkaar op het enige stemkanaal; true als alles volledig is afgespeeld.
 async speak(files, volume = 1) { files = files.filter(Boolean); if (!files.length || !this.active) return true; const job = this.voice.play(files, volume); this.duck(true); const ok = await job; if (!this.speaking) this.duck(this.phase === 'listen'); return ok; }
 host(key) { const list = this.voices?.[this.cfg.lang]?.presenter?.[key] || []; if (!this.cfg.voice || !list.length) return null; this.lastHost ??= {}; const id = this.cfg.lang + key, options = list.length > 1 ? list.filter(f => f !== this.lastHost[id]) : list; return this.lastHost[id] = options[Math.floor(Math.random() * options.length)]; }
 praise() { const options = PRAISE.filter(k => k !== this.lastPraise); this.lastPraise = options[Math.floor(Math.random() * options.length)]; return this.host(this.lastPraise); }
 promptFile(item = this.current) { return this.audioMap?.[this.cfg.lang]?.[item.id] || null; }
 answerFile(item = this.current) { return this.voices?.[this.cfg.lang]?.answer?.[item.id] || null; }
 isEffect(item = this.current) { return !!this.promptFile(item)?.startsWith('v3_sfx_'); }
 intro() { const last = this.roundIndex === this.cfg.rounds - 1, which = this.isEffect() ? 'which' : 'listen'; if (last) return [this.host('last')]; if (this.roundIndex === 0) return [this.host('listen'), this.isEffect() ? this.host('which') : null]; if (this.roundIndex % 5 === 0) return [this.host('ready')]; return this.roundIndex % 3 === 0 ? [this.host(which)] : []; }
 showWord(text) { this.fallbackText = text; this.renderVraag(); }
 async playPrompt({ intro = [], hint = false } = {}) {
  if (this.speaking || this.state !== 'game' || this.phase === 'complete') return;
  const tk = this.token, round = this.roundIndex, file = this.promptFile(); if (!file) this.showWord(this.current[this.cfg.lang]);
  await this.speak([...intro, file, hint && this.isEffect() ? this.answerFile() : null]);
  if (this.token !== tk || this.roundIndex !== round || this.state !== 'game') return;
  this.lastPrompt = Date.now(); if (this.phase === 'listen') this.showAnswers();
 }

 /* ---------- 4. spel ---------- */
 async loadAssets() {
  try {
   const u = await this.asset('v2_audio_map.json'); if (u) this.audioMap = await fetch(u).then(r => r.json());
   const v = await this.asset('v3_voice_map.json'); if (v) this.voices = await fetch(v).then(r => r.json());
  } catch { this.audioMap ??= {}; this.voices ??= {}; }
  this.voice.preload(this.cat.items.map(i => this.promptFile(i)));
  await Promise.all([...new Set(this.cat.items.map(i => fotoVan(this.cat, i)).filter(Boolean))].map(n => this.foto(n)));
 }
 startGame() {
  this.clear(); this.mount(); this.state = 'game'; this.step = 'theme';
  this.stats = Array.from({ length: this.cfg.players }, () => ({ score: 0, first: 0, streak: 0, best: 0, answered: 0 }));
  this.roundIndex = -1; this.deck = []; this.current = null; this.phase = 'listen';
  this.scene('<div class="intro" style="' + this.stijl(this.kleurVan(this.cat)) + '">' + this.plaat(this.cat.id) + '<h1>' + h(this.langName(this.cat)) + '</h1></div>', null);
  this.background(); const tk = this.token; Promise.all([this.loadAssets(), wacht(700)]).then(() => { if (tk === this.token) this.newRound(); });
 }
 nextItem() { if (!this.deck.length) { this.deck = shuffle(this.cat.items); if (this.deck.length > 1 && this.deck[0]?.id === this.current?.id) this.deck.push(this.deck.shift()); } return this.deck.shift(); }
 newRound() {
  this.roundIndex++; if (this.roundIndex >= this.cfg.rounds) { this.goto('Completed_LO'); return; }
  this.phase = 'listen'; this.fallbackText = ''; this.order = []; this.current = this.nextItem();
  this.roundPlayers = this.stats.map(() => ({ finished: false, errors: 0, removed: new Set() })); this.lastPrompt = Date.now();
  this.renderGame(); this.duck(true); this.later(() => this.playPrompt({ intro: this.intro() }), 350);
 }
 alternatives() { const correct = this.current, seen = new Set([visualFor(this.cat, correct, this.cfg.lang)]), other = []; for (const i of shuffle(this.cat.items)) { const v = visualFor(this.cat, i, this.cfg.lang); if (!seen.has(v) && !soundsAlike(this.cat, correct, i)) { other.push(i); seen.add(v); } } return shuffle([correct, ...other.slice(0, this.cfg.difficulty - 1)]); }
 showAnswers() { if (this.phase !== 'listen') return; this.phase = 'answer'; this.roundPlayers.forEach(p => p.options = this.alternatives()); this.lastPrompt = Date.now(); this.renderVraag(); this.roundPlayers.forEach((_, i) => this.renderLane(i)); this.duck(false); this.repeatCheck(); }
 repeatCheck() { const r = this.roundIndex; this.later(() => { if (this.roundIndex !== r || this.phase !== 'answer') return; if (Date.now() - this.lastPrompt >= 5000 && !this.speaking) this.playPrompt(); this.repeatCheck(); }, 250); }

 /** Het plaatje van een antwoord in een vak van b x hg pixels (op 1920 breed). */
 beeld(item, b, hg) {
  const v = visualFor(this.cat, item, this.cfg.lang), foto = fotoVan(this.cat, item);
  if (this.cat.id === 'quantity') {
   const n = this.cat.items.indexOf(item) + 1; let best = [1, 0];
   for (let k = 1; k <= n; k++) { const m = Math.min((b - 32 - 6 * (k - 1)) / k, (hg - 32 - 6 * (Math.ceil(n / k) - 1)) / Math.ceil(n / k)); if (m > best[1]) best = [k, m]; }
   const m = cqw(Math.min(best[1], 190)); return '<span class="beeld"><span class="appels" style="grid-template-columns:repeat(' + best[0] + ',' + m + ')">' + this.img('appel', 'width:' + m + ';height:' + m).repeat(n) + '</span></span>';
  }
  if (foto && this.images.get(foto + ':url')) return '<span class="beeld' + (SCENES.has(foto) ? ' vol' : TOT_ONDER.has(foto) ? ' onder' : '') + '">' + this.img(foto) + '</span>';
  if (v.startsWith('#')) return '<span class="beeld kleur" style="background:' + h(v) + '"></span>';
  if (v.startsWith('clock:')) return '<span class="beeld">' + klok(Number(v.split(':')[1])) + '</span>';
  if (this.cat.id === 'shapes') return '<span class="beeld">' + vorm(item.nl) + '</span>';
  const tekst = foto ? answerFor(this.cat, item, this.cfg.lang) : v; // foto ontbreekt: toon het woord
  return '<span class="beeld"><b style="font-size:' + cqw(Math.min(hg * .72, (b - 32) / Math.max(1, tekst.length) * (tekst.length > 2 ? 1.5 : 1.42))) + '">' + h(tekst) + '</b></span>';
 }
 vraagTekst() {
  if (this.fallbackText) return this.fallbackText; if (this.phase === 'listen') return this.t('listen'); if (this.phase === 'complete') return this.t('correct');
  return this.t(this.isEffect() ? 'which' : { rhyme: 'rhyme', initial: 'initial', arithmetic: 'sum' }[this.cat.id] || 'pick');
 }
 renderVraag() { const b = this.root?.querySelector('.vraag'); if (!b) return; const t = this.vraagTekst(); b.style.fontSize = cqw(Math.min(60, 1290 / t.length)); $('span', b).textContent = t; b.classList.toggle('speelt', this.speaking); }
 renderGame() {
  const n = this.cfg.players, naam = this.langName(this.cat);
  this.scene('<div class="kop"><button class="rand links" data-action="menu">' + ICOON.terug + this.t('back') + '</button><button class="vraag" data-action="replay" aria-label="' + this.t('replay') + '">' + ICOON.geluid + '<span></span></button><p class="thema-naam" style="font-size:' + cqw(Math.min(36, 760 / naam.length)) + '">' + h(naam) + '</p><div class="voortgang" aria-label="' + this.t('round') + ' ' + (this.roundIndex + 1) + '/' + this.cfg.rounds + '">' + Array.from({ length: this.cfg.rounds }, (_, i) => '<i class="' + (i < this.roundIndex ? 'klaar' : i === this.roundIndex ? 'nu' : '') + '"></i>').join('') + '</div></div>' +
   this.stats.map((_, i) => '<div class="baan" data-baan="' + i + '" style="' + this.stijl(SPELERS[i]) + 'left:' + cqw(1920 / n * i) + ';width:' + cqw(1920 / n) + '"></div>').join(''),
   e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.action === 'menu') { this.goto('ChooseMode_LO'); return; } if (b.dataset.action === 'replay') { this.playPrompt(); return; } if (b.dataset.item) this.hit(Number(b.dataset.player), b.dataset.item, b); });
  this.renderVraag(); this.roundPlayers.forEach((_, i) => this.renderLane(i));
 }
 /** Verdeling van n plaatjes over een baan: altijd volle rijen, met zo groot mogelijke vakken. */
 verdeling(n, B, H) { let best = null; for (let k = 1; k <= n; k++) { if (n % k) continue; const r = n / k, b = (B - 15 * (k - 1)) / k, hg = (H - 15 * (r - 1)) / r, m = Math.min(b, hg * 1.15); if (!best || m > best.m) best = { k, r, b, hg, m }; } return best; }
 renderLane(i) {
  const baan = this.root?.querySelector('[data-baan="' + i + '"]'); if (!baan) return;
  const p = this.roundPlayers[i], info = this.stats[i], B = 1920 / this.cfg.players - 60; let inhoud;
  if (p.finished) {
   const woord = this.cfg.words ? answerFor(this.cat, this.current, this.cfg.lang) : '', b = Math.min(B, 1000);
   const lof = (info.streak >= 3 ? info.streak + ' × ' : '') + this.t('correct');
   let letter = Math.min(96, (b - 60) / Math.max(1, woord.length) * 1.55);
   if (letter < 50 && woord.includes(' ')) letter = Math.min(50, (b - 60) / Math.max(...woord.split(' ').map(w => w.length)) * 1.4); // smalle baan: over twee regels
   inhoud = '<div class="succes" style="' + (B > b ? 'left:' + cqw((B + 60 - b) / 2) + ';right:' + cqw((B + 60 - b) / 2) : '') + '">' + this.beeld(this.current, b - 96, 480) + '<div class="woord" style="font-size:' + cqw(letter) + '">' + h(woord) + '</div><div class="onder" style="font-size:' + cqw(Math.min(44, (b - 140) / lof.length * 1.75)) + '">' + ICOON.goed + '<span>' + h(lof) + '</span></div></div>';
  } else if (this.phase === 'listen' || !p.options) {
   inhoud = '<div class="tussen" style="font-size:' + cqw(this.cfg.players > 2 ? 52 : 76) + '"><span class="staafjes">' + [.0, .28, .12, .4, .2].map(d => '<i style="animation-delay:-' + d + 's"></i>').join('') + '</span>' + h(this.t('listen')) + '</div>';
  } else {
   const v = this.verdeling(p.options.length, B, 768);
   inhoud = '<div class="answers">' + p.options.map((o, j) => '<button class="answer' + (p.removed.has(o.id) ? ' wrong gone' : '') + '" data-player="' + i + '" data-item="' + o.id + '" aria-label="' + h(this.langName(o)) + '" style="left:' + cqw(30 + (j % v.k) * (v.b + 15)) + ';top:' + cqw(124 + Math.floor(j / v.k) * (v.hg + 15)) + ';width:' + cqw(v.b) + ';height:' + cqw(v.hg) + ';animation-delay:' + j * .025 + 's">' + this.beeld(o, v.b, v.hg) + '<span class="kruis">' + ICOON.fout + '</span></button>').join('') + '</div>';
  }
  baan.classList.toggle('klaar', false);
  baan.innerHTML = '<div class="baan-kop"><span>' + this.t('player') + ' ' + (i + 1) + '</span><span class="points">' + info.score + '</span></div>' + inhoud + '<div class="feedback" data-feedback="' + i + '" style="font-size:' + cqw(this.cfg.players > 2 ? 32 : 38) + '"></div>';
 }
 melding(i, tekst) { const f = this.root?.querySelector('[data-feedback="' + i + '"]'); if (!f) return; f.textContent = tekst; f.classList.remove('zie'); void f.offsetWidth; f.classList.add('zie'); clearTimeout(f._weg); f._weg = setTimeout(() => f.classList.remove('zie'), 1700); }
 burst(el) {
  const a = el.getBoundingClientRect(), r = this.root.getBoundingClientRect(), x = a.left + a.width / 2 - r.left, y = a.top + a.height / 2 - r.top, s = r.width / 1920;
  const zet = (klas, ms) => { const e = document.createElement('div'); e.className = klas; e.style.left = x + 'px'; e.style.top = y + 'px'; this.root.append(e); setTimeout(() => e.remove(), ms); return e; };
  zet('wave', 700);
  for (let i = 0; i < 14; i++) { const p = zet('particle', 850), hoek = i * Math.PI * 2 / 14, ver = (130 + Math.random() * 150) * s; p.style.background = ['#FFC629', '#F2583A', '#fff', '#2D74E0'][i % 4]; if (i % 2) p.style.borderRadius = '50%'; p.style.setProperty('--dx', Math.cos(hoek) * ver + 'px'); p.style.setProperty('--dy', Math.sin(hoek) * ver + 'px'); p.style.setProperty('--rot', Math.random() * 250 + 'deg'); }
 }
 floatPoints(btn, points) { const a = btn.getBoundingClientRect(), r = this.root.getBoundingClientRect(), el = document.createElement('span'); el.className = 'pointfloat'; el.textContent = '+' + points; el.style.left = (a.x + a.width / 2 - r.x) + 'px'; el.style.top = (a.y + a.height / 2 - r.y) + 'px'; this.root.append(el); setTimeout(() => el.remove(), 1100); }
 hit(i, id, btn) {
  if (this.phase !== 'answer') return; const p = this.roundPlayers[i], s = this.stats[i];
  if (!p || p.finished || p.removed.has(id) || !p.options.some(o => o.id === id)) return;
  this.lastPrompt = Date.now(); btn.style.animationDelay = '0s';
  if (id !== this.current.id) {
   p.errors++; p.removed.add(id); btn.classList.add('wrong'); this.melding(i, this.t('wrong')); this.effect('v2_wrong.webm');
   this.later(() => btn.classList.add('gone'), 300);
   this.later(() => { if (this.phase !== 'answer' || this.roundPlayers[i] !== p || p.finished || this.speaking) return; if (p.errors >= 2) this.playPrompt({ hint: this.cfg.players === 1 }); else this.speak([this.host('again')]).then(() => { this.lastPrompt = Date.now(); }); }, 450);
   return;
  }
  p.finished = true; s.answered++; const points = 4 - this.order.length; this.order.push(i); s.score += points;
  if (!p.errors) { s.first++; s.streak++; s.best = Math.max(s.streak, s.best); } else s.streak = 0;
  const baan = btn.closest('.baan'); btn.classList.add('good'); baan.classList.add('klaar'); baan.querySelectorAll('button').forEach(b => b.disabled = true); baan.querySelector('.points').textContent = s.score;
  this.burst(btn); this.floatPoints(btn, points); this.effect('v2_right.webm');
  const ronde = this.roundIndex; this.later(() => { if (this.roundIndex === ronde) this.renderLane(i); }, 900);
  if (this.order.length === this.cfg.players) {
   this.phase = 'complete'; this.stopSound(); this.renderVraag();
   this.later(async () => { const tk = this.token; if (this.cfg.voice) await this.speak([this.praise(), this.cfg.words ? this.answerFile() : null]); if (tk !== this.token) return; this.later(() => this.newRound(), 800); }, 900);
  }
 }

 /* ---------- 5. uitslag ---------- */
 score() {
  this.clear(); this.mount(); this.state = 'score'; this.step = 'theme';
  if (!this.stats) this.stats = [{ score: 0, first: 0, best: 0 }];
  const n = this.stats.length, max = Math.max(...this.stats.map(s => s.score)), gelijk = this.stats.filter(s => s.score === max).length > 1;
  this.scene(this.kop(this.t('done'), 'menu', '<button class="rand rechts vol" data-action="again">' + this.t('next') + ICOON.opnieuw + '</button>') +
   this.stats.map((s, i) => {
    const deel = s.first / this.cfg.rounds, soort = deel === 1 ? 'gold' : deel >= .8 ? 'silver' : 'bronze', eerst = n > 1 && s.score === max;
    return '<div class="uit scorecard' + (n < 3 ? ' ruim' : n > 3 ? ' smal' : '') + '" style="' + this.stijl(SPELERS[i]) + 'left:' + cqw(1920 / n * i) + ';width:' + cqw(1920 / n) + '"><h2>' + this.t('player') + ' ' + (i + 1) + '</h2><div class="plek' + (eerst ? ' eerst' : '') + '"' + (gelijk && n === 4 ? ' style="font-size:' + cqw(30) + '"' : '') + '>' + (eerst ? ICOON.beker + (gelijk ? this.t('tie') : this.t('winner')) : this.t(soort)) + '</div>' + medaille(soort) + '<div><div class="bigscore">' + s.score + '</div><div class="eenheid">' + this.t('points') + '</div></div><div class="rij"><div class="metric"><strong>' + s.first + '/' + this.cfg.rounds + '</strong>' + this.t('first') + '</div><div class="metric"><strong>' + s.best + '</strong>' + this.t('streak') + '</div></div></div>';
   }).join(''),
   e => { const b = e.target.closest('button'); if (!b) return; this.goto(b.dataset.action === 'again' ? 'Game_p' + this.cfg.players + '_LO' : 'ChooseMode_LO'); });
  const tk = this.token; this.speak([this.host('played')]).then(() => { if (tk === this.token) this.effect('v2_applause.webm', .35); });
 }
}
