// The Shred Roadmap: roadmap side panel (D193).
// Draws project-docs/ROADMAP.json beside the chat. It only reads that one
// file: no model calls (no tokens), no programs, no file writes, no network.
import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

const PANE = 'shred-roadmap'
const TITLE = 'Roadmap'
const FILE = 'project-docs/ROADMAP.json'
const CHECK_MS = 10_000

// Stage ids the owner opened with a click. Change the tag if the shape changes.
const opened = atom({ plugin: 'roadmap-panel', key: 'open' } as const, [], {
  shape: 'open-1',
})

type SliceStatus = 'done' | 'in_progress' | 'planned'
type Slice = { id: string; title: string; status: SliceStatus; pr: number | null }
type StageStatus = 'complete' | 'current' | 'planned'
type Stage = {
  id: string
  number: number | null
  name: string
  status: StageStatus
  tag: string | null
  goal: string | null
  slices: Slice[]
}
type Roadmap = { updated: string; stages: Stage[] }
type Loaded = { roadmap: Roadmap } | { problem: string }

const text = (v: unknown): string => (typeof v === 'string' ? v : '')

// The file is checked field by field; anything odd is left out, never guessed.
function parse(raw: string): Loaded {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return { problem: `${FILE} is not valid JSON.` }
  }
  const root = data as { updated?: unknown; stages?: unknown }
  if (!Array.isArray(root?.stages)) {
    return { problem: `${FILE} has no list of stages.` }
  }
  const stages: Stage[] = root.stages.map((s: any): Stage => ({
    id: text(s?.id),
    number: typeof s?.number === 'number' ? s.number : null,
    name: text(s?.name),
    status: s?.status === 'complete' || s?.status === 'current' ? s.status : 'planned',
    tag: text(s?.tag) || null,
    goal: text(s?.goal) || null,
    slices: Array.isArray(s?.slices)
      ? s.slices.map((x: any): Slice => ({
          id: text(x?.id),
          title: text(x?.title),
          status:
            x?.status === 'done' || x?.status === 'in_progress' ? x.status : 'planned',
          pr: typeof x?.pr === 'number' ? x.pr : null,
        }))
      : [],
  }))

  return { roadmap: { updated: text(root.updated), stages } }
}

let cwd = ''
let lastSeen = -1

const pathOf = () => `${cwd.replace(/[\\/]+$/, '')}/${FILE}`

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    cwd = e.cwd

    // Only in a folder that has the roadmap file (The Shred Roadmap itself).
    if (!(await $.fs.exists(pathOf()))) {
      return started
    }

    await $.command.register({
      name: 'roadmap',
      description: 'Show the Shred Roadmap panel',
    })
    void $.ui.open({ id: PANE, title: TITLE })

    // Redraw when the file changes: a cheap look at its date, no model call.
    $.clock.every(CHECK_MS, async () => {
      const stat = await $.fs.stat(pathOf()).catch(() => undefined)
      const seen = stat?.mtimeMs ?? 0
      if (seen !== lastSeen) {
        lastSeen = seen
        $.ui.invalidate('ui.render')
      }
    })

    return started
  })

  on('command.run', { command: 'roadmap' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })

    return { text: 'Roadmap panel opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Progress } = $.ui.resolve(e)

    let loaded: Loaded
    try {
      loaded = parse(await $.fs.read(pathOf()))
    } catch {
      loaded = { problem: `${FILE} could not be read.` }
    }
    if ('problem' in loaded) {
      return (
        <Box flexDirection="column">
          <Text color="warning">{loaded.problem}</Text>
        </Box>
      )
    }

    const { stages, updated } = loaded.roadmap
    const numbered = stages.filter(s => s.number !== null)
    const complete = numbered.filter(s => s.status === 'complete').length
    const current = stages.find(s => s.status === 'current')
    const doneOf = (s: Stage) => s.slices.filter(x => x.status === 'done').length

    // Minimised on the desktop: one line, read at a glance.
    if (e.props.placement === 'widget') {
      return (
        <Box flexDirection="column">
          <Text bold>{current ? current.name : 'Roadmap'}</Text>
          {current && current.slices.length > 0 && (
            <Text dimColor>
              {doneOf(current)} of {current.slices.length} slices done
            </Text>
          )}
        </Box>
      )
    }

    const open = new Set(await read($, opened))
    const toggle = (id: string) =>
      update($, opened, list =>
        list.includes(id) ? list.filter(x => x !== id) : [...list, id],
      )

    const mark = (s: SliceStatus) => (s === 'done' ? '✓' : s === 'in_progress' ? '▶' : '○')
    const sliceColor = (s: SliceStatus) =>
      s === 'done' ? 'success' : s === 'in_progress' ? 'suggestion' : undefined

    const sliceList = (s: Stage) => (
      <Box flexDirection="column" paddingLeft={3}>
        {s.slices.map(x => (
          <Text dimColor={x.status === 'planned'}>
            <Text color={sliceColor(x.status)}>{mark(x.status)}</Text> {x.id} {x.title}
            {x.pr !== null && <Text dimColor> · PR #{x.pr}</Text>}
          </Text>
        ))}
      </Box>
    )

    const label = (s: Stage) => (s.number !== null ? `${s.number} ${s.name}` : s.name)

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="column">
          <Progress
            label={`${complete} of ${numbered.length} phases complete`}
            value={complete}
            max={Math.max(1, numbered.length)}
            color="success"
          />
          {updated !== '' && <Text dimColor>Updated {updated}</Text>}
        </Box>

        <Box flexDirection="column">
          {stages.map(s => {
            if (s.status === 'complete') {
              const isOpen = open.has(s.id)
              return (
                <Box flexDirection="column">
                  <Button key={`stage-${s.id}`} plain onPress={() => toggle(s.id)}>
                    <Text color="success">✓</Text> {label(s)}{' '}
                    <Text dimColor>
                      · complete{s.tag ? ` · ${s.tag}` : ''} {isOpen ? '▾' : '▸'}
                    </Text>
                  </Button>
                  {isOpen && sliceList(s)}
                </Box>
              )
            }

            if (s.status === 'current') {
              return (
                <Box
                  flexDirection="column"
                  borderStyle="round"
                  borderColor="suggestion"
                  paddingX={1}
                >
                  <Text bold color="suggestion">
                    ▶ {label(s)}
                  </Text>
                  <Text dimColor>Now</Text>
                  {s.slices.length > 0 && (
                    <Progress
                      label={`${doneOf(s)} of ${s.slices.length} slices done`}
                      value={doneOf(s)}
                      max={s.slices.length}
                      color="suggestion"
                    />
                  )}
                  {sliceList(s)}
                </Box>
              )
            }

            return (
              <Box flexDirection="column">
                <Text>
                  <Text dimColor>○</Text> {label(s)}
                </Text>
                <Box paddingLeft={3}>
                  <Text dimColor>{s.goal ?? 'Goal not written yet'}</Text>
                </Box>
                {s.slices.length > 0 && sliceList(s)}
              </Box>
            )
          })}
        </Box>
      </Box>
    )
  })
}
