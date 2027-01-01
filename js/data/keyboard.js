// Welcher Finger tippt welche Taste (l/r = Hand, p/r/m/i = klein, ring, mittel, zeige)
export const FINGER_MAP = {
  'q':'lp','a':'lp','y':'lp','1':'lp',
  'w':'lr','s':'lr','x':'lr','2':'lr',
  'e':'lm','d':'lm','c':'lm','3':'lm',
  'f':'li','r':'li','v':'li','t':'li','g':'li','b':'li','4':'li','5':'li',
  'j':'ri','u':'ri','m':'ri','h':'ri','z':'ri','n':'ri','6':'ri','7':'ri',
  'k':'rm','i':'rm',',':'rm','8':'rm',
  'l':'rr','o':'rr','.':'rr','9':'rr',
  'ö':'rp','p':'rp','ä':'rp','ü':'rp','-':'rp','0':'rp','ß':'rp'
};

export const FINGER_LABELS = {
  'lp':'Linker Kleinfinger','lr':'Linker Ringfinger',
  'lm':'Linker Mittelfinger','li':'Linker Zeigefinger',
  'ri':'Rechter Zeigefinger','rm':'Rechter Mittelfinger',
  'rr':'Rechter Ringfinger','rp':'Rechter Kleinfinger'
};

export const FINGER_COLORS_CSS = {
  'lp':'#f2786a','lr':'#f7a84a','lm':'#f4d35e','li':'#7fcf97',
  'ri':'#6cc5d6','rm':'#93aaf2','rr':'#cf9fe6','rp':'#f29bbb'
};

export const KEYBOARD_ROWS = [
  ['q','w','e','r','t','z','u','i','o','p','ü'],
  ['a','s','d','f','g','h','j','k','l','ö','ä'],
  ['y','x','c','v','b','n','m',',','.','-']
];

export const NUMPAD_ROWS = [
  ['7','8','9'],
  ['4','5','6'],
  ['1','2','3'],
  ['0','.']
];

export const NUMPAD_FINGER_MAP = {
  '7':'ri','8':'rm','9':'rr',
  '4':'ri','5':'rm','6':'rr',
  '1':'ri','2':'rm','3':'rr',
  '0':'rm','.':'rr',',':'rr'
};

// Zahlenreihe: erst gezeigt, wenn eine Lektion sie braucht
export const NUMBER_ROW = ['1','2','3','4','5','6','7','8','9','0'];

// Auf der Schweizer Tastatur liegen ? und ! auf eigenen Tasten (rechts von 0 und von Ü), auf der deutschen auf ß und 1
export const SIGN_FINGERS = {'?':'rp','!':'rp'};
const GERMAN_SIGNS = {'!':'1','?':'ß'};

// Welche Taste ein Zeichen braucht und ob Shift dazugehört
export function strokeOf(ch, variant){
  if(ch==='!' || ch==='?') return {key:variant==='de' ? GERMAN_SIGNS[ch] : ch, shift:true};
  return {key:ch.toLowerCase(), shift:ch!==ch.toLowerCase()};
}
