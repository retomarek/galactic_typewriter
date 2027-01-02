// Mission DART im Browser: mit den Pfeiltasten zielen. Ablauf und Leinwand kommen von den Tippspielen, Regeln aus sim.js.
import { $, show } from '../../ui/dom.js';
import { closeBriefing } from '../mission-ui.js';
import { TypedGame } from '../typed/game.js';

const KEYS = {ArrowUp:'up', w:'up', ArrowDown:'down', s:'down', ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right'};
const LABELS = [['left','←','links'],['up','↑','hoch'],['down','↓','runter'],['right','→','rechts']];

export class DartGame extends TypedGame {
  constructor(mission, briefing){
    super(mission,briefing);
    this.keyup = e => { const k = KEYS[e.key.length===1 ? e.key.toLowerCase() : e.key]; if(k) this.hold(k,false); };
    this.blur = () => { for(const k of Object.keys(this.sim.keys)) this.hold(k,false); };
    addEventListener('keyup',this.keyup); addEventListener('blur',this.blur);
  }
  stop(){ super.stop(); removeEventListener('keyup',this.keyup); removeEventListener('blur',this.blur); }
  ready(){}   // hier wird gesteuert, nicht getippt: F und J braucht es nicht
  hold(k, on){ this.sim.keys[k] = on; document.querySelector(`.fly-btn[data-k=${k}]`)?.classList.toggle('down',on); }
  onKey(e){
    if(e.key==='Escape') return show('mission');
    if(this.briefing){ if(e.key==='Enter'){ e.preventDefault(); if(!e.repeat) closeBriefing(); } return; }
    const k = KEYS[e.key.length===1 ? e.key.toLowerCase() : e.key];
    if(e.key===' ') e.preventDefault();   // drückt sonst den Knopf «Abbrechen», wenn er markiert ist
    if(!k || this.sim.over) return;
    e.preventDefault();
    this.hold(k,true);
  }
  buildUI(){
    super.buildUI();
    $('#fly-exit').insertAdjacentHTML('afterend',`<div id="fly-controls">${LABELS.map(([k,l,n]) => `<button class="fly-btn" data-k="${k}" aria-label="${n}">${l}</button>`).join('')}</div>`);
    for(const b of document.querySelectorAll('.fly-btn')){
      b.onpointerdown = e => { e.preventDefault(); if(!this.briefing && !this.sim.over) this.hold(b.dataset.k,true); };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => this.hold(b.dataset.k,false);
    }
  }
  updateUI(){
    super.updateUI();
    const hint = this.sim.over ? null : this.sim.hint;
    for(const b of document.querySelectorAll('.fly-btn')) b.classList.toggle('hint',b.dataset.k===hint);
  }
}
