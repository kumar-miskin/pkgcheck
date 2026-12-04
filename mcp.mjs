#!/usr/bin/env node
// Minimal zero-dependency MCP server (stdio). Tool: check_packages.
import { createInterface } from 'node:readline';
import { checkAll } from './core.js';
const tool = { name: 'check_packages',
  description: 'Before installing or importing packages from memory, check that npm/PyPI packages exist and are not deprecated, yanked, or major versions behind. Returns NOT FOUND for possibly hallucinated names.',
  inputSchema: { type: 'object', properties: { packages: { type: 'array', items: { type: 'object', properties: {
    ecosystem: { type: 'string', enum: ['npm', 'pypi'] }, name: { type: 'string' }, version: { type: 'string', description: 'optional version or spec, e.g. 1.2.3 or ^1.2' } },
    required: ['ecosystem', 'name'] } } }, required: ['packages'] } };
const send = o => process.stdout.write(JSON.stringify(o) + '\n');
createInterface({ input: process.stdin }).on('line', async line => {
  let m; try { m = JSON.parse(line); } catch { return; }
  const ok = r => send({ jsonrpc: '2.0', id: m.id, result: r });
  if (m.method === 'initialize') return ok({ protocolVersion: m.params?.protocolVersion || '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'pkgcheck', version: '0.1.0' } });
  if (m.method === 'tools/list') return ok({ tools: [tool] });
  if (m.method === 'tools/call' && m.params?.name === 'check_packages') {
    try {
      const deps = (m.params.arguments?.packages || []).slice(0, 50).map(p => ({ eco: p.ecosystem, name: p.name, spec: p.version || '' }));
      const res = await checkAll(deps);
      return ok({ content: [{ type: 'text', text: JSON.stringify(res.map(({ eco, name, current, latest, majorsBehind, flags, error }) => ({ ecosystem: eco, name, current, latest, majorsBehind, flags, error })), null, 1) }] });
    } catch (e) { return ok({ isError: true, content: [{ type: 'text', text: String(e.message) }] }); }
  }
  if (m.id !== undefined) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'unsupported' } });
});
