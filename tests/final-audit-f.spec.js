// Slice 4.10ab (D183, AUDIT-4.10 points 88, 94–100, 102, 103, 104): IMPROVISATION texts and phone layout, HOME This week
// and "Practicing since". Fixed clock Tue 10 Nov 2026 (Lisbon): the key of the day is C♯ minor. Nothing is written.
// Text widths are measured only where the font is the bundled Oswald (the GitHub CI has no Inter); the Inter lines
// (exercise titles, TRACK, Gate 2) were measured with the real fonts in Claude's workspace at 360 / 375 / 390 px.
const { test, expect } = require('@playwright/test');
const { openApp, openView, localSaved } = require('./support/app');
const { baseState } = require('./support/fixtures');

test.use({ timezoneId: 'Europe/Lisbon' });

const imp = (page) => page.locator('#panel-improv');
const exercise = (page, t) => imp(page).locator('.improv-ex', { hasText: t });
const all = (g, n) => Object.fromEntries(Array.from({ length: n }, (_, e) => [`g${g}e${e}`, true]));
const lines = (loc) => loc.evaluate((el) => {
  const r = document.createRange(); r.selectNodeContents(el);
  return new Set([...r.getClientRects()].filter((c) => c.width > 0).map((c) => Math.round(c.top))).size;
});

test('Gate names without "The" everywhere; the list title keeps it; DAILY\'s Gate line too', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1 }) });
  const titles = await page.evaluate(async () => (await import('/js/data/improv.js?v=8')).IMPROV_GATES.map((g) => g.title));
  expect(titles).toEqual(['Horizontal Prison', 'Chord Tone Architect', 'Rhythmic Displacer', 'Modal Alchemist', 'Total Audiation']);
  await openView(page, 'improv');
  await expect(imp(page).locator('.improv-gate-title')).toHaveText('Gate 1 · Horizontal Prison');
  await expect(imp(page).locator('.improv-list-title')).toHaveText('The 5 Gates of Freedom');
  await openView(page, 'daily');
  await expect(page.locator('#panel-daily .gate-line')).toHaveText('Gate 1: Horizontal Prison');
});

test('phone: "G1 · …" with G1 drawn in white (screen readers keep "Gate 1"); desktop: "Gate 1 · …"', async ({ page, isMobile }) => {
  await openApp(page, { oswald: true });
  await openView(page, 'improv');
  const title = imp(page).locator('.improv-gate-title');
  const st = await title.evaluate((el) => {
    const b = getComputedStyle(el, '::before'), long = el.querySelector('.gate-long').getBoundingClientRect();
    return { before: b.content, color: b.color, longW: long.width };
  });
  if (isMobile) {
    expect(st.before).toContain('G1');
    expect(st.color).toBe('rgb(242, 242, 244)');
    expect(st.longW).toBeLessThanOrEqual(1);
    // Every Gate title fits on one line at 360 / 375 / 390 px (Oswald, as on the owner's phone).
    const checks = Object.assign(all(0, 4), all(1, 5), all(2, 4), all(3, 6));
    for (const w of [360, 375, 390]) {
      await page.setViewportSize({ width: w, height: 800 });
      for (let g = 0; g < 5; g++) {
        await page.evaluate((s) => localStorage.setItem('shredRoadmapState_v10', JSON.stringify(s)), baseState({ improvIndex: g, improvChecks: checks }));
        await page.reload(); await openView(page, 'improv');
        expect(await lines(title), `${w} px, Gate ${g + 1}`).toBe(1);
      }
    }
  } else {
    expect(st.before === 'none' || st.before === 'normal').toBe(true);
    expect(st.longW).toBeGreaterThan(10);
  }
});

test('phone: the description breaks after its colon (not Gate 2, which fits one line); desktop: one line', async ({ page, isMobile }) => {
  await openApp(page, { localState: baseState({ improvIndex: 1, improvChecks: all(0, 4) }) });
  await openView(page, 'improv');
  await expect(imp(page).locator('.improv-gate-desc')).toHaveText('Kill the lag: land exactly on the changes.');
  await expect(imp(page).locator('.improv-gate-desc br')).toHaveCount(0);
  await page.evaluate((s) => localStorage.setItem('shredRoadmapState_v10', JSON.stringify(s)), baseState());
  await page.reload(); await openView(page, 'improv');
  const br = imp(page).locator('.improv-gate-desc br');
  await expect(br).toHaveCount(1);
  expect(await br.evaluate((el) => getComputedStyle(el).display)).toBe(isMobile ? 'inline' : 'none');
});

test('phone: the exercise title takes the full width and Mastered comes last, full width, 44 px; desktop: beside the title', async ({ page, isMobile }) => {
  await openApp(page);
  await openView(page, 'improv');
  const ex = exercise(page, '1. One-String Doom');
  const m = await ex.evaluate((li) => {
    const r = (s) => li.querySelector(s).getBoundingClientRect();
    return { li: li.getBoundingClientRect(), title: r('.ex-title'), btn: r('.ex-btn .mbtn'), listen: r('.ex-listen') };
  });
  if (isMobile) {
    expect(Math.abs(m.title.width - m.li.width)).toBeLessThan(2);
    expect(m.btn.top).toBeGreaterThanOrEqual(m.listen.bottom - 1);
    expect(Math.abs(m.btn.width - m.li.width)).toBeLessThan(2);
    expect(Math.round(m.btn.height)).toBeGreaterThanOrEqual(44);
  } else {
    expect(Math.abs((m.btn.top + m.btn.height / 2) - (m.title.top + m.title.height / 2))).toBeLessThan(12);
    expect(m.btn.left).toBeGreaterThan(m.title.left + 100);
  }
});

test('every RULE shows one sentence per line, as many lines as the data has', async ({ page }) => {
  const checks = Object.assign(all(0, 4), all(1, 5), all(2, 4), all(3, 6));
  await openApp(page);
  const data = await page.evaluate(async () => (await import('/js/data/improv.js?v=8')).IMPROV_GATES.map((g) => g.exercises.map((e) => e.rule.length)));
  for (let g = 0; g < 5; g++) {
    await page.evaluate((s) => localStorage.setItem('shredRoadmapState_v10', JSON.stringify(s)), baseState({ improvIndex: g, improvChecks: checks }));
    await page.reload(); await openView(page, 'improv');
    const got = await imp(page).locator('.improv-ex').evaluateAll((els) => els.map((li) => li.querySelectorAll('.ex-line-rule .ex-rule-line').length));
    expect(got, `Gate ${g + 1}`).toEqual(data[g]);
    const display = await imp(page).locator('.ex-rule-line').first().evaluate((el) => getComputedStyle(el).display);
    expect(display).toBe('block');
  }
  await expect(imp(page)).not.toContainText('{');
});

test('the Target help: two lines naming today\'s root; the SCALE line names the root; the intro\'s second sentence on its own line', async ({ page, isMobile }) => {
  await openApp(page, { localState: baseState({ improvIndex: 1, improvChecks: all(0, 4) }) });
  await openView(page, 'improv');
  const help = imp(page).locator('.improv-target-line');
  await expect(help).toHaveText(["Play every exercise on today's root, C♯.", 'Notes in the rules are counted from C♯.']);
  await expect(exercise(page, '4. The Vocal Orchestration').locator('.ex-line-scale dd')).toHaveText('C♯ Major');
  const lede = imp(page).locator('.improv-lede');
  await expect(lede).toContainText('Mark every exercise of a Gate Mastered to open the next — mastered exercises come back in DAILY as review.');
  if (!isMobile) {
    const tops = await lede.evaluate((p) => {
      const br = p.querySelector('br'), r = document.createRange();
      r.setStartAfter(br); r.setEnd(p, p.childNodes.length);
      return { after: r.getClientRects()[0].top, first: p.getBoundingClientRect().top };
    });
    expect(tops.after).toBeGreaterThan(tops.first + 5); // "Mark…" starts a new line
  }
});

test('listening references: three lines, the record in italics, the album only on desktop, the song never split', async ({ page, isMobile }) => {
  await openApp(page);
  await openView(page, 'improv');
  const ref = exercise(page, '3. The Singing Acoustic Slide').locator('.ex-ref');
  await expect(ref.locator('.ex-ref-by')).toHaveText('Tony Iommi (Black Sabbath)');
  await expect(ref.locator('.ex-ref-song')).toHaveText("'Planet\u00a0Caravan'");
  expect(await ref.locator('.ex-ref-rec').evaluate((el) => getComputedStyle(el).fontStyle)).toBe('italic');
  await expect(ref.locator('.ex-ref-album')).toBeVisible({ visible: !isMobile });
  await expect(ref.locator('.ex-ref-year')).toHaveText('1970');
  // Point 102: no break inside a hyphenated word; "hammer-ons/" may end a line before "pull-offs".
  const html = await ref.locator('.ex-ref-note').innerHTML();
  expect(html).toContain('hammer‑ons/<wbr>pull‑offs');
  expect(html).toContain('jazz‑inflected');
});

test('no plain hyphen between two letters is left in the IMPROVISATION texts', async ({ page }) => {
  const checks = Object.assign(all(0, 4), all(1, 5), all(2, 4), all(3, 6));
  await openApp(page);
  for (let g = 0; g < 5; g++) {
    await page.evaluate((s) => localStorage.setItem('shredRoadmapState_v10', JSON.stringify(s)), baseState({ improvIndex: g, improvChecks: checks }));
    await page.reload(); await openView(page, 'improv');
    const texts = await imp(page).locator('.improv-gate .ex-lines dd, .improv-gate .ex-ref-note, .improv-gate .ex-ref-rec').allTextContents();
    for (const t of texts) expect(t, `Gate ${g + 1}`).not.toMatch(/[A-Za-z0-9]-[A-Za-z0-9]/);
  }
});

test('phone only: text-wrap balance on IMPROVISATION\'s short blocks, not on desktop or elsewhere', async ({ page, isMobile }) => {
  await openApp(page);
  await openView(page, 'improv');
  const wrap = (sel) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).textWrapStyle || getComputedStyle(el).textWrap);
  for (const sel of ['#panel-improv .ex-rule-line', '#panel-improv .ex-ref-note', '#panel-improv .improv-gate-desc', '#panel-improv .improv-target-line']) {
    if (isMobile) expect(await wrap(sel), sel).toBe('balance'); else expect(await wrap(sel), sel).not.toBe('balance');
  }
});

test('DAILY: the Review help and the "Show exercise" note name today\'s root; nothing is written', async ({ page }) => {
  await openApp(page, { localState: baseState({ phaseIndex: 1, improvChecks: { g0e1: true } }) });
  await openView(page, 'daily');
  const before = await localSaved(page);
  await expect(page.locator('#panel-daily .daily-review-help')).toContainText("play it on today's root (C♯)");
  await page.locator('#panel-daily .daily-review-more summary').click();
  await expect(page.locator('#panel-daily .daily-review-note')).toHaveText('Notes in the rule are counted from C♯.');
  expect(await localSaved(page)).toEqual(before);
});

test.describe('HOME This week and Practicing since', () => {
  // Tue 10 Nov: Mon 9 practiced, the Sunday before not; first log in September.
  const LOGGED = ['2026-09-14', '2026-11-09'];

  test('desktop: weekday names in full; a practiced day green (A2), a past day not practiced "Missed" with a dash', async ({ page, isMobile }) => {
    test.skip(isMobile, 'This week is desktop only');
    await openApp(page, { localState: baseState({ phaseIndex: 1, streakDates: LOGGED }), now: '2026-11-12T12:00:00Z' }); // Thursday
    const rows = page.locator('#panel-home .hw-row');
    await expect(rows.locator('.hw-day')).toHaveText([/^Monday 9$/i, /^Tuesday 10$/i, /^Wednesday 11$/i, /^Thursday 12$/i, /^Friday 13$/i, /^Saturday 14$/i, /^Sunday 15$/i]);
    const mon = rows.nth(0), tue = rows.nth(1);
    await expect(mon).toHaveClass(/hit/);
    expect(await mon.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(16, 32, 23)');
    expect(await mon.locator('.hw-dot').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(36, 90, 51)');
    await expect(mon.locator('.hw-state')).toHaveText('Practiced');
    await expect(tue).toHaveClass(/missed/);
    await expect(tue.locator('.hw-state')).toHaveText('Missed');
    await expect(tue.locator('.hw-dash')).toHaveCount(1);
    await expect(rows.nth(3)).not.toHaveClass(/missed/); // today
    await expect(rows.nth(4)).not.toHaveClass(/missed/); // still to come
  });

  test('"Practicing since": the month in full where it fits, abbreviated where it does not; never overflowing', async ({ page, isMobile }) => {
    test.skip(isMobile, 'This week is desktop only (the profile panel is covered in account-profile.spec.js)');
    await openApp(page, { oswald: true, localState: baseState({ phaseIndex: 1, streakDates: LOGGED }) });
    const since = page.locator('#panel-home .s-since .fit-month');
    await page.setViewportSize({ width: 1920, height: 900 });
    await page.waitForTimeout(100);
    await expect(since).toHaveText(/^September[\s\u00a0]2026$/, { useInnerText: true }); // room to spare at 1920
    {
      for (const w of [1440, 1600, 1920]) {
        await page.setViewportSize({ width: w, height: 900 });
        await page.waitForTimeout(100);
        const r = await since.evaluate((el) => {
          const row = el.closest('.hw-stat-row');
          return { short: el.classList.contains('is-short'), fits: row.scrollWidth <= row.clientWidth + 1, text: el.innerText };
        });
        expect(r.fits, `${w} px`).toBe(true);
        expect(r.text).toMatch(r.short ? /^Sep[\s ]2026$/ : /^September[\s ]2026$/);
      }
      // A box made too narrow for the full month falls back to the short one.
      await page.setViewportSize({ width: 1440, height: 900 });
      const forced = await since.evaluate(async (el) => {
        const row = el.closest('.hw-stat-row'); row.style.width = '150px';
        window.dispatchEvent(new Event('resize'));
        await new Promise((r) => setTimeout(r, 50));
        return { short: el.classList.contains('is-short'), shown: el.innerText };
      });
      expect(forced.short).toBe(true);
      expect(forced.shown).toMatch(/^Sep[\s\u00a0]2026$/);
    }
  });

  test('desktop: a practiced today keeps its red "today" outline', async ({ page, isMobile }) => {
    test.skip(isMobile, 'This week is desktop only');
    await openApp(page, { localState: baseState({ phaseIndex: 1, streakDates: ['2026-11-10'], practiced: { 'warmup.Tue': true } }) });
    const today = page.locator('#panel-home .hw-row.today');
    await expect(today).toHaveClass(/hit/);
    expect(await today.evaluate((el) => getComputedStyle(el).borderTopColor)).not.toBe('rgb(30, 60, 39)');
  });

  test('phone: the profile panel shows "Sep 2026" where "September 2026" would not fit, and the four boxes stay equal', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone widths');
    const { TEST_USER, USER_DOC } = require('./support/fixtures');
    const st = baseState({ phaseIndex: 1, streakDates: LOGGED });
    await openApp(page, { oswald: true, user: TEST_USER, docs: { [USER_DOC]: st }, localState: st });
    await openView(page, 'account');
    for (const w of [320, 360, 412]) {
      await page.setViewportSize({ width: w, height: 800 });
      if (!(await page.locator('#profile-dialog').count())) await page.locator('#panel-account .profile-card').click();
      await page.waitForTimeout(150);
      const r = await page.locator('#profile-dialog').evaluate((d) => {
        const boxes = [...d.querySelectorAll('.profile-stat')].map((b) => Math.round(b.getBoundingClientRect().width));
        const v = d.querySelector('.profile-stat .fit-month'), box = v.closest('.profile-stat');
        const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        return { boxes, text: v.innerText, fits: v.getBoundingClientRect().width <= room + 0.5 };
      });
      expect(Math.max(...r.boxes) - Math.min(...r.boxes), `${w} px`).toBeLessThanOrEqual(1);
      expect(r.fits, `${w} px: ${r.text}`).toBe(true);
      expect(r.text).toMatch(/^(September|Sep)[\s\u00a0]2026$/);
    }
  });
});
