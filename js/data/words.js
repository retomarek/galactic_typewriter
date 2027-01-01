// Wörter für Space Typer und das Tastentraining
export const WORD_POOL = [
  // f,j only (2-5 letters)
  'ff','jj','fj','jf','fjf','jfj','ffjj','jjff','fjfjf',
  // f,j,d,k (2-5 letters)
  'dk','kd','fd','jk','kf','dj','fdk','jkf','djk','fkd','dkfj','fjdk','jkdf','dkfjk',
  // f,j,d,k,s,l (2-5 letters)
  'sl','ls','sd','lk','fs','jl','fds','jkl','dsl','klf','sdl','lkf','sldk','fslk','jsdlk',
  // + g,h (2-5 letters)
  'gh','hg','fg','jh','gf','hj','ghf','jhg','fgh','ghds','hjkl','fghds',
  // + a, ö, space → real words
  'da','als','das','all','fall','fass','falls','lag','flag','saal','glad','alf','glas','half','sag','öl','öd','lös','höf','söff',
  // + e,i
  'die','sie','fei','lied','feld','eile','dies','ideal','egal','held','geld','igel','siegel','öde','leise','diese','fidel',
  // + r,u
  'ruf','ufer','raus','dual','für','ruder','rufe','reis','reise','rudi',
  // + t,z
  'tief','zeit','luft','zufall','ziel','stiel','star','start','sturz','sitz','list','ist','saft','still',
  // + w,o
  'wo','dort','ort','wort','welt','rot','wolf','wohl','toll','gold','golf','stoff','stolz','frost',
  // + q,p
  'plus','platz','quark','pool','quer','quiz','quelle','quirl','quadrat',
  // + v,n
  'vater','vogel','vier','volk','kurve','von','nun','nein','viel','vorn','kind','find','wind','sand','land','hand','nest','netz','ring',
  // + c,m
  'mit','milch','mond','meer','mist','film','helm','keim','fisch','mich','dich','sich','nicht','licht','macht','nacht',
  // + b,ä
  'bald','bitte','ball','blau','baum','aber','ärger','blitz','dämm',
  // + ü,y,x
  'über','körper','übung','üben','glück','hübsch','fünf','zwölf','würfel','gross','süss','heiss','weiss','strasse','fuss',
  'typ','yoga','baby','hymne','pony','handy','system','party','text','extra','taxi','hexe','boxer','mixer','luxus','bequem',
  // Kurze Wörter mit Ä, Ö und Ü, sonst kommen in den Übungen immer dieselben
  'hä','äh','dös','säg','jäh','käs','fäll','kläff','höhö','hähä',
  'käse','säge','höhe','höhle','hör','kür','tür','jäger','käfer','käfig','zäh','spät','tüte','hütte','rätsel','löwe','möwe','flöte','kröte',
  'tüv','süd','dünn','kühn','gähn','zähne','vögel','löffel','mäh','müll','lärm','möhre','küche','küken','mütze','bär','büro','gemüse',
  // Mehr mit Q, X und Y
  'quak','qualle','qualm','quatsch','axt','box','fix','nixe','lexikon','xylofon','teddy',
  // longer / mixed
  'rakete','weltraum','stern','sterne','erde','himmel','orbit','kraft','flug','pilot','astronaut','mission','licht','dunkel','schnell','langsam','treibstoff',
  // numbers (for lessons with digits)
  '42','99','100','123','456','789','2024','365','007','50','13','27','314','88','64','512','1000','77','33','101',
  // decimal numbers
  '3.14','2.72','10.5','0.99','7.77','55.5','9.81','1.5','4.2','0.5',
  // Capitalized words (available after Shift lesson 23+)
  // Names
  'Ida','Felix','Julia','Karl','Lena','Mark','Nina','Otto','Paul','Rosa','Rudi','Ulla','Ilse','Ella',
  // Cities
  'Berlin','Wien','Hamburg','Bern','Basel','Graz','Dresden',
  // German nouns (always capitalized)
  'Mond','Stern','Erde','Welt','Licht','Nacht','Kraft','Feld','Wald','Haus','Tier','Luft','Wind','Meer',
  'Rakete','Pilot','Orbit','Himmel','Sonne','Planet','Komet','Nebel','Sturm','Wolke',
  'Astronaut','Mission','Weltraum','Treibstoff',
  // Sentence starters / articles
  'Der','Die','Das','Ein','Wir','Sie','Ich',
  // Punctuation words (lesson 31+)
  'Ja.','Nein.','Gut,','Hallo.','Danke.','Hier.','Dort.',
  'Schnell!','Start!','Hilfe!','Stopp!','Los!','Achtung!','Bravo!','Toll!','Super!','Wow!',
  'Wer?','Was?','Wie?','Wo?','Wann?','Hier?','Dort?','Bereit?','Klar?','Fertig?',
];
