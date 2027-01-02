// Inhalte der Ausbildung (js/games/typed/gallery.js): Name abtippen, dann erscheint das Bild.
// name: wird getippt, darum nur Buchstaben. Vor dem Tippen steht nur die kurze Frage ask da. fact: kommt mit dem Bild und sagt alles. hint: Frage in der Abschlussprüfung. Texte in Schweizer Schreibweise.
// shown: Schreibweise über dem Text, wenn sie Zeichen hat, die man nicht tippen kann. glow: schwarzer Rand des Bilds verschwindet in der Nacht.
// img: Datei in assets/bilder/, sky: Sternbild aus constellations.js. by, from, license: Urheber, Herkunft und Lizenz, die Hilfe zeigt sie alle.
const PD = 'gemeinfrei', BY = 'CC BY 4.0';
const ART = {by:'Zeichnung: Johan Meuris, Stellarium', from:'https://github.com/Stellarium/stellarium-skycultures', license:'Free Art License 1.3, eingefärbt'};
const hubble = (by, id) => ({by, from:`https://esahubble.org/images/${id}/`, license:BY});
const nasa = (id, by='NASA') => ({by, from:`https://images.nasa.gov/details/${id}`, license:PD});

export const GALLERY = {
  planets: {one:'Planet', ask:'Welcher Planet ist das?', items:[
    {name:'Merkur', img:'merkur', glow:true, ...nasa('PIA15160','NASA/Johns Hopkins University APL/Carnegie Institution'), hint:'Der kleinste Planet, ganz nah bei der Sonne.', fact:'Der kleinste Planet, und der nächste bei der Sonne. Ein Jahr dauert hier nur 88 Tage. Am Tag ist es über 400 Grad heiss, in der Nacht fast 200 Grad unter null.'},
    {name:'Venus', img:'venus', glow:true, ...nasa('PIA00271','NASA/JPL'), hint:'Der heisseste Planet.', fact:'Der heisseste Planet: rund 460 Grad! Ihre dichte Lufthülle hält die Wärme fest. Ein Radar hat durch die Wolken geschaut, die Farben kamen später dazu.'},
    {name:'Erde', img:'erde', glow:true, ...nasa('as17-148-22727'), hint:'Hier wohnst du.', fact:'Hier wohnst du. Es ist der einzige Planet, auf dem wir Leben kennen. Das Foto machte die Crew von Apollo 17 im Jahr 1972 auf dem Weg zum Mond.'},
    {name:'Mars', img:'mars', glow:true, ...nasa('PIA00407','NASA/JPL/USGS'), hint:'Der rote Planet.', fact:'Der rote Planet. Rost macht ihn rot. Hier steht der höchste Vulkan im Sonnensystem, Olympus Mons. Er ist über 20 Kilometer hoch.'},
    {name:'Jupiter', img:'jupiter', glow:true, ...nasa('PIA22946','NASA/JPL-Caltech/SwRI/MSSS/Kevin M. Gill'), hint:'Der grösste von allen.', fact:'Der grösste Planet. Alle anderen zusammen hätten in ihm Platz. Der rote Fleck ist ein Sturm, grösser als die Erde.'},
    {name:'Saturn', img:'saturn', glow:true, ...nasa('PIA11141','NASA/JPL/Space Science Institute'), hint:'Der mit den grossen Ringen.', fact:'Der Planet mit den grossen Ringen. Sie bestehen aus unzähligen Brocken aus Eis und Gestein. Manche sind klein wie Staub, andere gross wie ein Haus.'},
    {name:'Uranus', img:'uranus', glow:true, ...nasa('PIA18182','NASA/JPL-Caltech'), hint:'Er rollt auf der Seite um die Sonne.', fact:'Er rollt auf der Seite um die Sonne, denn seine Achse liegt fast flach. Mit minus 224 Grad hat er die kälteste Lufthülle aller Planeten.'},
    {name:'Neptun', img:'neptun', glow:true, ...nasa('PIA01492','NASA/JPL'), hint:'Der Planet ganz weit draussen.', fact:'Der Planet ganz weit draussen. Für eine Runde um die Sonne braucht er 165 Jahre. Hier toben die schnellsten Stürme: bis 2000 Kilometer pro Stunde.'},
  ]},
  suit: {one:'Teil', ask:'Was ziehst du jetzt an?', items:[
    {name:'Windel', fact:'Kein Witz! Ein Ausstieg dauert viele Stunden, und draussen gibt es kein WC. Darum kommt sie zuerst.'},
    {name:'Kühlanzug', fact:'Unterwäsche mit Wasserleitung: Durch dünne Schläuche fliesst kühles Wasser. Ohne sie würdest du im dichten Anzug sofort schwitzen.'},
    {name:'Hose', fact:'Jetzt kommt die dicke Schicht aus vielen Lagen Stoff. Sie schützt dich vor Hitze, Kälte und winzigen Steinchen, die im All herumfliegen.'},
    {name:'Stiefel', hint:'Warme Füsse braucht man auch im All.', fact:'Sie halten deine Füsse warm. Gehen musst du draussen nicht. Du hältst dich mit den Stiefeln an der Raumstation fest, damit du die Hände frei hast.'},
    {name:'Oberteil', fact:'Es ist eine feste Schale, hart wie ein Panzer. Du schlüpfst von unten hinein, so wie in einen Pullover.'},
    {name:'Haube', fact:'Damit hörst du die anderen, denn in ihr stecken Kopfhörer und Mikrofon. Astronauten nennen sie Snoopy-Mütze, weil sie aussieht wie der Hund aus dem Comic.'},
    {name:'Handschuhe', hint:'Das Wichtigste zum Arbeiten.', fact:'Mit ihnen arbeitest du. In den Fingerspitzen sitzt eine kleine Heizung, denn im Schatten ist es draussen über 100 Grad unter null.'},
    {name:'Helm', hint:'Mit einer Schicht aus echtem Gold.', fact:'Auf seinem Visier liegt eine hauchdünne Schicht aus echtem Gold. Sie schützt deine Augen vor dem grellen Sonnenlicht.'},
    {name:'Rucksack', hint:'Dein eigenes kleines Raumschiff.', fact:'Dein eigenes kleines Raumschiff: Darin sind Luft, Strom, Kühlwasser und Funk. Das reicht für rund acht Stunden.'},
    {name:'Sauerstoff', fact:'Jetzt hast du auch etwas zum Atmen. Ventil auf, der Anzug füllt sich. Du bist bereit für den Ausstieg!'},
  ]},
  stars: {one:'Sternbild', ask:'Was zeigen diese Sterne?', items:[
    {name:'Grosser Wagen', sky:'wagen', hint:'Sieben helle Sterne, die fast jeder kennt.', fact:'Sieben helle Sterne, die fast jeder kennt: Vier sind der Wagen, drei die Deichsel. Du siehst ihn das ganze Jahr. Verlängere die hintere Kante etwa fünfmal, dann findest du den Polarstern.'},
    {name:'Grosser Bär', sky:'baer', ...ART, hint:'Erkennst du den Wagen von vorhin? Er gehört zu einem Tier.', fact:'Erkennst du den Grossen Wagen von vorhin? Er ist nur ein Teil des Bären: Die Deichsel ist sein Schwanz. Echte Bären haben gar keinen so langen!'},
    {name:'Cassiopeia', sky:'cassiopeia', ...ART, fact:'Fünf Sterne, geformt wie ein W. Du siehst sie bei uns das ganze Jahr. Cassiopeia ist eine eitle Königin aus einer griechischen Sage.'},
    {name:'Orion', sky:'orion', ...ART, hint:'Drei Sterne in einer Reihe sind sein Gürtel.', fact:'Orion ist ein Jäger und steht im Winter am Abendhimmel. Die drei Sterne in einer Reihe sind sein Gürtel. Der helle rote Stern an seiner Schulter heisst Beteigeuze.'},
    {name:'Löwe', sky:'loewe', ...ART, hint:'Ein Raubtier, das du im Frühling siehst.', fact:'Das Raubtier siehst du im Frühling am Abendhimmel. Sein hellster Stern heisst Regulus. Das bedeutet kleiner König.'},
    {name:'Stier', sky:'stier', ...ART, hint:'Achtung, zwei lange Hörner!', fact:'Achtung, zwei lange Hörner! Sein rotes Auge ist der Stern Aldebaran. Zum Stier gehören auch die Plejaden, ein Sternhaufen, den du ohne Fernrohr siehst.'},
    {name:'Schwan', sky:'schwan', ...ART, hint:'Im Sommer fliegt er die Milchstrasse entlang.', fact:'Im Sommer fliegt er die Milchstrasse entlang. Sein hellster Stern heisst Deneb und sitzt am Schwanz. Er leuchtet viele tausend Mal stärker als unsere Sonne.'},
    {name:'Skorpion', sky:'skorpion', ...ART, hint:'Im Sommer steht er tief im Süden.', fact:'Im Sommer steht er tief im Süden. Sein Herz ist der rote Stern Antares. Bei uns siehst du nur den oberen Teil, der Schwanz bleibt unter dem Horizont.'},
  ]},
  rockets: {one:'Rakete', ask:'Welche Rakete ist das?', items:[
    {name:'Atlas', img:'atlas', ...nasa('KSC-62PC-0011'), fact:'Mit ihr flog 1962 der erste Amerikaner um die Erde, John Glenn. In seiner engen Kapsel umkreiste er sie dreimal.'},
    {name:'Titan', img:'titan', ...nasa('S64-21560'), fact:'Sie brachte die Gemini-Kapseln ins All, mit zwei Astronauten auf einmal. Dort übte die NASA für den Mond, zum Beispiel das Andocken.'},
    {name:'Sojus', img:'sojus', ...nasa('NHQ201909250058','NASA/Victor Zelentsov'), hint:'Sie fliegt schon seit 1966.', fact:'Die russische Sojus fliegt schon seit 1966. Sie ist eine der meistgeflogenen Raketen der Welt und bringt Menschen zur ISS.'},
    {name:'Saturn V', img:'saturn5', ...nasa('6901000'), hint:'Die Rakete für den Mond.', fact:'Mit ihr flogen die Apollo-Astronauten zum Mond. Sie war 111 Meter hoch. Das V ist eine römische Fünf.'},
    {name:'Space Shuttle', img:'shuttle', ...nasa('s37-s-007'), hint:'Startet wie eine Rakete, landet wie ein Flugzeug.', fact:'Es startete wie eine Rakete und landete wie ein Flugzeug. Von 1981 bis 2011 flogen die Raumfähren 135 Mal. Eine davon brachte das Hubble-Teleskop ins All.'},
    {name:'Buran', img:'buran', by:'US-Verteidigungsministerium, Dave Casey', from:'https://commons.wikimedia.org/wiki/File:Buran_on_An-225_(Le_Bourget_1989)_(cropped).JPEG', license:PD, fact:'Sie sieht aus wie das Space Shuttle, kommt aber aus der Sowjetunion. Buran flog nur ein einziges Mal: 1988, ohne Menschen an Bord, und landete ganz von allein. Hier reist sie auf dem Rücken eines Flugzeugs.'},
    {name:'Ariane', img:'ariane', ...nasa('NHQ202112250022','NASA/Chris Gunn'), hint:'Die Rakete aus Europa.', fact:'Die Rakete aus Europa. Sie startet in Südamerika, nahe beim Äquator. Hier bringt eine Ariane 5 das James-Webb-Teleskop ins All.'},
    {name:'Falcon Heavy', img:'falcon', ...nasa('KSC-20180206-PH_KLS02_0044','NASA/Kim Shiflett'), fact:'Sie sieht aus wie drei Raketen nebeneinander. Beim ersten Flug 2018 schickte sie ein Auto ins All. Zwei ihrer drei Teile landeten danach gleichzeitig wieder auf der Erde.'},
    {name:'Artemis', img:'artemis', ...nasa('NHQ202211160208','NASA/Bill Ingalls'), fact:'Zurück zum Mond! So heisst das Mondprogramm der NASA, die Rakete dazu heisst SLS. 2022 flog ihre Kapsel zum ersten Mal um den Mond, noch ohne Menschen.'},
    {name:'Starship', img:'starship', by:'Steve Jurvetson', from:'https://commons.wikimedia.org/wiki/File:The_Calm_Before_the_Supersonic_Boom_(54064037265).jpg', license:'CC BY 2.0, Ausschnitt', fact:'Die grösste Rakete der Welt, gebaut von SpaceX. Sie ist rund 120 Meter hoch, höher als die Saturn V. 2024 fing der Startturm die untere Stufe zum ersten Mal mit zwei riesigen Armen auf.'},
  ]},
  hubble: {one:'Bild', ask:'Was ist hier zu sehen?', items:[
    {name:'Andromedagalaxie', img:'andromeda', by:'Adam Evans', from:'https://commons.wikimedia.org/wiki/File:Andromeda_Galaxy_(with_h-alpha).jpg', license:'CC BY 2.0, verkleinert', fact:'Unsere grosse Nachbarin im All, 2,5 Millionen Lichtjahre weit weg. In einer dunklen Nacht siehst du sie ohne Fernrohr, als blassen Fleck. Hubble kann nur Stücke von ihr fotografieren, darum kommt dieses Bild aus einem kleineren Teleskop.'},
    {name:'Orionnebel', img:'orionnebel', ...hubble('NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team','heic0601a'), fact:'In dieser riesigen Wolke aus Gas und Staub entstehen gerade neue Sterne. Du findest sie im Sternbild Orion, unter dem Gürtel.'},
    {name:'Säulen der Schöpfung', img:'adlernebel', ...hubble('NASA, ESA/Hubble, Hubble Heritage Team','heic1501a'), fact:'Türme aus Gas und Staub, auf Englisch Pillars of Creation. Es ist eines der berühmtesten Bilder von Hubble. Die Säulen stehen im Adlernebel und sind mehrere Lichtjahre hoch. In ihnen entstehen neue Sterne.'},
    {name:'Krebsnebel', img:'krebsnebel', ...hubble('NASA, ESA, Allison Loll, Jeff Hester (Arizona State University), Davide De Martin','heic0515a'), hint:'Die Reste einer gewaltigen Explosion.', fact:'Die Reste einer gewaltigen Explosion. Im Jahr 1054 sah man hier einen Stern explodieren, sogar am Tag. Die Trümmer fliegen noch heute auseinander.'},
    {name:'Ringnebel', img:'ringnebel', ...hubble('NASA, ESA, C. Robert O’Dell (Vanderbilt University)','heic1310a'), hint:'Ein Stern hat seine Hülle abgeworfen.', fact:'Ein Stern hat am Ende seines Lebens seine Hülle abgeworfen. Auch unserer Sonne geht es einmal so, aber erst in Milliarden Jahren.'},
    {name:'Pferdekopfnebel', img:'pferdekopf', ...hubble('NASA, ESA, Hubble Heritage Team (AURA/STScI)','heic1307a'), hint:'Welches Tier versteckt sich in der Wolke?', fact:'Eine Staubwolke im Sternbild Orion, geformt wie ein Pferdekopf. Hubble hat sie in unsichtbarem Wärmelicht fotografiert.'},
    {name:'Strudelgalaxie', img:'strudel', ...hubble('NASA, ESA, S. Beckwith (STScI), Hubble Heritage Team (STScI/AURA)','heic0506a'), fact:'Ein Wirbel aus Milliarden Sternen. In ihren Armen leuchten junge Sterne. Die kleine Galaxie daneben zieht mit ihrer Schwerkraft an ihr.'},
    {name:'Sombrerogalaxie', img:'sombrero', ...hubble('NASA/ESA, Hubble Heritage Team (STScI/AURA)','opo0328a'), fact:'Sie heisst wie ein Hut aus Mexiko. Wir sehen sie fast genau von der Seite. Das dunkle Band ist Staub, und in der Mitte sitzt ein riesiges schwarzes Loch.'},
    {name:'Schmetterlingsnebel', img:'schmetterling', ...hubble('NASA, ESA, Hubble SM4 ERO Team','heic0910h'), fact:'Seine zwei Flügel sind aus heissem Gas. Ein sterbender Stern schleudert es in zwei Richtungen davon. Es ist über 20000 Grad heiss.'},
    {name:'Rosengalaxie', img:'rose', ...hubble('NASA, ESA, Hubble Heritage Team (STScI/AURA)','heic1107a'), fact:'Zwei Galaxien, zusammen geformt wie eine Blume. Die kleinere hat die grössere mit ihrer Schwerkraft verbogen. Forscher nennen das Paar Arp 273, viele sagen Rose dazu.'},
    {name:'Sternhaufen', img:'sternhaufen', ...hubble('NASA, ESA, Hubble Heritage Team (STScI/AURA), A. Nota (ESA/STScI), Westerlund 2 Science Team','heic1509a'), fact:'Rund 3000 Sterne auf einem Haufen. Er heisst Westerlund 2. Seine Sterne sind erst etwa zwei Millionen Jahre alt, das ist für Sterne sehr jung. Mit diesem Bild feierte Hubble seinen 25. Geburtstag.'},
    {name:'Tiefes Feld', img:'tiefesfeld', ...hubble('NASA, ESA, S. Beckwith (STScI), HUDF-Team','heic0611b'), fact:'Hier hat Hubble ins Leere fotografiert: viele Stunden lang auf ein winziges Stück Himmel, in dem nichts zu sein schien. Zu sehen waren rund 10000 Galaxien! Fast jeder Fleck ist eine, mit Milliarden von Sternen.'},
  ]},
  animals: {one:'Tier', ask:'Wer flog hier ins All?', items:[
    {name:'Miss Baker', img:'baker', ...nasa('5909731'), fact:'Ein winziges Totenkopfäffchen. 1959 flog es mit einer Jupiter-Rakete ins All und kam gesund zurück. Es wurde 27 Jahre alt.'},
    {name:'Belka und Strelka', img:'belka', by:'Museum für Kosmonautik / Hauptarchiv Moskau', from:'https://commons.wikimedia.org/wiki/File:Belka_and_Strelka.jpg', license:'CC BY 4.0, verkleinert', fact:'Zwei Hündinnen, ein Flug: 1960 umkreisten sie einen Tag lang die Erde und landeten gesund. Strelka bekam später sechs Welpen.'},
    {name:'Ham', img:'ham', ...nasa('S63-18198'), hint:'Ein Schimpanse mit einer Aufgabe.', fact:'Der Schimpanse flog 1961 ins All und hatte eine Aufgabe: Er drückte unterwegs Hebel, wie er es gelernt hatte. Nach der Landung bekam er einen Apfel.'},
    {name:'Felicette', shown:'Félicette', img:'felicette', fact:'Die erste Katze im All. 1963 flog sie mit einer französischen Rakete und landete sicher am Fallschirm. Ein Foto, das wir zeigen dürfen, haben wir nicht gefunden. Darum ist sie hier gezeichnet.'},
    {name:'Arabella', img:'arabella', ...nasa('sl3-108-1307'), fact:'Die Kreuzspinne zeigte, dass man auch ohne Schwerkraft weben kann. 1973 spann sie auf der Raumstation Skylab ein Netz. Das erste war noch krumm, die nächsten wurden fast perfekt.'},
    {name:'Bärtierchen', img:'baertierchen', by:'Schokraie et al., PLoS ONE', from:'https://commons.wikimedia.org/wiki/File:SEM_image_of_Milnesium_tardigradum_in_active_state_-_journal.pone.0045682.g001-2.png', license:'CC BY 2.5, verkleinert', fact:'Winzig und fast nicht kaputtzukriegen. Es ist höchstens etwa einen Millimeter gross. 2007 überlebten einige Bärtierchen zehn Tage im freien All, ganz ohne Raumanzug.'},
    {name:'Laika', img:'laika', by:'Museum für Kosmonautik / Hauptarchiv Moskau', from:'https://commons.wikimedia.org/wiki/File:Laika_in_1957.jpg', license:'CC BY 4.0, verkleinert', hint:'Die erste Hündin, die um die Erde flog.', fact:'Die Hündin aus Moskau umkreiste 1957 als erstes Tier die Erde. Leider überlebte sie den Flug nicht. Heute erinnert ein Denkmal an sie.'},
  ]},
  pioneers: {one:'Pionier', ask:'Wer ist das?', items:[
    {name:'Juri Gagarin', img:'gagarin', by:'Arto Jousi, Finnisches Museum für Fotografie, restauriert von Adam Cuerden', from:'https://commons.wikimedia.org/wiki/File:Yuri_Gagarin_(1961)_-_Restoration.jpg', license:PD, hint:'Der erste Mensch im All.', fact:'Er war der erste Mensch im All. Am 12. April 1961 umkreiste er in der Kapsel Wostok 1 einmal die Erde. Der Flug dauerte 108 Minuten.'},
    {name:'Walentina Tereschkowa', img:'tereschkowa', by:'RIA Novosti, Alexander Mokletsov', from:'https://commons.wikimedia.org/wiki/File:RIAN_archive_612748_Valentina_Tereshkova.jpg', license:'CC BY-SA 3.0, verkleinert', fact:'Sie war 1963 die erste Frau im All. Ganz allein flog sie 48 Mal um die Erde, fast drei Tage lang. Vorher arbeitete sie in einer Fabrik und sprang in der Freizeit Fallschirm.'},
    {name:'Alexei Leonow', img:'leonow', by:'NASA', from:'https://commons.wikimedia.org/wiki/File:Alexei_Leonov.jpg', license:PD, fact:'1965 verliess er als erster Mensch im All seine Kapsel. Zwölf Minuten schwebte er an einer Leine. Sein Anzug blähte sich so auf, dass er fast nicht mehr zurück in die Kapsel kam.'},
    {name:'Neil Armstrong', img:'armstrong', ...nasa('9018112'), hint:'Der erste Mensch auf dem Mond.', fact:'Er war 1969 der erste Mensch auf dem Mond. Dort sagte er: Das ist ein kleiner Schritt für einen Menschen, aber ein riesiger Sprung für die Menschheit.'},
    {name:'Buzz Aldrin', img:'aldrin', by:'NASA, Neil Armstrong', from:'https://commons.wikimedia.org/wiki/File:Aldrin_Apollo_11.jpg', license:PD, fact:'Er war 1969 der zweite Mensch auf dem Mond, kurz nach Neil Armstrong. Armstrong hat das Foto gemacht: Schau genau, er spiegelt sich im Visier.'},
    {name:'Mae Jemison', img:'jemison', ...nasa('S92-40463'), fact:'Sie ist Ärztin, Ingenieurin und Astronautin. 1992 flog sie als erste schwarze Frau ins All, mit dem Space Shuttle Endeavour.'},
    {name:'Claude Nicollier', img:'nicollier', ...nasa('S93-40688'), fact:'Er war 1992 der erste Schweizer im All. Bis 1999 flog er viermal mit dem Space Shuttle. Zweimal half er, das Hubble-Teleskop zu reparieren.'},
    {name:'Alexander Gerst', img:'gerst', ...nasa('jsc2013e059969','NASA/Robert Markowitz'), fact:'Der deutsche Astronaut lebte zweimal auf der ISS, zusammen fast ein Jahr. 2018 war er dort als erster Deutscher Kommandant.'},
    {name:'Matthias Maurer', img:'maurer', ...nasa('jsc2020e056247_alt','NASA'), fact:'Der deutsche Astronaut flog im November 2021 zur ISS und blieb fast sechs Monate. Im März 2022 stieg er für rund sieben Stunden ins freie All aus, um die Station zu reparieren und auszubauen.'},
  ]},
};

// Abschlussprüfung: aus jeder Gruppe eines, dazu zwei weitere Planeten oder Sternbilder. Nur Namen, die man sich merken kann.
const QUIZ = [['planets','Erde','Mars','Jupiter','Saturn'],['planets','Merkur','Venus','Neptun','Uranus'],['stars','Orion','Löwe','Stier','Schwan'],['stars','Grosser Wagen','Grosser Bär','Skorpion'],
  ['suit','Helm','Rucksack','Stiefel','Handschuhe'],['rockets','Saturn V','Space Shuttle','Sojus','Ariane'],['animals','Laika','Ham'],['hubble','Ringnebel','Krebsnebel','Pferdekopfnebel'],['pioneers','Juri Gagarin','Neil Armstrong']];
export const quizItems = (rnd=Math.random) => QUIZ.map(([set,...names]) => {
  const name = names[Math.floor(rnd()*names.length)], at = GALLERY[set].items.findIndex(i => i.name===name);
  return {...GALLERY[set].items[at], suit:set==='suit' ? at : undefined};
});
