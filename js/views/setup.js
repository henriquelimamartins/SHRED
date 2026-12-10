// SETUP view (Guitar Setup Companion), shown as TOOLS · Guitar Setup.
// Slice 4.8b (D132 point 5, D138): as drawn on the 4.6 boards. Guitar and tuning as labelled fields; the Recommended
// Measurements as tiles at the top (one row on desktop, two columns on the phone); the note names the chosen guitar,
// tuning and scale (it always said "E standard ... 25\" scale" before); the steps numbered, one row each, so a figure
// (I12) can later sit beside each step; "‹ More" on the phone. Values come from data/setup.js, unchanged.
// Slice 4.5b (D125, D126): the drawn page header (muted eyebrow + large title).
// Moved unchanged from index.html in Phase 2, slice 2.4 (DECISIONS D95, D97); only import/export lines added.
import { setupData } from "../data/setup.js?v=2";
import { pageHeader, backToMore } from "./shell.js?v=44";
import { state } from "../store.js?v=6";

// Tunings offered, in menu order (owner, D138: all six kept until I01).
export const TUNINGS = [
  ["e_std", "E Standard"], ["drop_d", "Drop D"], ["d_std", "D Standard"],
  ["drop_c", "Drop C"], ["c_std", "C Standard"], ["dadfae", "DADFAE"]
];
export function tuningLabel(key){
  for (var i = 0; i < TUNINGS.length; i++) if (TUNINGS[i][0] === key) return TUNINGS[i][1];
  return key;
}

export function formatGauge(g){
  var inches = gaugeInches(g);
  return inches === g ? g : inches + ' (' + g + ')';
}
// "10-46" -> '0.010″–0.046″' (anything else is returned as it is).
export function gaugeInches(g){
  var parts = g.split('-');
  if(parts.length === 2) {
    var p1 = parseInt(parts[0], 10);
    var p2 = parseInt(parts[1], 10);
    var s1 = (p1 >= 10 && p1 <= 19) ? "0.0" + p1 : "0." + p1;
    var s2 = (p2 >= 10 && p2 <= 99) ? "0.0" + p2 : "0." + p2;
    return s1 + '\u2033\u2013' + s2 + '\u2033';
  }
  return g;
}

function esc(t){ return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

// Slice 4.10t (D175): a large play icon (circle + triangle) for the Setup Guide button.
var PLAY_ICON = '<svg class="setup-video-play" viewBox="0 0 34 34" fill="none" aria-hidden="true"><circle cx="17" cy="17" r="15.5" stroke="currentColor" stroke-width="2"></circle><path d="M13.5 10.5l10 6.5-10 6.5z" fill="currentColor"></path></svg>';

function field(label, action, options, value){
  return '<label class="setup-field"><span class="setup-field-label">' + label + '</span><span class="setup-select-wrap">' +
    '<select class="select setup-select" data-action="' + action + '">' +
    options.map(function(o){ return '<option value="' + o[0] + '"' + (o[0] === value ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') +
    '</select></label>';
}

function tile(label, value, sub){
  return '<div class="setup-tile"><div class="setup-tile-label">' + label + '</div><div class="setup-tile-val">' + value + '</div><div class="setup-tile-sub">' + sub + '</div></div>';
}

// The measurement tiles (labels as drawn on the 4.6 boards).
export function setupTiles(guitar, conf){
  var t = [tile('String Gauge', conf.gauge, gaugeInches(conf.gauge))];
  if(guitar === "prs") t.push(tile('Tremolo Float', '1.6\u00a0mm', '1/16\u2033 off body'));
  t.push(tile('Neck Relief', conf.relief + '\u00a0mm', 'at 8th fret'));
  t.push(tile('Action · Low E', conf.actBass + '\u00a0mm', 'at 12th fret'));
  t.push(tile('Action · High E', conf.actTreb + '\u00a0mm', 'at 12th fret'));
  t.push(tile('Pickup · Neck', '2.5\u00a0mm', 'to string'));
  t.push(tile('Pickup · Bridge', '1.5\u00a0mm', 'to string'));
  return t;
}

// The steps for the chosen guitar and tuning: { title, blocks }. A block is { p: [lines] } (a paragraph whose lines
// start on their own line), { chips: [[label, value]] } (target values) or { cases: [[label, action]] } (labelled cases
// with an arrow to the action).
// Texts rewritten in 4.8b with the owner (D138) and checked by the content verifier (D134) against PRS's published
// setup guides (support.prsguitars.com: step-by-step setup, SE specifications, PRS Tremolo, neck relief, pickup height)
// and StewMac (Tune-o-matic); values still come from data/setup.js.
// Slice 4.10z (D181, AUDIT-4.10 point 90, board "90 Guitar Setup steps"): the same instructions in a new format: the
// target values leave the end of the sentences and sit in chips; "Too much gap / Too little gap" and "sharp / flat" are
// labelled lines with an arrow; no colon is left at a line end; where a paragraph takes two lines its second sentence
// starts on its own line (step 1: one break only, before "About every six months"); the last sentence of step 2 and the
// closing paragraph of step 6 are gone (owner); "No gap" is now "Too little gap".
export function setupSteps(guitar, conf){
  var isPrs = guitar === "prs";
  var g = setupData[guitar];
  var steps = [];
  steps.push({ title: 'Remove Strings and Clean', blocks: [
    { p: ['Take the old strings off and clean the fretboard and frets.',
      'About every six months, if an unfinished fretboard (rosewood, laurel, ebony) looks dry, wipe on a thin coat of fretboard conditioner, leave it for 10\u00a0minutes, then wipe off the excess. Never oil a lacquered maple fretboard. Clean the body and hardware with instrument-safe products.'] },
    { p: ['While the strings are off, put a little nut lubricant (or graphite from a soft pencil) into each nut slot, so the strings slide freely instead of sticking and pinging.'] }
  ]});
  steps.push({ title: 'Restring and Stretch', blocks: [
    { p: ['Fit the new strings, seat each one in its saddle slot, and tune up to pitch from below.',
      'Stretch each string by gently pulling it away from the fretboard along its length, then retune; repeat until it stays in tune.'] }
  ]});
  if(isPrs) steps.push({ title: 'Set the Tremolo Float', blocks: [
    { p: ['The PRS tremolo sits parallel to the body, with a small gap underneath it.'] },
    { chips: [['Target', '1.6\u00a0mm (1/16\u2033)']] },
    { p: ['To change it, remove the back cavity cover and turn the two claw screws about a quarter turn at a time.',
      'Tighten them to pull the bridge down, loosen them to let it rise. Retune after every turn, because the strings and springs balance each other.'] },
    { p: ['If you change the saddle heights later, check the float again.'] }
  ]});
  steps.push({ title: 'Adjust Neck Relief (Truss Rod)', blocks: [
    { p: ['Capo the 1st fret and hold the Low E down at the last fret.',
      'At the 8th fret, measure the gap between the bottom of the string and the top of the fret with a feeler gauge.'] },
    { chips: [['Target', conf.relief + '\u00a0mm']] },
    { cases: [['Too much gap', 'Tighten the truss rod (clockwise, looking at the headstock) an eighth of a turn at a time'],
      ['Too little gap', 'Loosen it (anticlockwise)']] },
    { p: ['Retune and give the neck a few minutes to settle before measuring again.'] }
  ]});
  steps.push({ title: 'Set the String Action', blocks: [
    { p: ['Measure at the 12th fret, from the top of the fret to the bottom of the string.'] },
    { chips: [['Low E', conf.actBass + '\u00a0mm'], ['High E', conf.actTreb + '\u2013' + (conf.actTreb + 0.1).toFixed(1) + '\u00a0mm']] },
    { p: isPrs
      ? ['Raise or lower each saddle with the small Allen key on its height screws, and set the middle strings so the saddles follow the ' + g.radius + ' radius.',
        'If the High E chokes when bent 1\u00bd steps at the 15th fret, raise that side slightly.']
      : ['Turn the two thumbwheels of the Tune-o-matic bridge. The bass-side wheel sets the Low E, the treble-side wheel the High E.',
        'The saddles already follow the ' + g.radius + ' radius. If the High E chokes when bent 1\u00bd steps at the 15th fret, raise that side slightly.'] }
  ]});
  steps.push({ title: 'Set Intonation', blocks: [
    { p: ['Do this once the action is set.',
      'Tune the open string, then compare the note fretted at the 12th fret with the 12th-fret harmonic.'] },
    { cases: [['Fretted note sharp', 'Move the saddle <b>away from the\u00a0neck</b>'], ['Fretted note flat', 'Move it <b>towards the\u00a0neck</b>']] },
    { p: [(isPrs ? 'On the PRS tremolo the intonation screws are at the back of the bridge.' : 'On the Tune-o-matic the intonation screws face the neck.') +
      ' Retune the open string after every adjustment and repeat until both match.'] }
  ]});
  steps.push({ title: 'Adjust Pickup Height', blocks: [
    { p: ['Hold the Low E down at the last fret (' + (isPrs ? '24th' : '22nd') + ') and measure from the top of the pickup to the bottom of the string; repeat with the High E.',
      'Set it with the height screws.'] },
    { chips: [['Bass side', '2.5\u00a0mm'], ['Treble side', '1.5\u00a0mm']] }
  ]});
  return steps;
}

// Slice 4.10z (D181): one step block as HTML (a paragraph with its lines, the value chips or the labelled cases).
var ARROW_ICON = '<svg class="setup-case-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
var TURN_ICON = '<svg class="setup-case-turn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4v8a3 3 0 0 0 3 3h10M15 11l4 4-4 4"></path></svg>';
export function stepBlock(b){
  if(b.p) return '<p>' + b.p.join(' <br>') + '</p>'; // the space keeps the sentences apart in the text read aloud
  if(b.chips) return '<ul class="setup-chips" role="list">' + b.chips.map(function(c){
    return '<li class="setup-chip">' + c[0] + ' <b>' + c[1] + '</b></li>';
  }).join('') + '</ul>';
  // Slice 4.10ad (D185, point 109): on the phone (CSS) the action line starts with an L-shaped arrow instead.
  if(b.cases) return '<dl class="setup-cases">' + b.cases.map(function(c){
    return '<div class="setup-case"><dt>' + c[0] + ARROW_ICON + '</dt><dd>' + TURN_ICON + '<span class="setup-case-act">' + c[1] + '</span></dd></div>';
  }).join('') + '</dl>';
  return '';
}

export function setupNote(guitar, tuning, conf){
  var g = setupData[guitar];
  return '<b>Note:</b> These targets suit ' + conf.gauge + ' strings in ' + tuningLabel(tuning) + ' on the ' + g.name + ' (' + g.scale + ' scale).'; // slice 4.10u (D176): the first sentence only
}

// Slice 4.10u (D176): the button shows the long title only while it fits on one line inside the button.
var videoObserver = null, videoFontsHooked = false;
export function fitSetupVideo(){
  var btn = document.querySelector('#panel-setup .setup-video');
  if(!btn || !btn.offsetWidth) return; // not on screen: measured when it becomes visible
  btn.classList.remove('fit-short');
  var long = btn.querySelector('.setup-video-long'), icon = btn.querySelector('.setup-video-play');
  if(!long) return;
  var cs = getComputedStyle(btn);
  var room = btn.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) -
    (icon ? icon.getBoundingClientRect().width + (parseFloat(cs.columnGap) || 0) : 0) - 2;
  if(long.getBoundingClientRect().width > room) btn.classList.add('fit-short');
}
export function watchSetupVideo(){
  var btn = document.querySelector('#panel-setup .setup-video');
  if(videoObserver) videoObserver.disconnect();
  if(btn && typeof ResizeObserver === 'function'){
    videoObserver = new ResizeObserver(function(){ fitSetupVideo(); });
    videoObserver.observe(btn);
  }
  if(!videoFontsHooked && document.fonts){
    videoFontsHooked = true;
    if(document.fonts.ready) document.fonts.ready.then(fitSetupVideo);
    if(document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fitSetupVideo);
  }
  fitSetupVideo();
}

// Slice 4.10ad (D185, point 111): every gauge in data/setup.js follows the feel of a 10–46 set on the PRS 25″ scale.
var GAUGE_NOTE = '<p class="setup-gauge-note"><span>Gauges match the feel of a 10\u201346 set on a 25\u2033 scale, adjusted for this guitar\'s scale and tuning.</span> ' +
  '<span>With another set, keep these targets and set the relief, action and intonation again.</span></p>';
export function renderSetup(){
  var guitar = state.setupGuitar, tuning = state.setupTuning;
  var isPrs = guitar === "prs";
  var conf = setupData[guitar][tuning];

  var html = backToMore();
  html += pageHeader('Tools · Gear optimization', 'Guitar Setup');

  html += '<div class="setup-fields">' +
    field('Guitar', 'setGuitar', [["prs", 'PRS (25\u2033)'], ["epi", 'Les Paul (24.75\u2033)']], guitar) +
    field('Tuning', 'setTuning', TUNINGS, tuning) + '</div>';

  html += '<section class="setup-measure" aria-labelledby="setup-measure-title"><h2 id="setup-measure-title" class="setup-measure-title">Recommended Measurements</h2>' +
    '<div class="setup-tiles n' + setupTiles(guitar, conf).length + '">' + setupTiles(guitar, conf).join('') + '</div>' +
    GAUGE_NOTE + '</section>';

  var steps = setupSteps(guitar, conf);
  var vidUrl = isPrs ? 'https://www.youtube.com/watch?v=wmoc9ksdZdE' : 'https://www.youtube.com/watch?v=3Dhn56ybQHg';
  var vidTitle = isPrs ? 'Official PRS Setup Guide' : 'Epiphone Les Paul Setup Guide';

  // Slice 4.10u (D176): no introduction; the note and the video button in one row, then the steps.
  html += '<div class="setup-cols n' + setupTiles(guitar, conf).length + '">';
  html += '<div class="note setup-note">' + setupNote(guitar, tuning, conf) + '</div>';
  html += '<ol class="setup-steps" aria-label="Steps">' + steps.map(function(s, i){
    return '<li class="setup-step"><span class="setup-num" aria-hidden="true">' + (i + 1) + '</span><div class="setup-step-body">' +
      '<h3 class="setup-step-title">' + s.title + '</h3>' + s.blocks.map(stepBlock).join('') + '</div></li>';
  }).join('') + '</ol>';
  // Slice 4.10u (D176): a 44 px red button, the play icon beside the label; the video's full title where it fits on
  // one line (measured, as the DAILY / HOME titles), else "Setup Guide"; its accessible name is always the full title.
  html += '<button class="tbtn primary btn-video setup-video" data-action="openvideo" data-url="' + esc(vidUrl) + '" aria-label="' + esc(vidTitle) + '">' +
    PLAY_ICON + '<span class="setup-video-label"><span class="setup-video-long" aria-hidden="true">' + esc(vidTitle) + '</span>' +
    '<span class="setup-video-short" aria-hidden="true">Setup Guide</span></span></button>';
  html += '</div>';
  return html;
}
