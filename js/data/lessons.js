// Alle Lektionen. Texte in Schweizer Schreibweise (ss); die ß-Variante macht js/core/spelling.js.
// Lektionen 14, 17, 20, 27, 28, 31 und 37 erzählen die Geschichte von Major Tom. Eigener Text, keine Liedzeilen verwenden.
// newKeys = Tasten, die hier neu dazukommen. minAcc = Genauigkeit in %, ab der der Test bestanden ist.
export const LESSONS = [
  {
    id:1, stage:'Heimreihe',
    title:'F und J',
    subtitle:'Deine beiden Zeigefinger',
    newKeys:['f','j'],
    intro:'<b>F</b> und <b>J</b> sind deine wichtigsten Tasten! Spürst du die kleinen Noppen? Das sind <b>f</b> (linker Zeigefinger) und <b>j</b> (rechter Zeigefinger). Lege beide Finger darauf – das ist deine <em>Heimposition</em>! Zwischen den Gruppen ist eine Lücke. Drücke dort mit dem Daumen die <b>Leertaste</b>.',
    practiceText:'fff jjj fff jjj fff jjj fj jf fj jf fjf jfj fjf jfj',
    testText:'fjf jfj fjf jfj fff jjj ffjj jjff fjfj jfjf fj jf fj jf',
    wpmVisible:false, minAcc:70
  },
  {
    id:2, stage:'Heimreihe',
    title:'D und K',
    subtitle:'Deine beiden Mittelfinger',
    newKeys:['d','k'],
    intro:'<b>D</b> tippt dein linker Mittelfinger (neben F). <b>K</b> tippt dein rechter Mittelfinger (neben J). Die Zeigefinger bleiben dabei auf F und J liegen. So hat jeder Finger seine eigene Taste.',
    practiceText:'ddd kkk ddd kkk dk kd dkd kdk dkd kdk fjf dkd kdk fjf',
    testText:'dkd kdk fjf dkd kdk fjf dkdk kdkd fjdk jkdf dk kd fj jf',
    wpmVisible:false, minAcc:75
  },
  {
    id:3, stage:'Heimreihe',
    title:'S und L',
    subtitle:'Deine beiden Ringfinger',
    newKeys:['s','l'],
    intro:'<b>S</b> ist dein linker Ringfinger. <b>L</b> ist dein rechter Ringfinger. Jetzt kennst du 6 Tasten!',
    practiceText:'sss lll sss lll sl ls sls lsl sls lsl fjf dkd sls lsl',
    testText:'sls lsl fjf dkd sls lsl sdk lkf sldk fjdk fds jkl dsl klf',
    wpmVisible:false, minAcc:75
  },
  {
    id:4, stage:'Heimreihe',
    title:'G und H',
    subtitle:'Die Zeigefinger greifen zur Mitte',
    newKeys:['g','h'],
    intro:'<b>G</b> tippt dein linker Zeigefinger (neben F). <b>H</b> tippt dein rechter Zeigefinger (neben J). Zum ersten Mal verlässt ein Finger seinen Platz: Strecke ihn kurz zur Mitte und kehre dann gleich zu <b>F</b> oder <b>J</b> zurück.',
    practiceText:'fgf jhj fgf jhj gh hg fg jh ghf jhg fgh hjk gfh jhg',
    testText:'ghf jhg fgh hjk gfh jhg ghs hjd gfds hjkl ghds fgh jkh',
    wpmVisible:false, minAcc:75
  },
  {
    id:5, stage:'Heimreihe',
    title:'A, Ö und Leertaste',
    subtitle:'Die kleinen Finger und der Daumen',
    newKeys:['a','ö',' '],
    intro:'<b>A</b> tippt dein linker Kleinfinger. <b>Ö</b> tippt dein rechter Kleinfinger – auf der deutschen Tastatur liegt Ö in der Heimreihe! Die <b>Leertaste</b> tippst du mit dem Daumen. Jetzt kannst du echte Wörter schreiben!',
    practiceText:'a ö la lö da das als öl öd ja fad lös las saal glas',
    testText:'das als ja la da öl öd fad las lös saal glas half falls all',
    wpmVisible:false, minAcc:78
  },
  {
    id:6, stage:'Heimreihe',
    title:'Ä',
    subtitle:'Dazu Wörter mit der ganzen Heimreihe',
    newKeys:['ä'],
    intro:'<b>Ä</b> tippt dein rechter Kleinfinger: Es liegt gleich rechts neben dem Ö. Strecke den Finger hin und kehre dann zum Ö zurück. Jetzt kennst du <b>alle Tasten der Heimreihe</b>! Schaue auf den Bildschirm, nicht auf die Tastatur.',
    practiceText:'öäö äöä jäh säg käs fäll das glas lag da half lös öd ja all fad',
    testText:'jäh das lös säg da käs las ja öd lös fäll das falls als fad äöä',
    wpmVisible:false, minAcc:80
  },
  {
    id:7, stage:'Heimreihe',
    title:'Test: Heimreihe',
    subtitle:'Zeige, was du kannst!',
    newKeys:[],
    intro:'Das ist dein erster grosser Test! Tippe so genau wie möglich. Geschwindigkeit kommt später – jetzt zählt Genauigkeit!',
    practiceText:'fj dk sl gh aö öä als das fall jäh saal glas half öl lös säg',
    testText:'das glas lag da jäh half als ja öl lös säg fad falls saal käs das öd la',
    wpmVisible:true, minAcc:80,
    isTest:true
  },
  {
    id:8, stage:'Obere Reihe',
    title:'E und I',
    subtitle:'Die Mittelfinger greifen eine Reihe höher',
    newKeys:['e','i'],
    intro:'<b>E</b> tippt dein linker Mittelfinger (über D). <b>I</b> tippt dein rechter Mittelfinger (über K). Strecke den Finger nach oben und kehre danach zu <b>D</b> oder <b>K</b> zurück.',
    practiceText:'ded kik ede iki die sie sei seid dies fiel lief leise ideal fidel',
    testText:'die sie sei seid dies fiel lief leise ideal fidel öde alle jede diese',
    wpmVisible:true, minAcc:78
  },
  {
    id:9, stage:'Obere Reihe',
    title:'R und U',
    subtitle:'Die Zeigefinger greifen eine Reihe höher',
    newKeys:['r','u'],
    intro:'<b>R</b> tippt dein linker Zeigefinger (über F). <b>U</b> tippt dein rechter Zeigefinger (über J). Jetzt kannst du viele Wörter tippen!',
    practiceText:'frf juj dir aus auf ruf ufer raus reif leer rufe freie klare',
    testText:'der ruf aus auf dir ufer raus reif freie klare jeder leer reise aller dulde',
    wpmVisible:true, minAcc:78
  },
  {
    id:10, stage:'Obere Reihe',
    title:'T und Z',
    subtitle:'Die Zeigefinger greifen nach oben zur Mitte',
    newKeys:['t','z'],
    intro:'<b>T</b> tippt dein linker Zeigefinger (neben R). <b>Z</b> tippt dein rechter Zeigefinger (neben U). Viele wichtige Wörter brauchen T und Z!',
    practiceText:'ftf jzj hat tut gut tat kalt tief zeit ziel kurz zart jetzt erst',
    testText:'hat gut tief zeit ziel kurz zart jetzt erst zur laut hart riet zerstreut',
    wpmVisible:true, minAcc:78
  },
  {
    id:11, stage:'Obere Reihe',
    title:'W und O',
    subtitle:'Die Ringfinger greifen eine Reihe höher',
    newKeys:['w','o'],
    intro:'<b>W</b> tippt dein linker Ringfinger (über S). <b>O</b> tippt dein rechter Ringfinger (über L). Jetzt: <b>wo</b>, <b>wort</b>, <b>dort</b>!',
    practiceText:'sws lol wir tor rot wo los hof rot wort welt ort sofort',
    testText:'wo dort ort wort welt rot los tor rot hof wir oder dort sofort',
    wpmVisible:true, minAcc:78
  },
  {
    id:12, stage:'Obere Reihe',
    title:'Q und P',
    subtitle:'Die kleinen Finger greifen eine Reihe höher',
    newKeys:['q','p'],
    intro:'<b>Q</b> tippt dein linker Kleinfinger (über A). <b>P</b> tippt dein rechter Kleinfinger (über Ö). Q kommt fast nur als QU vor!',
    practiceText:'aqa öpö quer plus platz quark quelle kopf post topf paar preis',
    testText:'quer plus platz quark quelle kopf topf post super preis sport paar',
    wpmVisible:true, minAcc:75
  },
  {
    id:13, stage:'Obere Reihe',
    title:'Test: Obere Reihe',
    subtitle:'Alle Tasten bisher',
    newKeys:[],
    intro:'Zeige alles was du gelernt hast! Heimreihe + obere Reihe kombiniert. Konzentriere dich auf Genauigkeit!',
    practiceText:'die zeit steht still der kopf ist klar das wort ist gut',
    testText:'die welt ist weit der ort ist still das ziel steht fest es geht jetzt los der pilot ruft',
    wpmVisible:true, minAcc:80,
    isTest:true
  },
  {
    id:14, stage:'Geschichten',
    title:'Start ins All',
    subtitle:'Hier beginnt die Geschichte',
    newKeys:[],
    intro:'Hier beginnt eine Geschichte, die dich bis zur letzten Lektion begleitet. Ein Pilot fliegt allein ins All. Wie er heisst, erfährst du bald! Lies das Wort zuerst, tippe es, lies das nächste.',
    practiceText:'der pilot sitzt startklar da die luft ist klar jetzt geht es los',
    testText:'es geht los die rakete steigt auf der pilot sitzt still die erde ist weit weg er fliegt weiter',
    wpmVisible:true, minAcc:75
  },
  {
    id:15, stage:'Untere Reihe',
    title:'V und N',
    subtitle:'Die Zeigefinger greifen eine Reihe tiefer',
    newKeys:['v','n'],
    intro:'<b>V</b> tippt dein linker Zeigefinger (unter F). <b>N</b> tippt dein rechter Zeigefinger (unter J). Wichtige Buchstaben: <b>von</b>, <b>nein</b>, <b>viel</b>!',
    practiceText:'fvf jnj von nein viel kein wein sein den ein nun neu vorne',
    testText:'von nun nein viel kein sein den ein wein neu vorne nie sein keine',
    wpmVisible:true, minAcc:78
  },
  {
    id:16, stage:'Untere Reihe',
    title:'C und M',
    subtitle:'Linker Mittelfinger und rechter Zeigefinger',
    newKeys:['c','m'],
    intro:'<b>C</b> tippt dein linker Mittelfinger (unter D). <b>M</b> tippt dein rechter Zeigefinger (neben N). Nun: <b>mit</b>, <b>mich</b>, <b>nicht</b>!',
    practiceText:'dcd jmj mit mich nicht auch doch nach noch mehr mild merke',
    testText:'mit mich nicht auch doch nach noch mehr arm mir dem kam mild merke',
    wpmVisible:true, minAcc:78
  },
  {
    id:17, stage:'Geschichten',
    title:'Am Mond vorbei',
    subtitle:'Wie heisst der Pilot?',
    newKeys:[],
    intro:'Jetzt kennst du genug Tasten für seinen Namen: Der Pilot ist <b>Major Tom</b>! Er fliegt am Mond vorbei. Dort gibt es wirklich keinen Wind und keine Luft.',
    practiceText:'major tom ist der pilot er funkt nach hause alles ist gut',
    testText:'major tom schaut hinaus der mond hat keinen wind und keine luft man kann dort nicht atmen die erde ist klein',
    wpmVisible:true, minAcc:75
  },
  {
    id:18, stage:'Untere Reihe',
    title:'B',
    subtitle:'Dazu viele Wörter mit Ä',
    newKeys:['b'],
    intro:'<b>B</b> tippt dein linker Zeigefinger (rechts neben V). Streck ihn weit nach rechts! Dazu kommen viele Wörter mit <b>Ä</b>: <b>bald</b>, <b>bär</b>, <b>spät</b>!',
    practiceText:'fvf fbf fbf bald bitte aber bei halb bär ärger spät wäre käme',
    testText:'bald bitte aber bei halb bär ärger spät wäre käme nähe bäume wärme sätze',
    wpmVisible:true, minAcc:78
  },
  {
    id:19, stage:'Untere Reihe',
    title:'Ü, Y und X',
    subtitle:'Die letzten Buchstaben',
    newKeys:['ü','y','x'],
    de:{
      title:'Ü, Y, X und ß',
      newKeys:['ü','y','x','ß'],
      intro:'<b>Ü</b> tippt dein rechter Kleinfinger (über Ö und Ä). <b>Y</b> tippt dein linker Kleinfinger. <b>X</b> tippt dein linker Ringfinger. Fast alle Tasten! Dazu kommt das <b>ß</b>: Es liegt ganz oben rechts neben der 0, für den rechten kleinen Finger.'
    },
    intro:'<b>Ü</b> tippt dein rechter Kleinfinger (über Ö und Ä). <b>Y</b> tippt dein linker Kleinfinger. <b>X</b> tippt dein linker Ringfinger. Fast alle Tasten!',
    practiceText:'über üben kühl früh müde typ text luxus extra gross süss heiss weiss strasse fuss',
    testText:'über üben kühl früh müde extra text gross süss heiss weiss strasse fuss fliessen',
    wpmVisible:true, minAcc:75
  },
  {
    id:20, stage:'Untere Reihe',
    title:'Test: Alle Buchstaben',
    subtitle:'Major Tom steigt aus',
    newKeys:[],
    intro:'Jetzt kennst du alle Buchstaben! Dieser Test prüft alles. Und Major Tom steigt aus seiner Rakete aus. Ob das gut geht?',
    practiceText:'major tom schwebt aus der rakete und sieht die ganze erde',
    testText:'major tom schwebt hinaus ins all da löst sich die leine und er treibt langsam hinüber zum mond',
    wpmVisible:true, minAcc:80,
    isTest:true
  },
  {
    id:21, stage:'Geschichten',
    title:'Die Sonne',
    subtitle:'Weltraum-Fakt',
    newKeys:[],
    intro:'Die Sonne ist viel mehr als nur ein heller Punkt am Himmel! Tippe diesen Weltraum-Fakt und lerne dabei.',
    practiceText:'die sonne ist ein riesiger stern sie leuchtet weil wasserstoff zu helium wird',
    testText:'ohne die sonne gäbe es kein leben auf der erde sie erzeugt licht und wärme schon seit milliarden von jahren',
    wpmVisible:true, minAcc:75
  },
  {
    id:22, stage:'Geschichten',
    title:'Das Universum',
    subtitle:'Weltraum-Fakt',
    newKeys:[],
    intro:'Unser Universum ist unvorstellbar riesig! Tippe diesen Fakt über die Milchstrasse.',
    practiceText:'jupiter ist der grösste planet er hat viele monde und einen riesigen sturm',
    testText:'die milchstrasse hat milliarden sterne unsere sonne ist nur einer davon die erde ist winzig im vergleich zum universum',
    wpmVisible:true, minAcc:75
  },
  {
    id:23, stage:'Grossbuchstaben',
    title:'Shift-Taste',
    subtitle:'Neu: Grossbuchstaben!',
    newKeys:['Shift'],
    intro:'Halte die <b>Shift-Taste</b> gedrückt und tippe gleichzeitig einen Buchstaben, um ihn <b>GROSS</b> zu schreiben.<br><br><b>Wichtige Regel:</b> Benutze immer die <em>gegenüberliegende</em> Shift-Taste! Für <b>F</b> (linke Hand) drückst du <b>rechts Shift</b>. Für <b>J</b> (rechte Hand) drückst du <b>links Shift</b>.<br><br>Wir üben zuerst mit der Heimreihe.',
    practiceText:'Ja Ja Ka Ka La La Jade Kauf Lauf Fa Da Sa Fall Dirk Saal',
    testText:'Ja Ka La Jade Kauf Lauf Fall Dirk Saal Adel Feld Seil',
    wpmVisible:true, minAcc:70
  },
  {
    id:24, stage:'Grossbuchstaben',
    title:'Alle Grossbuchstaben',
    subtitle:'Shift mit allen Tasten',
    newKeys:[],
    intro:'Jetzt üben wir Grossbuchstaben mit <b>allen</b> Tasten. Denke an die Gegenhand-Regel: linke Buchstaben → rechte Shift-Taste, rechte Buchstaben → linke Shift-Taste!',
    practiceText:'Er rufe Karl Sie rufe Julia aus Kassel Ida rede leise',
    testText:'Ulla Rudi Ilse Ella der Juli das Feld der Klee die Idee',
    wpmVisible:true, minAcc:72
  },
  {
    id:25, stage:'Grossbuchstaben',
    title:'Namen',
    subtitle:'Eigennamen mit Grossbuchstaben',
    newKeys:[],
    intro:'Im Deutschen werden <b>Namen</b> immer grossgeschrieben. Übe jetzt mit Vornamen und Städtenamen!',
    practiceText:'Ida Felix Julia Karl Lena Mark Nina Otto Paul Rosa',
    testText:'Berlin Wien Hamburg Dresden Bern Basel Graz Zürich München',
    wpmVisible:true, minAcc:75
  },
  {
    id:26, stage:'Grossbuchstaben',
    title:'Nomen',
    subtitle:'Hauptwörter werden grossgeschrieben',
    newKeys:[],
    intro:'Auf Deutsch schreibt man alle <b>Nomen</b> (Hauptwörter) gross! Der Mond, die Welt, das All – achte auf den Grossbuchstaben am Anfang.',
    practiceText:'der Mond die Welt das All der Stern die Erde das Licht',
    testText:'ein Stern der Mond das All die Welt der Weltraum die Erde die Nacht',
    wpmVisible:true, minAcc:78
  },
  {
    id:27, stage:'Grossbuchstaben',
    title:'Test: Grossbuchstaben',
    subtitle:'Major Tom treibt durchs All',
    newKeys:[],
    intro:'Jetzt wird alles kombiniert: Satzanfänge, Namen und Nomen. Major Tom treibt allein durchs All, und auf der Erde machen sich alle Sorgen.',
    practiceText:'Major Tom treibt durch das All Die Erde ruft ihn',
    testText:'Der Funk ist still Auf der Erde warten alle Major Tom sieht die Sterne und denkt an seine Tochter',
    wpmVisible:true, minAcc:78,
    isTest:true
  },
  {
    id:28, stage:'Geschichten',
    title:'Die Entdeckung',
    subtitle:'Major Tom entdeckt etwas',
    newKeys:[],
    intro:'Major Tom entdeckt etwas! Tippe die Geschichte mit korrekter Gross- und Kleinschreibung.',
    practiceText:'Ein Licht blinkt beim Mond Es ist eine alte Station Major Tom hält sich fest',
    testText:'Major Tom klettert hinein Er findet Luft und ein altes Funkgerät Er drückt den Knopf und ruft die Erde',
    wpmVisible:true, minAcc:75
  },
  {
    id:29, stage:'Zahlen und Diktate',
    title:'Nummernblock',
    subtitle:'Neu: die Zahlen 0 bis 9',
    newKeys:['1','2','3','4','5','6','7','8','9','0'],
    useNumpad:true,
    intro:'Zahlen tippst du am besten mit dem <b>Nummernblock</b> (rechts auf der Tastatur)! Lege deinen <b>Mittelfinger auf die 5</b> – das ist deine <em>Heimposition</em>. Spürst du die kleine Noppe? Wie bei F und J! <br><br><b>Finger-Zuordnung:</b><br>Zeigefinger: <b>4, 1, 7</b> &nbsp; Mittelfinger: <b>5, 2, 8, 0</b> &nbsp; Ringfinger: <b>6, 3, 9</b>',
    practiceText:'456 456 123 123 789 789 0 45 56 12 23 78 89 456 123',
    testText:'456 789 123 0 45 56 78 12 90 2024 365 100 42 159 753',
    wpmVisible:true, minAcc:75
  },
  {
    id:30, stage:'Zahlen und Diktate',
    title:'Dezimalzahlen',
    subtitle:'Neu: Punkt auf dem Nummernblock',
    newKeys:[],
    useNumpad:true,
    intro:'Der <b>Punkt</b> auf dem Nummernblock liegt rechts neben der <b>0</b>. Du tippst ihn mit dem <b>Ringfinger</b> (wie die 6). Damit kannst du Dezimalzahlen tippen!',
    de:{
      subtitle:'Neu: Komma auf dem Nummernblock',
      intro:'Das <b>Komma</b> auf dem Nummernblock liegt rechts neben der <b>0</b>. Du tippst es mit dem <b>Ringfinger</b> (wie die 6). Damit kannst du Dezimalzahlen tippen!',
      practiceText:'1,5 2,3 4,6 7,8 9,0 10,3 5,5 3,14 12,7 0,5 6,28',
      testText:'3,14 2,72 10,5 0,99 42,0 7,77 100,3 55,5 9,81 365,25'
    },
    practiceText:'1.5 2.3 4.6 7.8 9.0 10.3 5.5 3.14 12.7 0.5 6.28',
    testText:'3.14 2.72 10.5 0.99 42.0 7.77 100.3 55.5 9.81 365.25',
    wpmVisible:true, minAcc:75
  },
  {
    id:31, stage:'Zahlen und Diktate',
    title:'Satzzeichen',
    subtitle:'Neu: . , ! ?',
    newKeys:['.', ',', '!', '?'],
    intro:'Den <b>Punkt</b> tippt dein rechter Ringfinger, das <b>Komma</b> dein rechter Mittelfinger. <b>?</b> ist Shift und die Taste rechts neben der 0. <b>!</b> ist Shift und die Taste rechts neben dem Ü. Damit kann die Erde endlich mit <b>Major Tom</b> sprechen.',
    de:{
      intro:'Den <b>Punkt</b> tippt dein rechter Ringfinger, das <b>Komma</b> dein rechter Mittelfinger. <b>!</b> ist Shift und 1. <b>?</b> ist Shift und ß. Damit kann die Erde endlich mit <b>Major Tom</b> sprechen.',
    },
    practiceText:'Hallo Erde! Hört ihr mich? Hier ist Major Tom. Ja, mir geht es gut!',
    testText:'Hier ist die Erde! Major Tom, bist du das? Ja, ich bin es! Wir holen dich, halte durch. Danke, ich warte auf euch!',
    wpmVisible:true, minAcc:78
  },
  {
    id:32, stage:'Zahlen und Diktate',
    title:'Diktat: Die Raumstation',
    subtitle:'Die ISS in Zahlen',
    newKeys:[],
    intro:'Tippe diesen Text über die <b>Internationale Raumstation</b> ab. Achte auf Zahlen, Grossbuchstaben und Satzzeichen!',
    practiceText:'Die ISS fliegt in 408 km Höhe um die Erde. Sie ist 109 m breit und 73 m lang.',
    testText:'Die ISS umkreist die Erde alle 90 Minuten mit 27600 km pro Stunde. Seit dem Jahr 2000 leben Astronauten an Bord. Die Station wiegt 420 Tonnen und hat 16 Solarmodule.',
    wpmVisible:true, minAcc:80
  },
  {
    id:33, stage:'Zahlen und Diktate',
    title:'Diktat: Das Sonnensystem',
    subtitle:'Planeten und Distanzen',
    newKeys:[],
    intro:'Unser <b>Sonnensystem</b> ist riesig! Tippe den Text mit allen Zahlen und Fakten ab.',
    practiceText:'Die Sonne ist 150 Millionen km von der Erde entfernt. Der Jupiter hat 95 Monde.',
    testText:'Unser Sonnensystem hat 8 Planeten. Merkur ist nur 58 Millionen km von der Sonne entfernt, Neptun 4500 Millionen! Der Saturn hat 146 Monde und einen Ring aus Eis.',
    wpmVisible:true, minAcc:80
  },
  {
    id:34, stage:'Zahlen und Diktate',
    title:'Diktat: Der Mond',
    subtitle:'Apollo 11 und der Mond',
    newKeys:[],
    intro:'Am 20. Juli 1969 landeten die ersten Menschen auf dem <b>Mond</b>. Tippe die Geschichte!',
    practiceText:'Am 20. Juli 1969 landete Apollo 11 auf dem Mond. Neil Armstrong war der erste Mensch dort.',
    testText:'Apollo 11 startete am 16. Juli 1969 mit 3 Astronauten. Nach 4 Tagen landeten Armstrong und Aldrin auf dem Mond. Sie blieben 21 Stunden und sammelten 22 kg Gestein!',
    wpmVisible:true, minAcc:80
  },
  {
    id:35, stage:'Zahlen und Diktate',
    title:'Diktat: Raketen',
    subtitle:'Technik und Geschwindigkeit',
    newKeys:[],
    intro:'Raketen sind wahre Wunder der Technik! Tippe diesen Text über <b>Raketen</b> und ihre Leistung.',
    practiceText:'Eine Falcon 9 Rakete ist 70 m hoch. Die Triebwerke erzeugen 7600 kN Schub.',
    testText:'Die Saturn 5 war mit 111 m die grösste Rakete der Welt. Sie verbrauchte 770000 Liter Treibstoff! Die Falcon 9 von SpaceX kann 22800 kg ins All bringen und landet wieder auf der Erde.',
    wpmVisible:true, minAcc:80
  },
  {
    id:36, stage:'Zahlen und Diktate',
    title:'Diktat: Der Mars',
    subtitle:'Der rote Planet',
    newKeys:[],
    intro:'Der <b>Mars</b> ist das nächste grosse Ziel der Raumfahrt. Tippe alles korrekt ab!',
    practiceText:'Der Mars ist 225 Millionen km von der Erde entfernt. Ein Tag auf dem Mars dauert 24 Stunden und 37 Minuten.',
    testText:'Der Mars hat 2 Monde, Phobos und Deimos. Der Olympus Mons ist mit 21 km der höchste Berg im Sonnensystem! Eine Reise zum Mars dauert etwa 7 Monate. Bist du bereit?',
    wpmVisible:true, minAcc:82
  },
  {
    id:37, stage:'Zahlen und Diktate',
    title:'Schlusstest',
    subtitle:'Major Tom fliegt nach Hause',
    newKeys:[],
    intro:'Du bist jetzt ein Profi! Bring Major Tom nach Hause und tippe das Ende der Geschichte so genau und schnell wie möglich!',
    practiceText:'Achtung! Major Tom startet in 3, 2, 1! Er fliegt nach Hause.',
    testText:'Start! Nach 12 Tagen im All fliegt Major Tom nach Hause. Die Kapsel rast mit 28000 km pro Stunde auf die Erde zu. Um 7.45 Uhr landet sie im Meer! Seine Tochter winkt. Willkommen zurück, Major Tom!',
    wpmVisible:true, minAcc:85,
    isTest:true
  }
];
