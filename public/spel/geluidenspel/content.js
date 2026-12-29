// Fixed, curated content; no remote AI service.
const C=(id,nl,en,de,icon,theme,rows)=>({id,nl,en,de,icon,theme,items:rows.map((r,i)=>({id:id+'_'+i,nl:r[0],en:r[1],de:r[2],visual:r[3],sound:r[4]||null}))});
const A=(nl,en,de,icon,sound)=>[nl,en,de,icon,sound?'animals/'+sound:null];
const list=(s)=>s.trim().split('\n').map(l=>l.split('|'));
const animal=[
A('Hond','Dog','Hund','🐕','dog'),A('Kat','Cat','Katze','🐈','cat'),A('Koe','Cow','Kuh','🐄','cow'),A('Eend','Duck','Ente','🦆','duck'),A('Paard','Horse','Pferd','🐎','horse'),A('Olifant','Elephant','Elefant','🐘','elephant'),A('Leeuw','Lion','Löwe','🦁','lion'),A('Kikker','Frog','Frosch','🐸','frog'),A('Wolf','Wolf','Wolf','🐺','wolf'),A('Schaap','Sheep','Schaf','🐑','sheep')];
const meerDieren=list(`Konijn|Rabbit|Kaninchen|Konijn
Muis|Mouse|Maus|Muis
Cavia|Guinea pig|Meerschweinchen|Cavia
Vis|Fish|Fisch|Vis
Schildpad|Tortoise|Schildkröte|Schildpad
Hamster|Hamster|Hamster|Hamster
Egel|Hedgehog|Igel|Egel
Eekhoorn|Squirrel|Eichhörnchen|Eekhoorn
Vlinder|Butterfly|Schmetterling|Vlinder
Bij|Bee|Biene|Bij`);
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
Grijs|Grey|Grau|#888d98
Wit|White|Weiß|#ffffff
Beige|Beige|Beige|#d8bd90
Lichtblauw|Light blue|Hellblau|#a5d8f7
Donkerblauw|Dark blue|Dunkelblau|#16357c
Lichtgroen|Light green|Hellgrün|#a8e27c`);
const shapes=list(`Vierkant|Square|Quadrat|■
Driehoek|Triangle|Dreieck|▲
Cirkel|Circle|Kreis|●
Ster|Star|Stern|★
Zeshoek|Hexagon|Sechseck|⬢
Ovaal|Oval|Oval|⬭
Rechthoek|Rectangle|Rechteck|▬
Kruis|Cross|Kreuz|✚
Hart|Heart|Herz|♥
Ruit|Diamond|Raute|◆
Pijl|Arrow|Pfeil|➜
Vijfhoek|Pentagon|Fünfeck|⬟
Halve cirkel|Semicircle|Halbkreis|◗`);
export const categories=[
C('animals','Dieren','Animals','Tiere','🐾','forest',[...animal,...meerDieren]),
C('numbers','Cijfers','Numbers','Zahlen','🔢','math',originalNums),
C('colors','Kleuren','Colours','Farben','🎨','rainbow',colors),
C('shapes','Vormen','Shapes','Formen','🔶','geometry',shapes),
C('farm','Boerderijdieren','Farm animals','Bauernhoftiere','🐄','farm',[animal[2],animal[3],animal[4],animal[9],animal[0],animal[1],...list(`Varken|Pig|Schwein|🐖
Kip|Hen|Huhn|🐔
Haan|Rooster|Hahn|🐓
Geit|Goat|Ziege|🐐
Ezel|Donkey|Esel|🫏
Kalkoen|Turkey|Truthahn|🦃
Gans|Goose|Gans|Gans
Kuiken|Chick|Küken|Kuiken
Lam|Lamb|Lamm|Lam
Big|Piglet|Ferkel|Big
Konijn|Rabbit|Kaninchen|Konijn`)]),
C('wild','Wilde dieren','Wild animals','Wildtiere','🦁','jungle',[animal[5],animal[6],animal[7],animal[8],...list(`Aap|Monkey|Affe|🐒
Tijger|Tiger|Tiger|🐅
Zebra|Zebra|Zebra|🦓
Giraf|Giraffe|Giraffe|🦒
Beer|Bear|Bär|🐻
Slang|Snake|Schlange|🐍
Neushoorn|Rhino|Nashorn|🦏
Krokodil|Crocodile|Krokodil|🐊
Zeehond|Seal|Seehund|Zeehond
Dolfijn|Dolphin|Delfin|Dolfijn
Gorilla|Gorilla|Gorilla|Gorilla
Nijlpaard|Hippo|Nilpferd|Nijlpaard
Kangoeroe|Kangaroo|Känguru|Kangoeroe
Kameel|Camel|Kamel|Kameel
Vos|Fox|Fuchs|Vos
Hert|Deer|Hirsch|Hert
Panda|Panda|Panda|Panda
IJsbeer|Polar bear|Eisbär|IJsbeer`)]),
C('instruments','Muziekinstrumenten','Instruments','Musikinstrumente','🎵','music',list(`Piano|Piano|Klavier|🎹
Gitaar|Guitar|Gitarre|🎸
Trompet|Trumpet|Trompete|🎺
Viool|Violin|Geige|🎻
Drum|Drum|Trommel|🥁
Fluit|Flute|Flöte|🪈
Saxofoon|Saxophone|Saxofon|🎷
Accordeon|Accordion|Akkordeon|🪗
Maracas|Maracas|Rasseln|🪇
Banjo|Banjo|Banjo|🪕
Harp|Harp|Harfe|Harp
Triangel|Triangle|Triangel|Triangel
Tamboerijn|Tambourine|Tamburin|Tamboerijn
Xylofoon|Xylophone|Xylofon|Xylofoon
Mondharmonica|Mouth organ|Mundharmonika|Mondharmonica`)),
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
Vrachtwagen|Truck|Lastwagen|🚚
Tram|Tram|Straßenbahn|Tram
Politieauto|Police car|Polizeiauto|Politieauto
Schip|Ship|Schiff|Schip
Metro|Underground|U-Bahn|Metro
Brommer|Moped|Moped|Brommer
Scooter|Motor scooter|Motorroller|Scooter
Taxi|Taxi|Taxi|Taxi
Step|Kick scooter|Tretroller|Step
Caravan|Caravan|Wohnwagen|Caravan
Slee|Sledge|Schlitten|Slee`)),
C('weather','Natuur en weer','Nature and weather','Natur und Wetter','🌦️','weather',list(`Regen|Rain|Regen|🌧️
Onweer|Thunderstorm|Gewitter|⛈️
Wind|Wind|Wind|🌬️
Golven|Waves|Wellen|🌊
Vuur|Fire|Feuer|🔥
Sneeuw|Snow|Schnee|❄️
Zon|Sun|Sonne|☀️
Wolken|Clouds|Wolken|☁️
Mist|Fog|Nebel|🌫️
Regenboog|Rainbow|Regenbogen|🌈
Storm|Storm|Sturm|Storm
Hagel|Hail|Hagel|Hagel
Berg|Mountain|Berg|Berg
Strand|Beach|Strand|Strand
Maan|Moon|Mond|Maan`)),
C('home','Geluiden in huis','Home sounds','Geräusche zu Hause','🏠','home',list(`Deurbel|Doorbell|Türklingel|🔔
Telefoon|Telephone|Telefon|☎️
Wekker|Alarm clock|Wecker|⏰
Waterkraan|Tap|Wasserhahn|🚰
Douche|Shower|Dusche|🚿
Sleutels|Keys|Schlüssel|🔑
Schaar|Scissors|Schere|✂️
Toilet|Toilet|Toilette|🚽
Magnetron|Microwave|Mikrowelle|♨️
Deur|Door|Tür|🚪
Stofzuiger|Vacuum cleaner|Staubsauger|Stofzuiger
Wasmachine|Washing machine|Waschmaschine|Wasmachine
Klok|Clock|Uhr|Klok
Föhn|Hairdryer|Föhn|Föhn
Waterkoker|Kettle|Wasserkocher|Waterkoker
Tandenborstel|Toothbrush|Zahnbürste|Tandenborstel
Koffiezetapparaat|Coffee machine|Kaffeemaschine|Koffiezetapparaat
Hamer|Hammer|Hammer|Hamer
Zaag|Saw|Säge|Zaag
Computer|Computer|Computer|Computer`)),
C('human','Menselijke geluiden','Human sounds','Menschliche Geräusche','👏','people',list(`Lachen|Laughing|Lachen|😂
Huilen|Crying|Weinen|😭
Niezen|Sneezing|Niesen|🤧
Hoesten|Coughing|Husten|😷
Fluiten|Whistling|Pfeifen|😗
Gapen|Yawning|Gähnen|🥱
Klappen|Clapping|Klatschen|👏
Zingen|Singing|Singen|🎤
Slapen|Sleeping|Schlafen|😴
Praten|Talking|Sprechen|🗣️
Fluisteren|Whispering|Flüstern|Fluisteren
Roepen|Shouting|Rufen|Roepen
Tanden poetsen|Brushing teeth|Zähne putzen|Tanden poetsen
Eten|Eating|Essen|Eten
Drinken|Drinking|Trinken|Drinken`)),
C('birds','Vogels','Birds','Vögel','🐦','sky',[animal[3],...list(`Uil|Owl|Eule|🦉
Kraai|Crow|Krähe|🐦‍⬛
Duif|Pigeon|Taube|🕊️
Haan|Rooster|Hahn|🐓
Papegaai|Parrot|Papagei|🦜
Flamingo|Flamingo|Flamingo|🦩
Pinguïn|Penguin|Pinguin|🐧
Adelaar|Eagle|Adler|🦅
Pauw|Peacock|Pfau|🦚
Zwaan|Swan|Schwan|🦢
Gans|Goose|Gans|Gans
Merel|Blackbird|Amsel|Merel
Mus|Sparrow|Spatz|Mus
Toekan|Toucan|Tukan|Toekan
Roodborstje|Robin|Rotkehlchen|Roodborstje`)]),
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
Tafel|Table|Tisch|T
Clown|Clown|Clown|Clown
Eend|Duck|Ente|Eend
Fiets|Bicycle|Fahrrad|Fiets
Gitaar|Guitar|Gitarre|Gitaar
Iglo|Igloo|Iglu|Iglo
Jas|Jacket|Jacke|Jas
Olifant|Elephant|Elefant|Olifant
Uil|Owl|Eule|Uil
Wolf|Wolf|Wolf|Wolf
Xylofoon|Xylophone|Xylofon|Xylofoon`)),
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
Kers|Cherry|Kirsche|🍒
Citroen|Lemon|Zitrone|Citroen
Framboos|Raspberry|Himbeere|Framboos
Kiwi|Kiwi|Kiwi|Kiwi
Sla|Lettuce|Salat|Sla
Ui|Onion|Zwiebel|Ui
Paprika|Pepper|Paprika|Paprika
Aardappel|Potato|Kartoffel|Aardappel
Bloemkool|Cauliflower|Blumenkohl|Bloemkool
Erwten|Peas|Erbsen|Erwten
Pompoen|Pumpkin|Kürbis|Pompoen`)),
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
Hoofd|Head|Kopf|👤
Knie|Knee|Knie|Knie
Elleboog|Elbow|Ellenbogen|Elleboog
Haar|Hair|Haare|Haar
Buik|Tummy|Bauch|Buik
Rug|Back|Rücken|Rug
Nek|Neck|Nacken|Nek
Tenen|Toes|Zehen|Tenen
Duim|Thumb|Daumen|Duim
Wimpers|Eyelashes|Wimpern|Wimpers
Kin|Chin|Kinn|Kin`)),
C('emotions','Emoties','Emotions','Gefühle','😊','people',list(`Blij|Happy|Fröhlich|😊
Boos|Angry|Wütend|😡
Verdrietig|Sad|Traurig|😢
Bang|Scared|Ängstlich|😨
Verbaasd|Surprised|Überrascht|😮
Moe|Tired|Müde|😴
Verlegen|Shy|Schüchtern|😳
Trots|Proud|Stolz|😌
Verward|Confused|Verwirrt|😕
Verliefd|In love|Verliebt|😍
Ziek|Ill|Krank|Ziek
Verveeld|Bored|Gelangweilt|Verveeld
Zenuwachtig|Nervous|Nervös|Zenuwachtig
Rustig|Calm|Ruhig|Rustig
Ondeugend|Cheeky|Frech|Ondeugend`)),
C('jobs','Beroepen','Jobs','Berufe','👩‍⚕️','city',list(`Dokter|Doctor|Ärztin|👩‍⚕️
Bakker|Baker|Bäcker|👨‍🍳
Politieagent|Police officer|Polizist|👮
Brandweerman|Firefighter|Feuerwehrmann|👨‍🚒
Leraar|Teacher|Lehrer|👩‍🏫
Boer|Farmer|Bauer|👨‍🌾
Bouwer|Builder|Bauarbeiter|👷
Piloot|Pilot|Pilot|👩‍✈️
Kunstenaar|Artist|Künstlerin|👨‍🎨
Astronaut|Astronaut|Astronaut|👩‍🚀
Wetenschapper|Scientist|Wissenschaftler|👨‍🔬
Zangeres|Singer|Sängerin|👩‍🎤
Kapper|Hairdresser|Friseur|Kapper
Tandarts|Dentist|Zahnarzt|Tandarts
Dierenarts|Vet|Tierarzt|Dierenarts
Kok|Cook|Koch|Kok
Clown|Clown|Clown|Clown
Voetballer|Footballer|Fußballer|Voetballer
Badmeester|Lifeguard|Bademeister|Badmeester
Buschauffeur|Bus driver|Busfahrer|Buschauffeur
Slager|Butcher|Metzger|Slager
Verkoper|Shop assistant|Verkäufer|Verkoper`)),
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
Zingen|Singing|Singen|🎤
Lopen|Walking|Gehen|Lopen
Zitten|Sitting|Sitzen|Zitten
Klimmen|Climbing|Klettern|Klimmen
Gooien|Throwing|Werfen|Gooien
Duwen|Pushing|Schieben|Duwen
Zwaaien|Waving|Winken|Zwaaien
Schommelen|Swinging|Schaukeln|Schommelen
Tekenen|Drawing|Zeichnen|Tekenen
Schaatsen|Ice skating|Schlittschuhlaufen|Schaatsen
Skiën|Skiing|Skifahren|Skiën`)),
C('numbers20','Getallen tot 20','Numbers to 20','Zahlen bis 20','🔢','math',numberRows),
C('arithmetic','Optellen en aftrekken','Addition and subtraction','Plus und minus','➕','math',Array.from({length:18},(_,i)=>{const a=i+2,b=i%4+1,plus=i%2===0,ans=plus?a+b:a-b;return [a+(plus?' plus ':' min ')+b,a+(plus?' plus ':' minus ')+b,a+(plus?' plus ':' minus ')+b,String(ans)]})),
C('quantity','Hoeveelheden','Quantities','Mengen','🍏','garden',Array.from({length:10},(_,i)=>i===0?['een appel','one apple','ein Apfel','🍎']:[numsNL[i]+' appels',numsEN[i]+' apples',numsDE[i]+' Äpfel','🍎'.repeat(i+1)])),
C('time','Klokkijken','Telling time','Uhrzeit','🕒','time',[...Array.from({length:12},(_,i)=>[(i+1)+' uur',(i+1)+' o’clock',(i+1)+' Uhr','clock:'+String(i+1)]),
// halve uren: half een = 12.30 uur, dus de kleine wijzer staat tussen 12 en 1
...Array.from({length:12},(_,i)=>['Half '+numsNL[i],'Half past '+numsEN[(i+11)%12],'Halb '+numsDE[i],'clock:'+(i+.5)])])
];
// Local language-specific answer items. Rhyme examples need clear visual matches.
const rhyme=categories.find(c=>c.id==='rhyme');
rhyme.items=[
['Muis','🏠','Huis'],['Roos','📦','Doos'],['Pan','👨','Man'],['Beer','🌊','Meer'],['Kip','👄','Lip'],['Boek','🍪','Koek'],['Zon','🛢️','Ton'],['Sok','🕒','Klok'],['Taart','🃏','Kaart'],['Kraan','🌙','Maan'],['Hand','🧺','Mand'],['Tas','🧥','Jas'],['Slang','🗜️','Tang'],['Been','🧱','Steen'],['Bak','💰','Zak']].map((r,i)=>({id:'rhyme_'+i,nl:r[0],en:r[0],de:r[0],visual:r[1],answer:r[2]}));
rhyme.nlOnly=true;
// Frans en Spaans: naam van het thema en de woorden, in dezelfde volgorde als hierboven (_ = spatie).
const frEs={
animals:['Animaux','Animales','Chien Chat Vache Canard Cheval Éléphant Lion Grenouille Loup Mouton Lapin Souris Cochon_d’Inde Poisson Tortue Hamster Hérisson Écureuil Papillon Abeille',
 'Perro Gato Vaca Pato Caballo Elefante León Rana Lobo Oveja Conejo Ratón Cobaya Pez Tortuga Hámster Erizo Ardilla Mariposa Abeja'],
numbers:['Chiffres','Números'],
colors:['Couleurs','Colores','Bleu Vert Jaune Noir Violet Rose Rouge Marron Turquoise Orange Gris Blanc Beige Bleu_clair Bleu_foncé Vert_clair',
 'Azul Verde Amarillo Negro Morado Rosa Rojo Marrón Turquesa Naranja Gris Blanco Beige Azul_claro Azul_oscuro Verde_claro'],
shapes:['Formes','Formas','Carré Triangle Cercle Étoile Hexagone Ovale Rectangle Croix Cœur Losange Flèche Pentagone Demi-cercle',
 'Cuadrado Triángulo Círculo Estrella Hexágono Óvalo Rectángulo Cruz Corazón Rombo Flecha Pentágono Semicírculo'],
farm:['Animaux de la ferme','Animales de granja','Vache Canard Cheval Mouton Chien Chat Cochon Poule Coq Chèvre Âne Dindon Oie Poussin Agneau Porcelet Lapin',
 'Vaca Pato Caballo Oveja Perro Gato Cerdo Gallina Gallo Cabra Burro Pavo Ganso Pollito Cordero Cochinillo Conejo'],
wild:['Animaux sauvages','Animales salvajes','Éléphant Lion Grenouille Loup Singe Tigre Zèbre Girafe Ours Serpent Rhinocéros Crocodile Phoque Dauphin Gorille Hippopotame Kangourou Chameau Renard Cerf Panda Ours_polaire',
 'Elefante León Rana Lobo Mono Tigre Cebra Jirafa Oso Serpiente Rinoceronte Cocodrilo Foca Delfín Gorila Hipopótamo Canguro Camello Zorro Ciervo Panda Oso_polar'],
instruments:['Instruments','Instrumentos','Piano Guitare Trompette Violon Tambour Flûte Saxophone Accordéon Maracas Banjo Harpe Triangle Tambourin Xylophone Harmonica',
 'Piano Guitarra Trompeta Violín Tambor Flauta Saxofón Acordeón Maracas Banjo Arpa Triángulo Pandereta Xilófono Armónica'],
transport:['Transports','Transportes','Voiture Train Avion Ambulance Camion_de_pompiers Moto Tracteur Bus Bateau Hélicoptère Vélo Camion Tramway Voiture_de_police Paquebot Métro Mobylette Scooter Taxi Trottinette Caravane Luge',
 'Coche Tren Avión Ambulancia Camión_de_bomberos Moto Tractor Autobús Barco Helicóptero Bicicleta Camión Tranvía Coche_de_policía Crucero Metro Ciclomotor Escúter Taxi Patinete Caravana Trineo'],
weather:['Nature et météo','Naturaleza y tiempo','Pluie Orage Vent Vagues Feu Neige Soleil Nuages Brouillard Arc-en-ciel Tempête Grêle Montagne Plage Lune',
 'Lluvia Tormenta Viento Olas Fuego Nieve Sol Nubes Niebla Arcoíris Vendaval Granizo Montaña Playa Luna'],
home:['Bruits de la maison','Sonidos de casa','Sonnette Téléphone Réveil Robinet Douche Clés Ciseaux Toilettes Micro-ondes Porte Aspirateur Machine_à_laver Horloge Sèche-cheveux Bouilloire Brosse_à_dents Cafetière Marteau Scie Ordinateur',
 'Timbre Teléfono Despertador Grifo Ducha Llaves Tijeras Inodoro Microondas Puerta Aspiradora Lavadora Reloj Secador Hervidor Cepillo_de_dientes Cafetera Martillo Sierra Ordenador'],
human:['Bruits humains','Sonidos humanos','Rire Pleurer Éternuer Tousser Siffler Bâiller Applaudir Chanter Dormir Parler Chuchoter Crier Se_brosser_les_dents Manger Boire',
 'Reír Llorar Estornudar Toser Silbar Bostezar Aplaudir Cantar Dormir Hablar Susurrar Gritar Cepillarse_los_dientes Comer Beber'],
birds:['Oiseaux','Pájaros','Canard Hibou Corbeau Pigeon Coq Perroquet Flamant_rose Manchot Aigle Paon Cygne Oie Merle Moineau Toucan Rouge-gorge',
 'Pato Búho Cuervo Paloma Gallo Loro Flamenco Pingüino Águila Pavo_real Cisne Ganso Mirlo Gorrión Tucán Petirrojo'],
letters:['Lettres','Letras'],
initial:['Premières lettres','Primeras letras','Ballon Chat Souris Poisson Soleil Arbre Chien Pomme Rose Chaussette Stylo Porte Lampe Nez Table Clown Canard Vélo Guitare Igloo Veste Éléphant Hibou Loup Xylophone',
 'Balón Gato Ratón Pez Sol Árbol Perro Manzana Rosa Calcetín Bolígrafo Puerta Lámpara Nariz Mesa Payaso Pato Bicicleta Guitarra Iglú Chaqueta Elefante Búho Lobo Xilófono'],
food:['Fruits et légumes','Frutas y verduras','Pomme Banane Carotte Concombre Poire Raisin Fraise Tomate Brocoli Maïs Pastèque Ananas Orange Cerise Citron Framboise Kiwi Salade Oignon Poivron Pomme_de_terre Chou-fleur Petits_pois Citrouille',
 'Manzana Plátano Zanahoria Pepino Pera Uvas Fresa Tomate Brócoli Maíz Sandía Piña Naranja Cereza Limón Frambuesa Kiwi Lechuga Cebolla Pimiento Patata Coliflor Guisantes Calabaza'],
body:['Le corps','El cuerpo','Yeux Oreille Nez Bouche Main Pied Bras Jambe Dent Langue Doigt Tête Genou Coude Cheveux Ventre Dos Nuque Orteils Pouce Cils Menton',
 'Ojos Oreja Nariz Boca Mano Pie Brazo Pierna Diente Lengua Dedo Cabeza Rodilla Codo Pelo Barriga Espalda Nuca Dedos_del_pie Pulgar Pestañas Barbilla'],
emotions:['Émotions','Emociones','Content Fâché Triste Effrayé Surpris Fatigué Timide Fier Confus Amoureux Malade Ennuyé Nerveux Calme Coquin',
 'Contento Enfadado Triste Asustado Sorprendido Cansado Tímido Orgulloso Confundido Enamorado Enfermo Aburrido Nervioso Tranquilo Travieso'],
jobs:['Métiers','Profesiones','Médecin Boulanger Policier Pompier Maître Fermier Maçon Pilote Artiste Astronaute Scientifique Chanteuse Coiffeur Dentiste Vétérinaire Cuisinier Clown Footballeur Maître-nageur Chauffeur_de_bus Boucher Vendeur',
 'Doctora Panadero Policía Bombero Maestro Granjero Albañil Piloto Artista Astronauta Científico Cantante Peluquero Dentista Veterinario Cocinero Payaso Futbolista Socorrista Conductor_de_autobús Carnicero Vendedor'],
verbs:['Verbes','Verbos','Courir Sauter Dormir Nager Faire_du_vélo Lire Écrire Danser Manger Boire Peindre Chanter Marcher S’asseoir Grimper Lancer Pousser Faire_coucou Se_balancer Dessiner Patiner Skier',
 'Correr Saltar Dormir Nadar Montar_en_bici Leer Escribir Bailar Comer Beber Pintar Cantar Caminar Sentarse Trepar Lanzar Empujar Saludar Columpiarse Dibujar Patinar Esquiar'],
numbers20:['Nombres jusqu’à 20','Números hasta 20'],
arithmetic:['Additions et soustractions','Sumas y restas'],
quantity:['Quantités','Cantidades'],
time:['L’heure','La hora']};
const numsFR='un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt'.split(' ');
const numsES='uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' ');
const telwoord=(i,n)=>[numsFR[n],numsES[n]];
const regels={numbers:telwoord,numbers20:telwoord,letters:i=>[i.nl,i.nl],
arithmetic:i=>[i.en.replace('minus','moins'),i.en.replace('plus','más').replace('minus','menos')],
quantity:(i,n)=>n?[numsFR[n]+' pommes',numsES[n]+' manzanas']:['une pomme','una manzana'],
time:(i,n)=>{if(n<12)return n?[(n+1)+' heures','Las '+(n+1)]:['1 heure','La 1'];const u=(n+11)%12; // halve uren
return u?[numsFR[u][0].toUpperCase()+numsFR[u].slice(1)+' heures et demie','Las '+numsES[u]+' y media']:['Une heure et demie','La una y media'];}};
for(const c of categories){
const [fr,es,wFR,wES]=frEs[c.id]||[c.nl,c.nl];c.fr=fr;c.es=es;
const f=wFR?.split(' '),e=wES?.split(' ');
c.items.forEach((i,n)=>{[i.fr,i.es]=f?[f[n].replace(/_/g,' '),e[n].replace(/_/g,' ')]:regels[c.id]?regels[c.id](i,n):[i.nl,i.nl];});}
// Beginning-letter answer is language-specific; use the first letter of spoken word.
export function visualFor(cat,item,lang){return cat.id==='initial'?item[lang].normalize('NFD')[0].toUpperCase():item.visual;}
export function answerFor(cat,item,lang){return cat.id==='rhyme'?item.answer:cat.id==='initial'?visualFor(cat,item,lang):cat.id==='arithmetic'?item.visual:cat.id==='time'||cat.id==='quantity'?item[lang]:item[lang];}

// Woorden die op elkaar lijken, in geluid of in beeld, komen nooit samen als antwoordkeuze in beeld.
const lookalikes={
animals:[['Hond','Wolf'],['Kikker','Eend'],['Hamster','Cavia']],
farm:[['Schaap','Geit','Lam'],['Kip','Kalkoen'],['Ezel','Eend','Gans'],['Varken','Big'],['Kip','Kuiken']],
wild:[['Leeuw','Tijger','Beer','Gorilla','IJsbeer'],['Aap','Gorilla'],['Wolf','Zeehond'],['Beer','IJsbeer','Panda']],
birds:[['Uil','Duif'],['Kraai','Papegaai'],['Eend','Pinguïn','Zwaan','Gans'],['Merel','Mus','Roodborstje']],
instruments:[['Gitaar','Banjo','Harp'],['Piano','Harp'],['Trompet','Saxofoon'],['Accordeon','Mondharmonica'],['Maracas','Tamboerijn'],['Drum','Tamboerijn']],
transport:[['Ambulance','Brandweerwagen','Politieauto'],['Auto','Vrachtwagen','Taxi','Bus'],['Motor','Tractor','Boot','Brommer','Scooter'],['Vliegtuig','Helikopter'],['Trein','Metro','Tram'],['Boot','Schip'],['Step','Scooter']],
weather:[['Wind','Golven','Storm'],['Regen','Hagel'],['Onweer','Storm'],['Golven','Strand']],
home:[['Waterkraan','Douche','Toilet'],['Wekker','Magnetron','Klok'],['Stofzuiger','Föhn','Wasmachine'],['Waterkoker','Koffiezetapparaat','Wasmachine'],['Tandenborstel','Zaag'],['Deur','Hamer']],
human:[['Praten','Fluisteren'],['Praten','Roepen','Zingen']],
colors:[['Blauw','Lichtblauw','Donkerblauw','Turkoois'],['Groen','Lichtgroen','Turkoois'],['Wit','Beige']],
shapes:[['Zeshoek','Vijfhoek'],['Vierkant','Ruit'],['Cirkel','Halve cirkel']],
body:[['Voet','Tenen'],['Hand','Vinger','Duim'],['Ogen','Wimpers'],['Hoofd','Kin','Haar','Nek'],['Mond','Kin'],['Arm','Elleboog'],['Been','Knie']],
emotions:[['Ziek','Moe','Verdrietig'],['Bang','Zenuwachtig'],['Rustig','Moe','Trots'],['Verveeld','Moe','Boos'],['Blij','Ondeugend']],
jobs:[['Dokter','Tandarts','Dierenarts','Wetenschapper'],['Bakker','Kok','Slager']],
verbs:[['Rennen','Lopen'],['Tekenen','Schrijven','Schilderen']]};
export function soundsAlike(cat,a,b){return (lookalikes[cat.id]||[]).some(g=>g.includes(a.nl)&&g.includes(b.nl));}
