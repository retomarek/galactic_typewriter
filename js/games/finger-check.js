// Vor Spielen unter Zeitdruck: Erst wenn F und J gedrückt sind, liegen die Finger richtig und es geht los
export class FingerCheck {
  constructor(note, onDone){
    Object.assign(this, {note, onDone, pressed:new Set()});
    this.el = Object.assign(document.createElement('div'),{id:'finger-start', className:'typer-result finger-check'});
    this.el.setAttribute('role','status');
    document.getElementById('play-ui').append(this.el);
    this.show();
  }
  show(){
    const left = ['f','j'].filter(k => !this.pressed.has(k)).map(k => k.toUpperCase());
    this.el.innerHTML = `<h2>${!left.length ? "Los geht's!" : left.length===1 ? `Gut! Drücke jetzt noch ${left[0]}` : 'Drücke F und J auf deiner Tastatur'}</h2>
      <div>${['f','j'].map(k => `<kbd class="${this.pressed.has(k)?'ok':''}">${k.toUpperCase()}</kbd>`).join('')}</div>
      <p>Lass die Maus los und lege die Zeigefinger auf F und J. Dort spürst du kleine Noppen. ${this.note}</p>`;
  }
  press(key){
    key = key.toLowerCase();
    if(this.pressed.size===2 || key!=='f' && key!=='j') return;
    this.pressed.add(key);
    this.show();
    if(this.pressed.size===2) this.timer = setTimeout(() => { this.el.remove(); this.onDone(); }, 500);
  }
  stop(){ clearTimeout(this.timer); this.el.remove(); }
}
