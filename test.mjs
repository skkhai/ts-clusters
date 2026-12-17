import { tools } from './press.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
const cases = [
  {
    id: 'ts-clusters',
    want: 'TS2322 bad\na.ts:1:2, b.ts:3:1',
    other: 'ok',
    expected: '',
  },
]
for (const [i, t] of tools.entries()) {
  const c = cases[i]
  test(t.id + ' demo', () => assert.equal(t.fn(t.input), c.want))
  test(t.id + ' boundary', () => assert.equal(t.fn(c.other), c.expected))
}
test('browser script parses', () =>
  new Script(
    readFileSync(new URL('./index.html', import.meta.url), 'utf8')
      .split('<script>')[1]
      .split('</script>')[0],
  ))
