#!/usr/bin/env node
// Kessho Studio MCP server: lets Claude Code, Claude Desktop, Cursor or any MCP client build in the open
// Kessho Studio desktop app (add shapes, generators, sketches, node builds, effects, physics, paint, clean,
// screenshot, export…). No dependencies: JSON-RPC 2.0 over stdio, forwarding to the app's local bridge
// (127.0.0.1, token from bridge.json in the app's user-data folder).
//
//   claude mcp add kessho -- node /path/to/kessho-studio/mcp/kessho-mcp.mjs
//
// Env: KESSHO_BRIDGE_FILE = path to bridge.json (default: the Kessho Studio user-data folder).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

const VERSION = '0.10.0';
function bridgeFile() {
  if (process.env.KESSHO_BRIDGE_FILE) return process.env.KESSHO_BRIDGE_FILE;
  const home = os.homedir(); const name = 'Kessho Studio';
  if (process.platform === 'win32') return path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), name, 'bridge.json');
  if (process.platform === 'darwin') return path.join(home, 'Library', 'Application Support', name, 'bridge.json');
  return path.join(process.env.XDG_CONFIG_HOME || path.join(home, '.config'), name, 'bridge.json');
}
function bridge() { try { return JSON.parse(fs.readFileSync(bridgeFile(), 'utf8')); } catch { throw new Error(`Kessho Studio is not running (no ${bridgeFile()}). Open the desktop app, then try again.`); } }
async function req(method, route, body) {
  const b = bridge(); const r = await fetch(`http://127.0.0.1:${b.port}${route}`, { method, headers: { authorization: 'Bearer ' + b.token, 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'bridge error ' + r.status); return j;
}
const out = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');
const reply = (id, result) => out({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => out({ jsonrpc: '2.0', id, error: { code, message } });

async function handle(m) {
  const { id, method, params } = m;
  if (method === 'initialize') return reply(id, { protocolVersion: (params && params.protocolVersion) || '2025-06-18', capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'kessho-studio', version: VERSION }, instructions: 'Kmap: build and edit 2D vector films and 3D scenes in Kessho Studio (metres, y up). Prefer `kessho brief` + `kessho patch` on the film folder for ultra-fast, low-token edits. Over MCP: check open Kmap marks with film_marks (do: "list") first, batch surgical part edits with film_patch (keeps animation intact and respects locked objects), and resolve marks with film_marks (do: "resolve"). For vertical TikTok shorts use format "9:16" / tiktok_pop with words: "tiktok" and film_title looks "badge" / "cut".' });
  if (method === 'notifications/initialized' || method?.startsWith('notifications/')) return;
  if (method === 'ping') return reply(id, {});
  if (method === 'tools/list') { try { const tools = await req('GET', '/tools'); return reply(id, { tools: tools.map((t) => ({ name: t.name, description: t.description, inputSchema: t.input_schema })) }); } catch (e) { return reply(id, { tools: [{ name: 'get_scene', description: 'Kessho Studio is not running: ' + e.message, inputSchema: { type: 'object', properties: {} } }] }); } }
  if (method === 'tools/call') {
    try {
      const r = await req('POST', '/call', { name: params.name, input: params.arguments || {} });
      if (!r.ok) return reply(id, { content: [{ type: 'text', text: r.error }], isError: true });
      const res = r.result || {};
      if (res.image_png_base64) return reply(id, { content: [{ type: 'image', data: res.image_png_base64, mimeType: 'image/png' }, { type: 'text', text: JSON.stringify({ ...res, image_png_base64: undefined }) }] });
      return reply(id, { content: [{ type: 'text', text: JSON.stringify(res) }] });
    } catch (e) { return reply(id, { content: [{ type: 'text', text: e.message }], isError: true }); }
  }
  if (id !== undefined) fail(id, -32601, 'Method not found: ' + method);
}
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => { if (!line.trim()) return; let m; try { m = JSON.parse(line); } catch { return fail(null, -32700, 'Parse error'); } handle(m).catch((e) => m.id !== undefined && fail(m.id, -32603, e.message)); });
