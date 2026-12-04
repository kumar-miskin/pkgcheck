import { parseManifest, checkAll } from './core.js';
const pj = JSON.stringify({dependencies:{react:"^16.8.0","request":"2.88.2","left-pad":"1.3.0","reactt-fake-zzq":"1.0.0","@babel/core":"^7.0.0"}});
const rq = "requests==2.0.0\nnumpy>=1.20\nthisdoesnotexist-zzqq==1.0\npydantic==1.10.0 # old\n";
for (const t of [pj, rq]) {
  const r = await checkAll(parseManifest(t));
  for (const x of r) console.log(x.eco, x.name, x.spec, '->', x.latest, x.majorsBehind, x.flags.join(' | '), x.error||'');
}
