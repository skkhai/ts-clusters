const tools = [
  {
    ...{
      id: 'ts-clusters',
      desc: 'Group TypeScript plain diagnostics by error code and keep one message plus source locations.',
      input: 'a.ts(1,2): error TS2322: bad\nb.ts(3,1): error TS2322: wrong',
      group: 'Diagnostics',
    },
    fn: (s) => {
      const g = new Map()
      for (const m of s.matchAll(
        /^(.+)\((\d+),(\d+)\): error (TS\d+): (.+)$/gm,
      )) {
        if (!g.has(m[4])) g.set(m[4], [m[5]])
        g.get(m[4]).push(m[1] + ':' + m[2] + ':' + m[3])
      }
      return [...g]
        .map(([k, [msg, ...loc]]) => k + ' ' + msg + '\n' + loc.join(', '))
        .join('\n')
    },
  },
]

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
export { tools }
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const args = process.argv.slice(2)
    if (args[0] === '--list' || args[0] === '--help') {
      console.log(tools.map((t) => t.id + '  ' + t.desc).join('\n'))
    } else {
      const names =
        tools.length === 1 ? [tools[0].id] : (args.shift() || '').split(',')
      const chain = names.map((n) => tools.find((t) => t.id === n))
      if (chain.includes(undefined) || args.length > 1)
        throw Error('Check arguments with --list')
      let text =
        args[0] === '--demo'
          ? chain[0].input
          : readFileSync(!args.length || args[0] === '-' ? 0 : args[0], 'utf8')
      for (const tool of chain) text = tool.fn(text.replaceAll('\r\n', '\n'))
      process.stdout.write(text + (text.endsWith('\n') || !text ? '' : '\n'))
    }
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
