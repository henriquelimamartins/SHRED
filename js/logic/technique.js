// Technique (BHGS) progress: phase items, phase %, automatic advance, steppers and Jump to phase.
// applyStateChange() is the shared "after a change" step (daily reset, streak, advance, save, render).
// Slice 4.10y (D180): both directions wait for Confirm in Phase settings; the actions are unchanged.
// Slice 4.3 (D115, D122): jumping back to an earlier phase first saves an on-device backup ("before-phase-jump");
// no backup, no jump. Nothing is changed over data saved by a newer app version.
// Moved unchanged from index.html in Phase 2, slice 2.4 (DECISIONS D95, D97); only import/export lines added.
import { PHASES, CHOP, TESTCATS, PREREQ } from "../data/bhgs.js?v=3";
import { saveState, state, backupBeforeReplace, newerSchema, NEWER_SCHEMA_MSG } from "../store.js?v=6";
import { ui, showToast } from "../ui.js?v=3";
import { todayISO, ensureDailyReset, updateStreakStatus } from "./dates.js?v=8";
import { isFullyDoneToday } from "./daily.js?v=56";
import { render } from "../render.js?v=57";

export function k(){return Array.prototype.slice.call(arguments).join(".");}

export function itemKeysForPhase(idx){
  var p=PHASES[idx];
  if(p.kind==="setup"){
    var ks=[]; PREREQ.forEach(function(pr,i){ ks.push(k("p0","pre",i)); });
    return {keys:ks,chopTarget:null,testReq:null};
  }
  var ks3=[];
  (p.concept||[]).forEach(function(_,i){ks3.push(k(p.id,"c",i));});
  p.exercises.forEach(function(_,i){ks3.push(k(p.id,"e",i));});
  p.songs.forEach(function(_,i){ks3.push(k(p.id,"s",i));});
  return {keys:ks3,chopTarget:p.target,testReq:p.testReq};
}
export function phasePercent(idx){
  if(idx<state.phaseIndex) return 100;
  if(idx>state.phaseIndex) return 0;
  var info=itemKeysForPhase(idx);
  var total=info.keys.length+(info.chopTarget?CHOP.length:0)+(info.testReq?TESTCATS.length:0);
  var done=info.keys.filter(function(kk){return !!state.checks[kk];}).length;
  if(info.chopTarget) done+=CHOP.filter(function(c){return state.chop[c.key]>=info.chopTarget;}).length;
  if(info.testReq) done+=TESTCATS.filter(function(c){return state.testLevel[c.key]>=info.testReq;}).length;
  return total?Math.round(done/total*100):0;
}

export function resetPhaseChecks(fromIdx,toIdx){
  for(var i=fromIdx;i<=toIdx;i++){
    var info=itemKeysForPhase(i);
    info.keys.forEach(function(kk){ delete state.checks[kk]; });
  }
}
export function markPhaseComplete(idx){
  var info=itemKeysForPhase(idx);
  info.keys.forEach(function(kk){ state.checks[kk]=true; });
  if(info.chopTarget) CHOP.forEach(function(c){ if((state.chop[c.key]||0)<info.chopTarget) state.chop[c.key]=info.chopTarget; });
  if(info.testReq) TESTCATS.forEach(function(c){ if((state.testLevel[c.key]||0)<info.testReq) state.testLevel[c.key]=info.testReq; });
}

export function applyStateChange(skipAuto){
  ensureDailyReset();
  updateStreakStatus();
  if(!skipAuto){
    var idx=state.phaseIndex;
    if(idx<PHASES.length-1 && phasePercent(idx)===100){ state.phaseIndex=idx+1; showToast("Phase unlocked: "+PHASES[idx+1].label+"!", "milestone"); }
  }
  if(isFullyDoneToday() && state.congratsDate!==todayISO()){
    state.congratsDate=todayISO();
    showToast("Nice work: today's full session is complete!", "milestone");
  }
  saveState(); render();
}
export function toggleCheck(key){ state.checks[key] = state.checks[key] ? false : todayISO(); applyStateChange(); }
export function setChop(sk,d){ state.chop[sk]=Math.max(0,Math.min(10,(state.chop[sk]||0)+d)); applyStateChange(); }
export function setTest(sk,d){ state.testLevel[sk]=Math.max(0,Math.min(5,(state.testLevel[sk]||0)+d)); applyStateChange(); }
export function setBonusLevel(key,d,max){ state.bonusLevel[key]=Math.max(0,Math.min(max,(state.bonusLevel[key]||0)+d)); applyStateChange(); }

// Slice 4.10y (D180 point 2): picking a phase in Phase settings only marks the pick (page state, never saved); the
// consequence and Cancel / Confirm show under it, back **and** forward. Confirm runs the same actions as before.
export function handlePhaseSelect(newIdx){
  if(newIdx===state.phaseIndex || !PHASES[newIdx]) return;
  ui.phaseJumpPending = ui.phaseJumpPending===newIdx ? null : newIdx;
  ui.phaseJumpFrom = state.phaseIndex; // a pick belongs to the phase it was made from (D180 point 4)
  render();
}
export function confirmPhaseJump(){
  var newIdx=ui.phaseJumpPending, oldIdx=state.phaseIndex;
  if(newIdx===null || newIdx===undefined || newIdx===oldIdx || !PHASES[newIdx] || ui.phaseJumpFrom!==oldIdx){ ui.phaseJumpPending=null; render(); return; }
  if(newIdx<oldIdx){ confirmPhaseJumpBack(); return; }
  // Jumping forward: unchanged since slice 4.3 (earlier phases marked complete, no backup: nothing is cleared).
  for(var i=oldIdx;i<newIdx;i++) markPhaseComplete(i);
  state.phaseIndex=newIdx;
  ui.phaseJumpPending=null;
  applyStateChange(true);
  showToast("Now on "+PHASES[newIdx].label+": earlier phases marked complete");
}
export function confirmPhaseJumpBack(){
  var newIdx=ui.phaseJumpPending, oldIdx=state.phaseIndex;
  // Slice 4.3 (D115): nothing changes over data saved by a newer app version (as Reset, D105, D106).
  if(newerSchema){ ui.phaseJumpPending=null; render(); showToast(NEWER_SCHEMA_MSG); return; }
  // Slice 4.3 (D115): no jump back without a backup of the current state (as Reset, D102).
  if(!backupBeforeReplace("before-phase-jump")){
    ui.phaseJumpPending=null;
    render();
    showToast("Could not back up your progress. The phase was not changed.");
    return;
  }
  resetPhaseChecks(newIdx+1,oldIdx);
  state.phaseIndex=newIdx;
  ui.phaseJumpPending=null;
  applyStateChange(true);
  showToast("Now on "+PHASES[newIdx].label+": later phases reset");
}
export function cancelPhaseJumpBack(){ ui.phaseJumpPending=null; render(); }
