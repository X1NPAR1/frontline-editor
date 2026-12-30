/** For helpers that start a program and talk to it over its input and output (Claude Desktop): passes every line on to the editor that is open.
 *  Started with the program of the editor itself, as plain Node; the key stays in the data folder and is not written into the settings of the helper. */
import fs from 'node:fs'
import readline from 'node:readline'
import { toolList } from '../core/ailist.ts'
const f = process.argv[2] ?? '', say = (o: any) => process.stdout.write(JSON.stringify(o) + '\n')
const SHUT = 'Frontline Editor is not open, or its setting “Artificial intelligence” does not allow a connection. Ask the user to open the program and to choose “May connect” in the settings.'
let open = 0, over = false; const done = () => { if (over && !open) process.exit(0) }
readline.createInterface({ input: process.stdin }).on('line', async l => {
  if (!l.trim()) return; let m: any; try { m = JSON.parse(l) } catch { return } open++
  try { const c = JSON.parse(fs.readFileSync(f, 'utf8')); if (!c.port || !/^[0-9a-f]{20,}$/.test(c.key)) throw 0; const r = await fetch(`http://127.0.0.1:${Number(c.port)}/mcp`, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + c.key }, body: l }); if (r.status !== 202) say(await r.json()) }
  // the helper may have been started first: it learns the tools all the same, and a call says what the user has to do
  catch { const ok = (result: any) => say({ jsonrpc: '2.0', id: m.id, result }); if (m.id === undefined) { /* only a notice */ } else if (m.method === 'initialize') ok({ protocolVersion: m.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'frontline-editor', title: 'Frontline Editor', version: '0' }, instructions: SHUT }); else if (m.method === 'tools/list') ok({ tools: toolList() }); else if (m.method === 'ping') ok({}); else if (m.method === 'tools/call') ok({ content: [{ type: 'text', text: SHUT }], isError: true }); else say({ jsonrpc: '2.0', id: m.id, error: { code: -32000, message: SHUT } }) }
  open--; done()
}).on('close', () => { over = true; done() })
