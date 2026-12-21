import { expect, test } from 'claude-code/testing'

const ROADMAP = JSON.stringify({
  version: 1,
  updated: '2026-12-21',
  stages: [
    { id: 'phase-0', number: 0, name: 'Foundations', status: 'complete', tag: null, goal: null,
      slices: [{ id: '0.1', title: 'Backup of owner data', status: 'done', pr: null }] },
    { id: 'move', number: null, name: 'Move to Claude Code', status: 'current', tag: null, goal: null,
      slices: [
        { id: '10', title: 'Pilot slice', status: 'done', pr: 83 },
        { id: '11', title: 'Roadmap side panel', status: 'in_progress', pr: null },
      ] },
    { id: 'phase-5', number: 5, name: 'Music engine', status: 'planned', tag: null, goal: null, slices: [] },
  ],
})

const PANE = {
  plugin: 'roadmap-panel',
  component: 'Pane',
  requestId: 'shred-roadmap',
  props: {
    title: 'Roadmap',
    isFocused: false,
    bodyColumns: 44,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 40 },
    view: {},
  },
} as const

const engine = (on: any, file: string | undefined) => {
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'roadmap' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('fs.exists', () => ({ value: file !== undefined }))
  on('clock.every', () => ({ value: () => {} }))
  on('fs.read', () => (file === undefined ? { error: 'ENOENT' } : { value: file }))
}

test('draws the phases, the current stage and its slices', async ($, on) => {
  engine(on, ROADMAP)
  await $.session.start({ cwd: 'C:/repo', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /Move to Claude Code/ }))).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /1 of 2 slices done/ }))).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /Roadmap side panel/ }))).toBeDefined()
    expect((await ui.find({ type: 'Text', text: /Goal not written yet/ }))).toBeDefined()
    // A finished phase stays closed until clicked.
    expect(await ui.find({ type: 'Text', text: /Backup of owner data/ })).toBeUndefined()
    await ui.unmount()
  }
})

test('a click on a finished phase lists its slices', async ($, on) => {
  engine(on, ROADMAP)
  await $.session.start({ cwd: 'C:/repo', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.press({ key: 'stage-phase-0' })
  expect(await ui.find({ type: 'Text', text: /Backup of owner data/ })).toBeDefined()
  await ui.unmount()
})

test('a broken file says so and invents nothing', async ($, on) => {
  engine(on, '{ not json')
  await $.session.start({ cwd: 'C:/repo', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /not valid JSON/ })).toBeDefined()
  await ui.unmount()
})
