// Inhalte der Ausbildung (js/games/typed/gallery.js): Name abtippen, dann erscheint das Bild.
// name: wird getippt, darum nur Buchstaben. hint: steht vor dem Tippen da. fact: kommt mit dem Bild. Texte in Schweizer Schreibweise.
// img: Datei in assets/bilder/, sky: Sternbild aus constellations.js. by, from, license: Urheber, Herkunft und Lizenz, die Hilfe zeigt sie alle.
const PD = 'gemeinfrei', BY = 'CC BY 4.0';
const ART = {by:'Zeichnung: Johan Meuris, Stellarium', from:'https://github.com/Stellarium/stellarium-skycultures', license:'Free Art License 1.3, eingefärbt'};
const hubble = (by, id) => ({by, from:`https://esahubble.org/images/${id}/`, license:BY});
const nasa = (id, by='NASA') => ({by, from:`https://images.nasa.gov/details/${id}`, license:PD});

export const GALLERY = {
  stars: {one:'Sternbild', items:[
    {name:'Grosser Wagen', sky:'wagen', hint:'Sieben helle Sterne, die fast jeder kennt.', fact:'Vier Sterne sind der Wagen, drei die Deichsel. Du siehst ihn das ganze Jahr. Verlängere die hintere Kante etwa fünfmal, dann findest du den Polarstern.'},
    {name:'Grosser Bär', sky:'baer', ...ART, hint:'Erkennst du den Wagen von vorhin? Er gehört zu einem Tier.', fact:'Der Grosse Wagen ist nur ein Teil des Bären: Die Deichsel ist sein Schwanz. Echte Bären haben gar keinen so langen!'},
    {name:'Cassiopeia', sky:'cassiopeia', ...ART, hint:'Fünf Sterne, geformt wie ein W.', fact:'Cassiopeia ist eine eitle Königin aus einer griechischen Sage. Ihr W siehst du bei uns das ganze Jahr.'},
    {name:'Orion', sky:'orion', ...ART, hint:'Drei Sterne in einer Reihe sind sein Gürtel.', fact:'Orion ist ein Jäger und steht im Winter am Abendhimmel. Der helle rote Stern an seiner Schulter heisst Beteigeuze.'},
    {name:'Löwe', sky:'loewe', ...ART, hint:'Ein Raubtier, das du im Frühling siehst.', fact:'Sein hellster Stern heisst Regulus. Das bedeutet kleiner König.'},
    {name:'Stier', sky:'stier', ...ART, hint:'Achtung, zwei lange Hörner!', fact:'Das rote Auge des Stiers ist der Stern Aldebaran. Zum Stier gehören auch die Plejaden, ein Sternhaufen, den du ohne Fernrohr siehst.'},
    {name:'Schwan', sky:'schwan', ...ART, hint:'Im Sommer fliegt er die Milchstrasse entlang.', fact:'Sein hellster Stern heisst Deneb und sitzt am Schwanz. Er leuchtet viele tausend Mal stärker als unsere Sonne.'},
    {name:'Skorpion', sky:'skorpion', ...ART, hint:'Im Sommer steht er tief im Süden.', fact:'Sein Herz ist der rote Stern Antares. Bei uns siehst du nur den oberen Teil, der Schwanz bleibt unter dem Horizont.'},
  ]},
  rockets: {one:'Rakete', items:[
    {name:'Atlas', img:'atlas', ...nasa('KSC-62PC-0011'), hint:'Mit ihr flog der erste Amerikaner um die Erde.', fact:'1962 brachte sie John Glenn ins All. In seiner engen Kapsel umkreiste er die Erde dreimal.'},
    {name:'Titan', img:'titan', ...nasa('S64-21560'), hint:'Sie trug zwei Astronauten auf einmal.', fact:'Die Titan brachte die Gemini-Kapseln ins All. Dort übte die NASA für den Mond, zum Beispiel das Andocken.'},
    {name:'Sojus', img:'sojus', ...nasa('NHQ201909250058','NASA/Victor Zelentsov'), hint:'Sie fliegt schon seit 1966.', fact:'Die russische Sojus ist eine der meistgeflogenen Raketen der Welt. Sie bringt Menschen zur ISS.'},
    {name:'Saturn V', img:'saturn5', ...nasa('6901000'), hint:'Die Rakete für den Mond.', fact:'Mit ihr flogen die Apollo-Astronauten zum Mond. Sie war 111 Meter hoch. Das V ist eine römische Fünf.'},
    {name:'Space Shuttle', img:'shuttle', ...nasa('s37-s-007'), hint:'Startet wie eine Rakete, landet wie ein Flugzeug.', fact:'Von 1981 bis 2011 flogen die Raumfähren 135 Mal. Eine davon brachte das Hubble-Teleskop ins All.'},
    {name:'Ariane', img:'ariane', ...nasa('NHQ202112250022','NASA/Chris Gunn'), hint:'Die Rakete aus Europa.', fact:'Sie startet in Südamerika, nahe beim Äquator. Hier bringt eine Ariane 5 das James-Webb-Teleskop ins All.'},
    {name:'Falcon Heavy', img:'falcon', ...nasa('KSC-20180206-PH_KLS02_0044','NASA/Kim Shiflett'), hint:'Drei Raketen nebeneinander.', fact:'Beim ersten Flug 2018 schickte sie ein Auto ins All. Zwei ihrer drei Teile landeten danach gleichzeitig wieder auf der Erde.'},
    {name:'Artemis', img:'artemis', ...nasa('NHQ202211160208','NASA/Bill Ingalls'), hint:'Zurück zum Mond!', fact:'So heisst das Mondprogramm der NASA, die Rakete dazu heisst SLS. 2022 flog ihre Kapsel zum ersten Mal um den Mond, noch ohne Menschen.'},
  ]},
  hubble: {one:'Bild', items:[
    {name:'Andromedagalaxie', img:'andromeda', ...hubble('NASA, ESA, J. Dalcanton, B. F. Williams, L. C. Johnson (University of Washington), PHAT-Team, R. Gendler','heic1502a'), hint:'Unsere grosse Nachbarin im All.', fact:'Sie ist 2,5 Millionen Lichtjahre weit weg. In einer dunklen Nacht siehst du sie ohne Fernrohr, als blassen Fleck. Das Bild zeigt einen Teil von ihr.'},
    {name:'Orionnebel', img:'orionnebel', ...hubble('NASA, ESA, M. Robberto (STScI/ESA), Hubble Orion Treasury Project Team','heic0601a'), hint:'Hier werden Sterne geboren.', fact:'In dieser riesigen Wolke aus Gas und Staub entstehen gerade neue Sterne. Du findest sie im Sternbild Orion, unter dem Gürtel.'},
    {name:'Adlernebel', img:'adlernebel', ...hubble('NASA, ESA/Hubble, Hubble Heritage Team','heic1501a'), hint:'Türme aus Gas und Staub.', fact:'Das sind die Säulen der Schöpfung. Sie sind mehrere Lichtjahre hoch, und auch in ihnen entstehen Sterne.'},
    {name:'Krebsnebel', img:'krebsnebel', ...hubble('NASA, ESA, Allison Loll, Jeff Hester (Arizona State University), Davide De Martin','heic0515a'), hint:'Die Reste einer gewaltigen Explosion.', fact:'Im Jahr 1054 sah man hier einen Stern explodieren, sogar am Tag. Die Trümmer fliegen noch heute auseinander.'},
    {name:'Ringnebel', img:'ringnebel', ...hubble('NASA, ESA, C. Robert O’Dell (Vanderbilt University)','heic1310a'), hint:'Ein Stern hat seine Hülle abgeworfen.', fact:'So kann ein Stern am Ende seines Lebens aussehen. Auch unserer Sonne geht es einmal so, aber erst in Milliarden Jahren.'},
    {name:'Pferdekopfnebel', img:'pferdekopf', ...hubble('NASA, ESA, Hubble Heritage Team (AURA/STScI)','heic1307a'), hint:'Welches Tier versteckt sich in der Wolke?', fact:'Eine Staubwolke im Sternbild Orion, geformt wie ein Pferdekopf. Hubble hat sie in unsichtbarem Wärmelicht fotografiert.'},
    {name:'Strudelgalaxie', img:'strudel', ...hubble('NASA, ESA, S. Beckwith (STScI), Hubble Heritage Team (STScI/AURA)','heic0506a'), hint:'Ein Wirbel aus Milliarden Sternen.', fact:'In ihren Armen leuchten junge Sterne. Die kleine Galaxie daneben zieht mit ihrer Schwerkraft an ihr.'},
    {name:'Sombrerogalaxie', img:'sombrero', ...hubble('NASA/ESA, Hubble Heritage Team (STScI/AURA)','opo0328a'), hint:'Sie heisst wie ein Hut aus Mexiko.', fact:'Wir sehen sie fast genau von der Seite. Das dunkle Band ist Staub, und in der Mitte sitzt ein riesiges schwarzes Loch.'},
  ]},
  pioneers: {one:'Pionier', items:[
    {name:'Juri Gagarin', img:'gagarin', by:'Arto Jousi, Finnisches Museum für Fotografie, restauriert von Adam Cuerden', from:'https://commons.wikimedia.org/wiki/File:Yuri_Gagarin_(1961)_-_Restoration.jpg', license:PD, hint:'Der erste Mensch im All.', fact:'Am 12. April 1961 umkreiste er in der Kapsel Wostok 1 einmal die Erde. Der Flug dauerte 108 Minuten.'},
    {name:'Walentina Tereschkowa', img:'tereschkowa', by:'RIA Novosti, Alexander Mokletsov', from:'https://commons.wikimedia.org/wiki/File:RIAN_archive_612748_Valentina_Tereshkova.jpg', license:'CC BY-SA 3.0, verkleinert', hint:'Die erste Frau im All.', fact:'1963 flog sie allein 48 Mal um die Erde, fast drei Tage lang. Vorher arbeitete sie in einer Fabrik und sprang in der Freizeit Fallschirm.'},
    {name:'Alexei Leonow', img:'leonow', by:'NASA', from:'https://commons.wikimedia.org/wiki/File:Alexei_Leonov.jpg', license:PD, hint:'Er stieg als Erster aus.', fact:'1965 schwebte er zwölf Minuten im All, nur an einer Leine. Sein Anzug blähte sich so auf, dass er fast nicht mehr zurück in die Kapsel kam.'},
    {name:'Neil Armstrong', img:'armstrong', ...nasa('9018112'), hint:'Der erste Mensch auf dem Mond.', fact:'Im Juli 1969 landete er mit Apollo 11. Er sagte: Das ist ein kleiner Schritt für einen Menschen, aber ein riesiger Sprung für die Menschheit.'},
    {name:'Buzz Aldrin', img:'aldrin', by:'NASA, Neil Armstrong', from:'https://commons.wikimedia.org/wiki/File:Aldrin_Apollo_11.jpg', license:PD, hint:'Der zweite Mensch auf dem Mond.', fact:'Er betrat den Mond kurz nach Neil Armstrong. Armstrong hat das Foto gemacht: Schau genau, er spiegelt sich im Visier.'},
    {name:'Mae Jemison', img:'jemison', ...nasa('S92-40463'), hint:'Ärztin, Ingenieurin und Astronautin.', fact:'1992 flog sie als erste schwarze Frau ins All, mit dem Space Shuttle Endeavour.'},
    {name:'Claude Nicollier', img:'nicollier', ...nasa('S93-40688'), hint:'Der erste Schweizer im All.', fact:'Zwischen 1992 und 1999 flog er viermal mit dem Space Shuttle. Zweimal half er, das Hubble-Teleskop zu reparieren.'},
    {name:'Alexander Gerst', img:'gerst', ...nasa('jsc2013e059969','NASA/Robert Markowitz'), hint:'Er war Chef auf der ISS.', fact:'Der deutsche Astronaut lebte zweimal auf der ISS, zusammen fast ein Jahr. 2018 war er dort als erster Deutscher Kommandant.'},
  ]},
};
