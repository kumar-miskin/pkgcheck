#!/usr/bin/env node
// usage: node cli.mjs package.json | requirements.txt   (add --json for machine output)
import { readFileSync } from 'node:fs';
import { parseManifest, checkAll } from './core.js';
const args = process.argv.slice(2), json = args.includes('--json');
const file = args.find(a => !a.startsWith('--'));
if (!file) { console.error('usage: pkgcheck <package.json|requirements.txt> [--json]'); process.exit(2); }
const res = await checkAll(parseManifest(readFileSync(file, 'utf8')));
if (json) console.log(JSON.stringify(res, null, 1));
else for (const x of res) if (x.flags.length || x.error) console.log(`${x.eco}:${x.name} ${x.spec} (latest ${x.latest ?? '?'})\n  - ${[...x.flags, x.error].filter(Boolean).join('\n  - ')}`);
process.exit(res.some(x => x.flags.length) ? 1 : 0);
