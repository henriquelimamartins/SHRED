// User actions: the central click/change handlers, the calendar swipe listener and Reset Everything.
// The manual cloud Save/Load handlers and confirmReset() are moved unchanged (no persistence change).
// Slice 3.1 (D101): "Load from cloud" passes cloud data through migrate() (schemaVersion).
// Slice 3.3 (D103): no cloud write (manual Save, Reset) before the cloud was read this session.
// Slice 3.2 (D102): backup before "Load from cloud" and Reset Everything replace the state; no backup, no reset.
// Slice 3.4 (D105): manual Save and Reset use the checked write queue (requestCloudWrite); manual Load
// uses loadFromCloud(); nothing is saved or reset over data from a newer app version.
// Slice 3.5 (D106): Reset Everything erases progress only (D83) and keeps streak, calendar, today's
// DAILY session, SETUP, sync fields and unknown fields; signed in, it waits for the first cloud read.
// Slice 3.8 (D110): Download backup / Restore backup (Home, card "Cloud Sync"). A restore replaces the
// state like Reset: newer-version stop, cloud read first when signed in, backup first, then a checked write.
// Slice 4.2a (D119): the sidebar Search and Login/Logout behave like the top-bar ones; the phone More sheet opens and closes.
// Slice 4.3 (D122): TECHNIQUE page phone tabs ("techtab", replaced by the step bar "techstep" in 4.10s, D174) and the Phase settings panel ("phasesettings").
// Slice 4.5b (D126): Login / Logout on the Account & data page (`.account-auth`, same code as the top-bar button);
// sidebar sub-items ("subnav") opened their page at that part (removed in slice 4.10d, D152 point 4); an account
// photo that fails to load is replaced by the initial; the account row's sync state is re-read every few seconds and on online/offline.
// Slice 4.5b2 (D128): the phone MORE button opens the MORE page; its Restore and Reset rows open the Account & data
// page with that panel open (same confirmations as there). The phone top bar (Search, Login) is gone.
// Slice 2.5: the SETUP video button ("openvideo") and the search box are handled here only (no inline onclick).
// Moved unchanged from index.html in Phase 2, slice 2.4 (DECISIONS D95, D97); only import/export lines added.
import { defaultState, defaultDojoState, saveState, state, replaceState, backupBeforeReplace, migrate, newerSchema, NEWER_SCHEMA_MSG } from "./store.js?v=6";
import { hasFirebase, auth, db, googleProvider, currentUser, cloudReady, cloudReadFailed, CLOUD_READ_FAILED_MSG, requestCloudWrite, loadFromCloud, signInWithPopup, signOut } from "./firebase.js?v=6";
import { ui, showToast } from "./ui.js?v=3";
import { toggleCheck, setChop, setTest, setBonusLevel, handlePhaseSelect, confirmPhaseJump, cancelPhaseJumpBack } from "./logic/technique.js?v=65";
import { toggleBlockPracticed, setActiveDay, resetActiveDay } from "./logic/daily.js?v=65";
import { changeCalMonth, calCanGo } from "./views/calendar.js?v=65";
import { currentMinigame, startArchitectGame, handleDojoAnswer, renderCodexList, renderCodexReader, focusSubTitle } from "./views/dojo.js?v=56";
import { updateNav, render, updateAccountRow } from "./render.js?v=66";
import { readExplorerAddress, explorerPageChange, chooseInExplorer } from "./views/explorer.js?v=2";
import { initDailySwipe } from "./views/daily-swipe.js?v=43";
import { buildBackupFile, backupFileName, listDeviceBackups, parseBackupFile, isNewerCopy, restoredState, formatLocalTime, reasonLabel, MAX_BACKUP_FILE_BYTES, INVALID_BACKUP_MSG, NEWER_BACKUP_MSG } from "./logic/backup.js?v=3";

// Slice 4.8e (D149): Restore and Reset open in place on the same page, so opening one closes the other.
export function handleReset(){ ui.restoreOpen=false; ui.restorePick=null; ui.resetConfirm=true; render(); }
export function cancelReset(){ ui.resetConfirm=false; render(); }
// Slice 3.5 (D106): the state after Reset Everything. Only progress is erased: Technique, every mark in
// `checks` (Technique, BHGS theory videos, Creative), Improv and legacy DOJO data. Everything else is
// kept as it is, including fields this app does not know (D82) and the DOJO sound setting.
var RESET_FIELDS = ["phaseIndex","chop","testLevel","bonusLevel","checks","improvIndex","improvChecks"];
export function progressResetState(current){
  var fresh = defaultState();
  var next = JSON.parse(JSON.stringify(current));
  RESET_FIELDS.forEach(function(f){ next[f] = fresh[f]; });
  var dojo = defaultDojoState();
  if(current.dojo && typeof current.dojo.audioMuted === "boolean") dojo.audioMuted = current.dojo.audioMuted;
  next.dojo = dojo;
  return next;
}

export function confirmReset(){
  // Slice 3.4 (D105): nothing is reset over data saved by a newer app version.
  if(newerSchema){ ui.resetConfirm=false; render(); showToast(NEWER_SCHEMA_MSG); return; }
  // Slice 3.5 (D106): signed in, no reset before this session has read the cloud (it would be undone
  // by the sign-in sync or never reach the account). Same message as manual "Save to cloud".
  if(hasFirebase && currentUser && !cloudReady){
    ui.resetConfirm=false;
    render();
    showToast(cloudReadFailed ? CLOUD_READ_FAILED_MSG : "Cloud progress is still loading. Try again in a moment.");
    return;
  }
  var next = progressResetState(state);
  // Slice 3.2 (D102): no reset without a backup of the current state.
  if(!backupBeforeReplace("before-reset", next)){
    ui.resetConfirm=false;
    render();
    showToast("Could not back up your progress. Nothing was reset.");
    return;
  }
  replaceState(next);
  // Saved on the device; signed in, sent through the checked write queue (D105). The localStorage
  // key is no longer removed (D106), so the next start-up needs no migration.
  saveState();
  ui.resetConfirm=false;
  render();
  showToast("Progress has been reset. Streak, calendar and Guitar Setup were kept.");
}

// --- Download / Restore backup (slice 3.8, D110) ---
// Download: a JSON file with the current state and the on-device snapshots. Changes nothing.
export function downloadBackup(){
  try{
    var text = JSON.stringify(buildBackupFile(state), null, 2);
    var url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    var link = document.createElement("a");
    link.href = url;
    link.download = backupFileName();
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 10000);
    showToast("Backup downloaded.");
  }catch(e){
    showToast("Could not create the backup file.");
  }
}

// Restore: list of on-device snapshots (ui.restoreOpen), then a confirmation (ui.restorePick).
export function openRestore(){ ui.resetConfirm=false; ui.restorePick=null; ui.restoreOpen=true; render(); }
export function cancelRestore(){ ui.restoreOpen=false; ui.restorePick=null; render(); }

function pickCopy(copyState, at, label){
  if(isNewerCopy(copyState)){ showToast(NEWER_BACKUP_MSG); return; }
  ui.resetConfirm = false; // slice 4.8e: never two confirmations at once (a file can be read after Reset… was pressed)
  ui.restorePick = { state: JSON.parse(JSON.stringify(copyState)), at: at, label: label };
  render();
}

export function pickDeviceBackup(index){
  var b = listDeviceBackups().filter(function(x){ return x.index === index; })[0];
  if(!b){ showToast("This backup is no longer on this device."); ui.restorePick=null; render(); return; }
  pickCopy(b.state, b.at, reasonLabel(b.reason));
}

// "Restore from file…": a file input created on demand (no inline handler, CSP D98).
export function pickBackupFile(){
  var input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.style.display = "none";
  input.addEventListener("change", function(){
    var file = input.files && input.files[0];
    input.remove();
    if(!file) return;
    if(file.size > MAX_BACKUP_FILE_BYTES){ showToast(INVALID_BACKUP_MSG); return; }
    file.text().then(function(text){
      var parsed = parseBackupFile(text);
      if(!parsed){ showToast(INVALID_BACKUP_MSG); return; }
      pickCopy(parsed.state, parsed.at, "File " + file.name);
    }).catch(function(){ showToast(INVALID_BACKUP_MSG); });
  });
  document.body.appendChild(input);
  input.click();
}

export function confirmRestore(){
  var pick = ui.restorePick;
  if(!pick){ render(); return; }
  function close(msg){ ui.restorePick=null; ui.restoreOpen=false; render(); if(msg) showToast(msg); }
  // Same order as Reset Everything (D106): nothing over data from a newer app version (D105).
  if(newerSchema) return close(NEWER_SCHEMA_MSG);
  if(isNewerCopy(pick.state)) return close(NEWER_BACKUP_MSG);
  // Signed in: not before this session has read the cloud (D103).
  if(hasFirebase && currentUser && !cloudReady){
    return close(cloudReadFailed ? CLOUD_READ_FAILED_MSG : "Cloud progress is still loading. Try again in a moment.");
  }
  var next = restoredState(state, pick.state);
  // Backup of the current state first; no restore without it (D102).
  if(!backupBeforeReplace("before-restore", next)) return close("Could not back up your progress. Nothing was restored.");
  // An older copy is brought up to the current schemaVersion like any loaded data (D101).
  next = migrate(next);
  replaceState(next);
  // Saved on the device; signed in, sent through the checked write queue (D105).
  saveState();
  close(pick.at ? "Progress restored from " + formatLocalTime(pick.at) + ". Your previous progress was backed up on this device." : "Progress restored from the file. Your previous progress was backed up on this device.");
}

// Slice 4.7b (D135): swipe between days on DAILY (phone).
initDailySwipe();

// Calendar carousel scroll listener for fluid swiping and month preview
document.addEventListener("scroll", function(e) {
  if(e.target && e.target.id === "cal-carousel") {
    var carousel = e.target;
    var panels = carousel.querySelectorAll('.cal-panel');
    var width = carousel.offsetWidth;
    var scrollLeft = carousel.scrollLeft;
    var index = Math.round(scrollLeft / width);
    if(panels[index]) {
      var ym = panels[index].getAttribute('data-ym').split('-');
      var y = parseInt(ym[0], 10);
      var m = parseInt(ym[1], 10);
      if(ui.calYear !== y || ui.calMonth !== m) {
        ui.calYear = y;
        ui.calMonth = m;
        var monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        var tTitle = document.getElementById('cal-month-title');
        var yTitle = document.getElementById('cal-year-title');
        if(tTitle) tTitle.textContent = monthNames[m];
        if(yTitle) yTitle.textContent = y;
        // Slice 4.5c (D129): "Today" shows only while another month is on screen.
        var now = new Date(), todayBtn = document.querySelector('.calendar-header-nav .cal-today');
        if(todayBtn) todayBtn.hidden = (y === now.getFullYear() && m === now.getMonth());
        // Slice 4.7c (D136): the arrows follow the month reached by swiping.
        var can = calCanGo(y, m);
        var prevBtn = document.querySelector('.calendar-header-nav [data-action="calprev"]');
        var nextBtn = document.querySelector('.calendar-header-nav [data-action="calnext"]');
        if(prevBtn) prevBtn.disabled = !can.back;
        if(nextBtn) nextBtn.disabled = !can.fwd;
      }
    }
  }
}, {capture: true, passive: true});


// Opens a page at its top (the "go" action; since slice 4.5b2 also the MORE page and its rows).
function openPage(view){
  if(view==="technique") ui.techSub=null; // slice 4.5d: the bar always opens the main TECHNIQUE page
  ui.profileOpen=false; // slice 4.10i: the profile panel closes when the page changes
  ui.phaseJumpPending=null; // slice 4.10y (D180 point 2): leaving TECHNIQUE's Phase settings closes a pick
  explorerPageChange(ui.view, view); // slice 5.3 (D198 point 4): the Explorer's page address
  ui.view=view;
  var panel = document.getElementById('panel-' + ui.view);
  if(panel) panel.scrollTo({top: 0, behavior: 'smooth'});
  updateNav();
  render();
}

// Slice 5.3 (D198 point 4): the browser's Back and Forward buttons, and an address typed by hand, between the keys of the
// Explorer and the page it was opened from. Page state only, nothing written.
var cameFrom = "home";
window.addEventListener("popstate", function(e){
  var before = ui.view, to = e.state && e.state.view;
  if(readExplorerAddress(location.hash, e.state)){
    if(before !== "explorer") cameFrom = before; // an address typed over another page: Back returns there
    ui.view = "explorer";
  }
  else if(typeof to === "string" && /^[a-z]+$/.test(to) && document.getElementById("panel-" + to)) ui.view = to;
  else if(ui.view === "explorer") ui.view = cameFrom;
  ui.profileOpen = false;
  if(ui.view !== before) ui.phaseJumpPending = null; // as openPage: leaving TECHNIQUE closes an unconfirmed pick
  render();
  if(ui.view !== before){ var p = document.getElementById("panel-" + ui.view); if(p) p.scrollTop = 0; }
});

// Slice 4.8e: after Restore / Reset open or close in place, keyboard focus goes to the panel's first control,
// or back to the row's button.
function focusAccount(sel){ var b=document.querySelector('#panel-account '+sel); if(b) b.focus({preventScroll:true}); }

// Slice 4.7: after the page is drawn again, keep the keyboard focus on the KEY circle.
// Slice 4.10q (D171): LIBRARY focus after a section opens or closes: the section's row keeps it (it used to be lost on
// each redraw). Slice 4.10r (D173): sections open in place on desktop again, so there is no "‹ Library" to focus.
function focusLibrary(acc, opened){
  var p=document.getElementById('panel-library'); if(!p) return;
  var row=p.querySelector('.lib-head[data-acc="'+acc+'"]'); if(row) row.focus({preventScroll:opened});
}
function focusDaily(sel){ var b=document.querySelector('#panel-daily '+sel); if(b) b.focus({preventScroll:true}); }
// Slice 4.10m (D167): focus after a Mastered button in the IMPROVISATION Gates list (see "togimprov").
function focusImprovMark(g, e){
  var list=document.querySelector('#panel-improv .improv-list'); if(!list) return;
  var b=list.querySelector('[data-action="togimprov"][data-g="'+g+'"][data-e="'+e+'"]')
    || list.querySelector('.improv-row-wrap[data-gate="'+g+'"] [data-action="togimprov"]')
    || list.querySelector('.improv-row-wrap[data-gate="'+g+'"] .improv-row')
    || list.querySelector('.improv-list-title');
  if(b) b.focus({preventScroll:true});
}
// Slice 4.10m (D167): the same for HOME's own circle (focus stays inside HOME).
function focusHome(sel){ var b=document.querySelector('#panel-home '+sel); if(b) b.focus({preventScroll:true}); }

// Slice 4.10f (D154 point 2): HOME calendar month picker (page state only, nothing written).
function closeCalPicker(focusTitle){
  ui.calPicker = false;
  render();
  if(focusTitle){ var b=document.querySelector('#panel-home .cal-pick'); if(b) b.focus({preventScroll:true}); }
}
function focusCalPicker(){
  var b=document.querySelector('#panel-home .cal-picker-month.is-shown:not(:disabled)')
    || document.querySelector('#panel-home .cal-picker-month[aria-current="date"]')
    || document.querySelector('#panel-home .cal-picker-month:not(:disabled)');
  if(b) b.focus({preventScroll:true});
}
document.addEventListener("keydown", function(e){
  if(e.key === "Escape" && ui.calPicker){ e.preventDefault(); closeCalPicker(true); }
  // Slice 4.10i (D163 point 4): Escape closes the profile panel; Tab cycles inside it (the rest of the app is inert).
  if(ui.profileOpen){
    if(e.key === "Escape"){ e.preventDefault(); closeProfile(); return; }
    if(e.key === "Tab"){
      var f = Array.prototype.slice.call(document.querySelectorAll('#profile-dialog button'));
      if(!f.length) return;
      var first = f[0], last = f[f.length - 1], ae = document.activeElement;
      if(e.shiftKey && (ae === first || !f.includes(ae))){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && (ae === last || !f.includes(ae))){ e.preventDefault(); first.focus(); }
    }
  }
});

// Slice 4.10i (D163 point 4): the profile panel opens from the PROFILE card on Account & data and closes with its
// close button, Escape or a tap on the backdrop; focus goes into it and back to the card. Page state only.
function openProfile(){
  ui.profileOpen = true; ui.profileAnim = true;
  render();
  var c = document.querySelector('#profile-dialog .profile-close'); if(c) c.focus({preventScroll:true});
}
function closeProfile(){
  ui.profileOpen = false;
  render();
  // Slice 4.10j (D164 point 3): back to what opened it, the PROFILE card or the HOME account button.
  var card = document.querySelector(ui.view === 'home' ? '#panel-home .home-acct' : '#panel-account .profile-card'); if(card) card.focus({preventScroll:true});
}

document.addEventListener("click",function(e){

  // Slice 4.10f: a click outside the open month picker closes it (the click still does what it does).
  if(ui.calPicker && !e.target.closest(".cal-picker, .cal-pick")) { ui.calPicker = false; render(); }

  if(e.target.closest("a")) return;
  var t=e.target.closest("[data-action],[data-toggle],.account-auth,.side-search");
  if(!t) return;

  if(t.classList.contains("account-auth")){
    ui.profileOpen = false; // slice 4.10i: Logout sits in the profile panel, which closes with it
    if(currentUser){ signOut(auth).then(() => { showToast("Logged out"); render(); }); } 
    else { signInWithPopup(auth, googleProvider).catch(err => showToast("Sign-in failed")); }
    return;
  }
  if(t.classList.contains("side-search")){
    showToast("Global search coming in a future phase");
    return;
  }

  if(t.dataset.toggle){ toggleCheck(t.dataset.toggle); return; }
  var a=t.dataset.action;
  
  if(a==="more"){ openPage("more"); return; }
  if(a==="go"){ openPage(t.dataset.view); return; }
  if(a==="explore"){ chooseInExplorer(t.dataset.root, t.dataset.scale); openPage("explorer"); return; }
  if(a==="profile"){ openProfile(); return; }
  if(a==="closeprofile"){ closeProfile(); return; }
  // Slice 4.10a: DAILY's "Open Phase test" opens the TECHNIQUE page at its Phase test.
  // Slice 4.10s (D174 point 7): with step 04 · Prove open, at the top of the page, desktop and phone; it counts as
  // choosing Prove (kept while the app is open, as any step chosen). Page state only, nothing written.
  if(a==="phasetest"){
    ui.techStep={ phase: state.phaseIndex, id: "prove" };
    openPage("technique");
    var tpanel=document.getElementById('panel-technique'); if(tpanel) tpanel.scrollTo({top:0});
    return;
  }
  
  if(a==="toggleacc"){ui.lib[t.dataset.acc]=!ui.lib[t.dataset.acc]; render(); if(ui.view==="library") focusLibrary(t.dataset.acc, ui.lib[t.dataset.acc]);}
  // Slice 4.10s (D174): the step bar of TECHNIQUE; page state only (ui.techStep), never saved. The focus stays on the step.
  else if(a==="techstep"){ ui.techStep={ phase: state.phaseIndex, id: t.dataset.step }; render(); var sb=document.getElementById('tech-tab-'+t.dataset.step); if(sb) sb.focus({preventScroll:true}); }
  // Slice 4.10y (D180 point 2): Phase settings lists the phases; a pick shows its consequence and Cancel / Confirm in
  // place (page state, never saved). The focus goes to Cancel, back to the row on Cancel, to the current row on Confirm.
  else if(a==="pickphase"){
    var pi=parseInt(t.dataset.i,10); handlePhaseSelect(pi);
    focusTech(ui.phaseJumpPending===pi ? '.ps-confirm [data-action="canceljump"]' : '.ps-row[data-i="'+pi+'"]');
  }
  // Slice 4.5d (D130): phone sub-pages of TECHNIQUE (All phases, Essential Skills, Phase settings); page state only.
  else if(a==="techsub"){
    ui.techSub=t.dataset.sub||null;
    if(ui.techSub!=="settings"){ ui.phaseJumpPending=null; }
    var tp=document.getElementById('panel-technique'); if(tp) tp.scrollTo({top:0});
    render();
  }
  else if(a==="setday"){ ui.dayOverride=t.dataset.day; render(); }
  // Slice 4.7 (D133 point 5): the KEY circle on DAILY. Page state only (ui.dailyKey), never saved.
  else if(a==="keypick"){ ui.dailyKey={ m:t.dataset.mode, i:parseInt(t.dataset.i,10) }; render(); focusDaily('.kc-'+ui.dailyKey.m+'-'+ui.dailyKey.i); }
  else if(a==="keytoday"){ ui.dailyKey=null; render(); focusDaily('.kc-key.on'); }
  // Slice 4.10m (D167): HOME's circle keeps its own choice (ui.homeKey, page state, never saved); DAILY is untouched.
  else if(a==="homekeypick"){ ui.homeKey={ m:t.dataset.mode, i:parseInt(t.dataset.i,10) }; render(); focusHome('.kc-'+ui.homeKey.m+'-'+ui.homeKey.i); }
  else if(a==="homekeytoday"){ ui.homeKey=null; render(); focusHome('.kc-key.on'); }
  else if(a==="chop"){ setChop(t.dataset.t,parseInt(t.dataset.d,10)); }
  else if(a==="test"){ setTest(t.dataset.t,parseInt(t.dataset.d,10)); }
  else if(a==="bonuslvl"){ setBonusLevel(t.dataset.k,parseInt(t.dataset.d,10),parseInt(t.dataset.max,10)); }
  else if(a==="blockprac"){ toggleBlockPracticed(t.dataset.block,t.dataset.day); }
  else if(a==="togm"){ toggleCheck(t.dataset.key); }
  else if(a==="togimprov"){ 
    var gk = "g"+t.dataset.g+"e"+t.dataset.e;
    var inList = !!t.closest('#panel-improv .improv-list');
    state.improvChecks[gk] = !state.improvChecks[gk]; 
    saveState(); render();
    // Slice 4.10m (D167): in the Gates list keep the keyboard focus on the same button, or, when a cleared mark of a
    // locked Gate leaves the list, on the next one there or on the list title.
    if(inList) focusImprovMark(t.dataset.g, t.dataset.e);
  }
  else if(a==="advanceimprov"){ 
    state.improvIndex++; 
    showToast("New Gate Unlocked!", "unlock"); 
    saveState(); render();
  }
  else if(a==="activateday"){ setActiveDay(t.dataset.day); }
  else if(a==="resetactiveday"){ resetActiveDay(); }
  else if(a==="cloudsave"){ 
    if(!currentUser) { showToast("Please sign in first to save to cloud."); return; }
    if(newerSchema) { showToast(NEWER_SCHEMA_MSG); return; } // slice 3.4 (D105)
    // Slice 3.3 (D103): never write over cloud data this session has not read.
    if(!cloudReady) { showToast(cloudReadFailed ? CLOUD_READ_FAILED_MSG : "Cloud progress is still loading. Try again in a moment."); return; }
    // Slice 3.4 (D105): checked write; a conflict or newer data shows its own message.
    requestCloudWrite().then(outcome => {
      if(outcome === "ok") showToast("Progress manually saved to cloud!");
      else if(outcome === "error") showToast("Error saving to cloud.");
    });
  }
  else if(a==="cloudload"){ 
    if(!currentUser) { showToast("Please sign in first to load from cloud."); return; }
    if(newerSchema) { showToast(NEWER_SCHEMA_MSG); return; } // slice 3.4 (D105)
    // Slice 3.1 (D101) migrate, 3.2 (D102) backup first, 3.3 (D103) read allows writes, 3.4 (D105) syncRev:
    // all inside loadFromCloud().
    loadFromCloud().then(result => {
      if(result === "loaded") showToast("Progress loaded from cloud!");
      else if(result === "none") showToast("No cloud data found.");
      // "newer": loadFromCloud already showed the newer-version message.
    }).catch(() => showToast("Error loading from cloud."));
  }
  else if(a==="downloadbackup"){ downloadBackup(); }
  // Slice 4.8e (D149 point 3): Restore… and Reset… open their panel in place; pressed again, they close it.
  else if(a==="openrestore"){
    if(ui.restoreOpen || ui.restorePick){ cancelRestore(); focusAccount('[data-action="openrestore"]'); }
    else { openRestore(); focusAccount('#acct-panel-restore button'); }
  }
  else if(a==="cancelrestore"){ cancelRestore(); focusAccount('[data-action="openrestore"]'); }
  else if(a==="pickrestore"){ pickDeviceBackup(parseInt(t.dataset.index,10)); focusAccount('#acct-panel-restore [data-action="cancelrestore"]'); }
  else if(a==="pickrestorefile"){ pickBackupFile(); }
  else if(a==="confirmrestore"){ confirmRestore(); }
  else if(a==="reset"){
    if(ui.resetConfirm){ cancelReset(); focusAccount('[data-action="reset"]'); }
    else { handleReset(); focusAccount('#acct-panel-reset [data-action="cancelreset"]'); }
  }
  else if(a==="cancelreset"){ cancelReset(); focusAccount('[data-action="reset"]'); }
  else if(a==="confirmreset"){ confirmReset(); }
  else if(a==="canceljump"){ var ci=ui.phaseJumpPending; cancelPhaseJumpBack(); focusTech('.ps-row[data-i="'+ci+'"]'); }
  else if(a==="confirmjump"){ confirmPhaseJump(); focusTech('.ps-row.cur'); }
  else if(a==="togglemute"){
    state.dojo.audioMuted = !state.dojo.audioMuted; saveState(); render();
    // Slice 4.8d: keyboard focus stays on the switch after the page is drawn again (on Account & data since 4.8e).
    var sw = document.querySelector('#panel-account .acct-switch'); if(sw) sw.focus();
  }
  else if(a==="dojoopen"){
    document.querySelectorAll('.codex-view').forEach(e=>e.classList.remove('active'));
    let targetId = t.dataset.target;
    let targetElem = document.getElementById('dojo-' + targetId);
    if(targetId === 'codex-list') targetElem.innerHTML = renderCodexList();
    targetElem.classList.add('active');
    focusSubTitle('dojo-' + targetId);
  }
  else if(a==="dojoback"){
    document.querySelectorAll('.codex-view').forEach(e=>e.classList.remove('active'));
    document.getElementById('dojo-dash-view').classList.add('active');
    render();
    var first = document.querySelector('#panel-dojo .theory-row'); if(first) first.focus();
  }
  else if(a==="readcodex"){
    // Slice 4.8d (D148 point 3): reading writes nothing (no XP, no "read" mark, D40).
    let id = parseInt(t.dataset.id,10);
    document.querySelectorAll('.codex-view').forEach(e=>e.classList.remove('active'));
    let reader = document.getElementById('dojo-codex-reader');
    reader.innerHTML = renderCodexReader(id);
    reader.classList.add('active');
    focusSubTitle('dojo-codex-reader');
  }
  else if(a==="dojoplay"){
    // Slice 4.8d (D148 point 7): only The Harmonic Architect is built; the other two are not buttons.
    if(t.dataset.game === 'architect') startArchitectGame();
  }
  else if(a==="dojoans"){
    handleDojoAnswer(parseInt(t.dataset.ans, 10));
  }
  else if(a==="dojonext"){
    if(currentMinigame === 'architect') startArchitectGame();
  }
  else if(a==="calprev"){ changeCalMonth(-1); }
  else if(a==="calnext"){ changeCalMonth(1); }
  else if(a==="caltoday"){ ui.calMonth = new Date().getMonth(); ui.calYear = new Date().getFullYear(); render(); }
  else if(a==="calpicker"){
    if(ui.calPicker){ closeCalPicker(true); }
    else { ui.calPicker = true; ui.calPickYear = ui.calYear; render(); focusCalPicker(); }
  }
  else if(a==="calpickyear"){
    ui.calPickYear = (ui.calPickYear === undefined ? ui.calYear : ui.calPickYear) + parseInt(t.dataset.dir, 10);
    render();
    var yb=document.querySelector('#panel-home .cal-picker-step[data-dir="'+t.dataset.dir+'"]');
    if(yb && !yb.disabled) yb.focus({preventScroll:true}); else focusCalPicker();
  }
  else if(a==="calpickmonth"){
    ui.calYear = parseInt(t.dataset.y, 10); ui.calMonth = parseInt(t.dataset.m, 10);
    closeCalPicker(true);
  }

  else if(a==="openvideo"){ window.open(t.dataset.url, '_blank'); }

});

// Slice 4.10y (D180): keyboard focus inside TECHNIQUE's Phase settings after it is drawn again.
function focusTech(sel){
  var el=document.querySelector('#panel-technique .tech-part-settings '+sel);
  if(el){ if(!el.matches('button,a,[tabindex]')) el.setAttribute('tabindex','-1'); el.focus({preventScroll:false}); }
}

document.addEventListener("change",function(e){
  if(e.target.dataset.action==="setGuitar") { state.setupGuitar = e.target.value; saveState(); render(); }
  if(e.target.dataset.action==="setTuning") { state.setupTuning = e.target.value; saveState(); render(); }
});

// Slice 4.5b (D126 point 3): an account photo that cannot load is replaced by the initial (not retried).
document.addEventListener("error", function(e){
  var img = e.target;
  if(!img || !img.classList || !img.classList.contains("avatar-img")) return;
  ui.avatarFailed = img.getAttribute("src");
  var box = img.parentNode;
  if(box){ box.classList.add("avatar-initial"); box.textContent = img.dataset.initial || "?"; }
}, true);

// Slice 4.5b (D126 point 5): keep the account row's sync state current (reads only).
window.addEventListener("online", updateAccountRow);
window.addEventListener("offline", updateAccountRow);
setInterval(updateAccountRow, 3000);
