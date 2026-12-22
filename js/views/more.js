// MORE page on the phone (slice 4.5b2, DECISIONS D126 point 1, D128), as drawn on the 4.0 canvas:
// the title with the account photo (opens Account & data), then rows grouped as RESOURCES, TOOLS and SETTINGS
// (slice 4.10ad, D185: one Account & data row). Rows only open pages; showing this page writes nothing.
// Slice 5.3 (D198 point 10): the Key & Scale Explorer row. Not drawn yet, so left out: Metronome (Phase 8). No rails here (D125 point 1).
import { state } from "../store.js?v=6";
import { BHGS_PACK } from "../pack.js?v=1";
import { setupData } from "../data/setup.js?v=2";
import { pageHeader, avatar } from "./shell.js?v=48";

function esc(t){ return String(t).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]; }); }

// The same names the SETUP page shows in its tuning list.
const TUNING_LABEL = { e_std: "E Standard", drop_d: "Drop D", d_std: "D Standard", drop_c: "Drop C", c_std: "C Standard", dadfae: "DADFAE" };

function setupLine(){
  var g = setupData[state.setupGuitar];
  var name = g ? g.name : state.setupGuitar;
  return name + " · " + (TUNING_LABEL[state.setupTuning] || state.setupTuning);
}

// One row: label, subtitle, ›. `attrs` holds the data-action (and data-view) of the row.
function row(attrs, label, sub, cls){
  return '<button class="more-row' + (cls ? ' ' + cls : '') + '" ' + attrs + '>' +
    '<span class="more-row-text"><span class="more-row-label">' + esc(label) + '</span>' +
    '<span class="more-row-sub">' + sub + '</span></span>' +
    '<span class="more-row-arrow" aria-hidden="true">›</span></button>';
}

function group(id, title, rows){
  return '<section class="more-group" data-group="' + id + '"><h2 class="more-group-title">' + title + '</h2>' +
    '<div class="more-list">' + rows.join("") + '</div></section>';
}

export function renderMore(){
  var acct = '<button class="more-acct" data-action="go" data-view="account" aria-label="Account and data">' + avatar("md") + '</button>';
  var html = pageHeader("Resources &amp; account", "More", acct);

  // Slice 4.10k (D165): LIBRARY is in More with or without the pack. Slice 4.10w (D178): no Listening Vault any more.
  html += group("resources", "Resources", [
    row('data-action="go" data-view="library"', "Library", BHGS_PACK ? "Guide &amp; BHGS pack" : "Guide"),
    row('data-action="go" data-view="explorer"', "Key & Scale Explorer", "Scales, modes, chords and triads on the neck")
  ]);
  html += group("tools", "Tools", [
    row('data-action="go" data-view="setup"', "Guitar Setup", esc(setupLine()))
  ]);
  // Slice 4.10ad (D185, point 112, option D): one row under SETTINGS (the page's own eyebrow) opens Account & data,
  // like the photo; Cloud sync, Download, Restore and Reset live on that page only.
  html += group("settings", "Settings", [
    row('data-action="go" data-view="account" data-row="account"', "Account & data", "Profile, sync, backups, sound, language")
  ]);
  return html;
}
