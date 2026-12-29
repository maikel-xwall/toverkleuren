// Fixed, curated content; no remote AI service.
const C=(id,nl,en,de,icon,theme,rows)=>({id,nl,en,de,icon,theme,items:rows.map((r,i)=>({id:id+'_'+i,nl:r[0],en:r[1],de:r[2],visual:r[3],sound:r[4]||null}))});
const A=(nl,en,de,icon,sound)=>[nl,en,de,icon,sound?'animals/'+sound:null];
const list=(s)=>s.trim().split('\n').map(l=>l.split('|'));
const animal=[
A('Hond','Dog','Hund','🐕','dog'),A('Kat','Cat','Katze','🐈','cat'),A('Koe','Cow','Kuh','🐄','cow'),A('Eend','Duck','Ente','🦆','duck'),A('Paard','Horse','Pferd','🐎','horse'),A('Olifant','Elephant','Elefant','🐘','elephant'),A('Leeuw','Lion','Löwe','🦁','lion'),A('Kikker','Frog','Frosch','🐸','frog'),A('Wolf','Wolf','Wolf','🐺','wolf'),A('Schaap','Sheep','Schaf','🐑','sheep')];
const numsNL='een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien twintig'.split(' ');
const numsEN='one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const numsDE='eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig'.split(' ');
const numberRows=numsNL.map((n,i)=>[n,numsEN[i],numsDE[i],String(i+1)]);
const originalNums=numberRows.slice(0,10).map((r,i)=>[...r,'numbers/'+numsEN[i]]);
const colors=list(`Blauw|Blue|Blau|#2484e0
Groen|Green|Grün|#34b865
Geel|Yellow|Gelb|#ffdf39
Zwart|Black|Schwarz|#20242c
Paars|Purple|Lila|#9251cb
Roze|Pink|Rosa|#ef78a9
Rood|Red|Rot|#e84e55
Bruin|Brown|Braun|#915f36
Turkoois|Turquoise|Türkis|#20bcbf
Oranje|Orange|Orange|#fc8c28
Grijs|Grey|Grau|#888d98`);
const shapes=list(`Vierkant|Square|Quadrat|■
Driehoek|Triangle|Dreieck|▲
Cirkel|Circle|Kreis|●
Ster|Star|Stern|★
Zeshoek|Hexagon|Sechseck|⬢
Ovaal|Oval|Oval|⬭
Rechthoek|Rectangle|Rechteck|▬
Kruis|Cross|Kreuz|✚`);
export const categories=[
C('animals','Dieren','Animals','Tiere','🐾','forest',animal),
C('numbers','Cijfers','Numbers','Zahlen','🔢','math',originalNums),
C('colors','Kleuren','Colours','Farben','🎨','rainbow',colors),
C('shapes','Vormen','Shapes','Formen','🔶','geometry',shapes),
C('farm','Boerderijdieren','Farm animals','Bauernhoftiere','🐄','farm',[animal[2],animal[3],animal[4],animal[9],animal[0],animal[1],...list(`Varken|Pig|Schwein|🐖
Kip|Hen|Huhn|🐔
Haan|Rooster|Hahn|🐓
Geit|Goat|Ziege|🐐
Ezel|Donkey|Esel|🫏
Kalkoen|Turkey|Truthahn|🦃`)]),
C('wild','Wilde dieren','Wild animals','Wildtiere','🦁','jungle',[animal[5],animal[6],animal[7],animal[8],...list(`Aap|Monkey|Affe|🐒
Tijger|Tiger|Tiger|🐅
Zebra|Zebra|Zebra|🦓
Giraf|Giraffe|Giraffe|🦒
Beer|Bear|Bär|🐻
Slang|Snake|Schlange|🐍
Neushoorn|Rhino|Nashorn|🦏
Krokodil|Crocodile|Krokodil|🐊`)]),
C('instruments','Muziekinstrumenten','Instruments','Musikinstrumente','🎵','music',list(`Piano|Piano|Klavier|🎹
Gitaar|Guitar|Gitarre|🎸
Trompet|Trumpet|Trompete|🎺
Viool|Violin|Geige|🎻
Drum|Drum|Trommel|🥁
Fluit|Flute|Flöte|🪈
Saxofoon|Saxophone|Saxofon|🎷
Accordeon|Accordion|Akkordeon|🪗
Maracas|Maracas|Rasseln|🪇
Banjo|Banjo|Banjo|🪕`)),
C('transport','Verkeer en vervoer','Transport','Verkehr','🚗','city',list(`Auto|Car|Auto|🚗
Trein|Train|Zug|🚆
Vliegtuig|Airplane|Flugzeug|✈️
Ambulance|Ambulance|Krankenwagen|🚑
Brandweerwagen|Fire engine|Feuerwehrwagen|🚒
Motor|Motorcycle|Motorrad|🏍️
Tractor|Tractor|Traktor|🚜
Bus|Bus|Bus|🚌
Boot|Boat|Boot|🚤
Helikopter|Helicopter|Hubschrauber|🚁
Fiets|Bicycle|Fahrrad|🚲
Vrachtwagen|Truck|Lastwagen|🚚`)),
C('weather','Natuur en weer','Nature and weather','Natur und Wetter','🌦️','weather',list(`Regen|Rain|Regen|🌧️
Onweer|Thunderstorm|Gewitter|⛈️
Wind|Wind|Wind|🌬️
Golven|Waves|Wellen|🌊
Vuur|Fire|Feuer|🔥
Sneeuw|Snow|Schnee|❄️
Zon|Sun|Sonne|☀️
Wolken|Clouds|Wolken|☁️
Mist|Fog|Nebel|🌫️
Regenboog|Rainbow|Regenbogen|🌈`)),
C('home','Geluiden in huis','Home sounds','Geräusche zu Hause','🏠','home',list(`Deurbel|Doorbell|Türklingel|🔔
Telefoon|Telephone|Telefon|☎️
Wekker|Alarm clock|Wecker|⏰
Waterkraan|Tap|Wasserhahn|🚰
Douche|Shower|Dusche|🚿
Sleutels|Keys|Schlüssel|🔑
Schaar|Scissors|Schere|✂️
Toilet|Toilet|Toilette|🚽
Magnetron|Microwave|Mikrowelle|♨️
Deur|Door|Tür|🚪`)),
C('human','Menselijke geluiden','Human sounds','Menschliche Geräusche','👏','people',list(`Lachen|Laughing|Lachen|😂
Huilen|Crying|Weinen|😭
Niezen|Sneezing|Niesen|🤧
Hoesten|Coughing|Husten|😷
Fluiten|Whistling|Pfeifen|😗
Gapen|Yawning|Gähnen|🥱
Klappen|Clapping|Klatschen|👏
Zingen|Singing|Singen|🎤
Slapen|Sleeping|Schlafen|😴
Praten|Talking|Sprechen|🗣️`)),
C('birds','Vogels','Birds','Vögel','🐦','sky',[animal[3],...list(`Uil|Owl|Eule|🦉
Kraai|Crow|Krähe|🐦‍⬛
Duif|Pigeon|Taube|🕊️
Haan|Rooster|Hahn|🐓
Papegaai|Parrot|Papagei|🦜
Flamingo|Flamingo|Flamingo|🦩
Pinguïn|Penguin|Pinguin|🐧
Adelaar|Eagle|Adler|🦅
Pauw|Peacock|Pfau|🦚
Zwaan|Swan|Schwan|🦢`)]),
C('letters','Letters en klanken','Letters','Buchstaben','🔤','letters','ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l=>[l,l,l,l])),
C('initial','Beginletters','Initial letters','Anfangsbuchstaben','🅰️','letters',list(`Bal|Ball|Ball|B
Kat|Cat|Katze|K
Muis|Mouse|Maus|M
Vis|Fish|Fisch|V
Zon|Sun|Sonne|Z
Boom|Tree|Baum|B
Hond|Dog|Hund|H
Appel|Apple|Apfel|A
Roos|Rose|Rose|R
Sok|Sock|Socke|S
Pen|Pen|Pinsel|P
Deur|Door|Tür|D
Lamp|Lamp|Lampe|L
Neus|Nose|Nase|N
Tafel|Table|Tisch|T`)),
C('rhyme','Rijmwoorden','Rhyming words','Reimwörter','💬','letters',list(`Muis|Mouse|Maus|🏠
Boom|Tree|Baum|💭
Kat|Cat|Katze|🛁
Hond|Hound|Hund|👄
Vis|Fish|Fisch|✏️
Taart|Cake|Torte|🐎
Roos|Rose|Rose|📦
Neus|Nose|Nase|🎺
Sok|Sock|Socke|🐔
Pan|Pan|Pfanne|👨`)),
C('food','Groente en fruit','Fruit and vegetables','Obst und Gemüse','🍎','garden',list(`Appel|Apple|Apfel|🍎
Banaan|Banana|Banane|🍌
Wortel|Carrot|Karotte|🥕
Komkommer|Cucumber|Gurke|🥒
Peer|Pear|Birne|🍐
Druiven|Grapes|Trauben|🍇
Aardbei|Strawberry|Erdbeere|🍓
Tomaat|Tomato|Tomate|🍅
Broccoli|Broccoli|Brokkoli|🥦
Maïs|Corn|Mais|🌽
Watermeloen|Watermelon|Wassermelone|🍉
Ananas|Pineapple|Ananas|🍍
Sinaasappel|Orange|Orange|🍊
Kers|Cherry|Kirsche|🍒`)),
C('body','Lichaamsdelen','Body parts','Körperteile','👀','people',list(`Ogen|Eyes|Augen|👀
Oor|Ear|Ohr|👂
Neus|Nose|Nase|👃
Mond|Mouth|Mund|👄
Hand|Hand|Hand|✋
Voet|Foot|Fuß|🦶
Arm|Arm|Arm|💪
Been|Leg|Bein|🦵
Tand|Tooth|Zahn|🦷
Tong|Tongue|Zunge|👅
Vinger|Finger|Finger|☝️
Hoofd|Head|Kopf|👤`)),
C('emotions','Emoties','Emotions','Gefühle','😊','people',list(`Blij|Happy|Fröhlich|😊
Boos|Angry|Wütend|😡
Verdrietig|Sad|Traurig|😢
Bang|Scared|Ängstlich|😨
Verbaasd|Surprised|Überrascht|😮
Moe|Tired|Müde|😴
Verlegen|Shy|Schüchtern|😳
Trots|Proud|Stolz|😌
Verward|Confused|Verwirrt|😕
Verliefd|In love|Verliebt|😍`)),
C('jobs','Beroepen','Jobs','Berufe','👩‍⚕️','city',list(`Dokter|Doctor|Arzt|👩‍⚕️
Bakker|Baker|Bäcker|👨‍🍳
Politieagent|Police officer|Polizist|👮
Brandweerman|Firefighter|Feuerwehrmann|👨‍🚒
Leraar|Teacher|Lehrer|👩‍🏫
Boer|Farmer|Bauer|👨‍🌾
Bouwer|Builder|Bauarbeiter|👷
Piloot|Pilot|Pilot|👩‍✈️
Kunstenaar|Artist|Künstler|👨‍🎨
Astronaut|Astronaut|Astronaut|👩‍🚀
Wetenschapper|Scientist|Wissenschaftler|👨‍🔬
Zanger|Singer|Sänger|👩‍🎤`)),
C('verbs','Werkwoorden','Actions','Verben','🏃','park',list(`Rennen|Running|Rennen|🏃
Springen|Jumping|Springen|🤾
Slapen|Sleeping|Schlafen|😴
Zwemmen|Swimming|Schwimmen|🏊
Fietsen|Cycling|Radfahren|🚴
Lezen|Reading|Lesen|📖
Schrijven|Writing|Schreiben|✍️
Dansen|Dancing|Tanzen|💃
Eten|Eating|Essen|🍽️
Drinken|Drinking|Trinken|🥤
Schilderen|Painting|Malen|🎨
Zingen|Singing|Singen|🎤`)),
C('numbers20','Getallen tot 20','Numbers to 20','Zahlen bis 20','🔢','math',numberRows),
C('arithmetic','Optellen en aftrekken','Addition and subtraction','Plus und minus','➕','math',Array.from({length:18},(_,i)=>{const a=i+2,b=i%4+1,plus=i%2===0,ans=plus?a+b:a-b;return [a+(plus?' plus ':' min ')+b,a+(plus?' plus ':' minus ')+b,a+(plus?' plus ':' minus ')+b,String(ans)]})),
C('quantity','Hoeveelheden','Quantities','Mengen','🍏','garden',Array.from({length:10},(_,i)=>i===0?['een appel','one apple','ein Apfel','🍎']:[numsNL[i]+' appels',numsEN[i]+' apples',numsDE[i]+' Äpfel','🍎'.repeat(i+1)])),
C('time','Klokkijken','Telling time','Uhrzeit','🕒','time',Array.from({length:12},(_,i)=>[(i+1)+' uur',(i+1)+' o’clock',(i+1)+' Uhr','clock:'+String(i+1)]))
];
// Local language-specific answer items. Rhyme examples need clear visual matches.
const rhyme=categories.find(c=>c.id==='rhyme');
rhyme.items=[
['Muis','🏠','Huis'],['Roos','📦','Doos'],['Pan','👨','Man'],['Beer','🌊','Meer'],['Kip','👄','Lip'],['Boek','🍪','Koek'],['Zon','🛢️','Ton'],['Sok','🕒','Klok'],['Taart','🃏','Kaart'],['Kraan','🌙','Maan']].map((r,i)=>({id:'rhyme_'+i,nl:r[0],en:r[0],de:r[0],visual:r[1],answer:r[2]}));
rhyme.nlOnly=true;
// Beginning-letter answer is language-specific; use the first letter of spoken word.
export function visualFor(cat,item,lang){return cat.id==='initial'?item[lang][0].toUpperCase():item.visual;}
export function answerFor(cat,item,lang){return cat.id==='rhyme'?item.answer:cat.id==='initial'?visualFor(cat,item,lang):cat.id==='arithmetic'?item.visual:cat.id==='time'||cat.id==='quantity'?item[lang]:item[lang];}

// V3: geluiden die sterk op elkaar lijken komen nooit samen als antwoordkeuze in beeld.
const lookalikes={
animals:[['Hond','Wolf']],
farm:[['Schaap','Geit'],['Kip','Kalkoen']],
wild:[['Leeuw','Tijger','Beer']],
instruments:[['Gitaar','Banjo'],['Trompet','Saxofoon']],
transport:[['Ambulance','Brandweerwagen'],['Auto','Vrachtwagen'],['Motor','Tractor','Boot'],['Vliegtuig','Helikopter']],
weather:[['Wind','Golven']],
home:[['Waterkraan','Douche','Toilet'],['Wekker','Magnetron']],
birds:[['Uil','Duif'],['Kraai','Papegaai'],['Eend','Pinguïn']]};
export function soundsAlike(cat,a,b){return (lookalikes[cat.id]||[]).some(g=>g.includes(a.nl)&&g.includes(b.nl));}
