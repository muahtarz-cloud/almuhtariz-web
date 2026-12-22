import {origin, legacyHost, installer, downloadsEnabled, downloadNotice} from './site-config.mjs';
import {withPublisher} from './publisher.mjs';
import {optimize} from './optimize.mjs';
import {addGuides} from './seo.mjs';
import { appendFileSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const source = readFileSync('index.html','utf8').replaceAll('https://'+legacyHost, origin);
// Keep Bing and Google ownership tags in the initial HTML after verification.
const bing = readFileSync('BingSiteAuth.xml','utf8').match(/<user>([A-Fa-f0-9]{32})<\/user>/)?.[1];
if (!bing || !source.includes('<head>') || source.includes('msvalidate.01')) throw Error('Check Bing site verification');
const html = source.replace('<head>', '<head>' + '<meta property="og:url" content="'+origin+'/">').replaceAll('alt=""', 'alt="شعار المحترز"').replace('<head>', '<head>\n<meta name="google-site-verification" content="Z5mxN34tNZaCpf75dHngQIHsqNKZoMKiU-6I3j7P3rA" />\n<meta name="msvalidate.01" content="'+bing+'" />');
if (!html.includes('id="support"') || !html.includes('id="download"') || !html.includes('</body>')) throw Error('Missing support or download section');
mkdirSync('dist',{recursive:true});
for (const file of ['robots.txt','sitemap.xml','BingSiteAuth.xml','knowledge.mjs','guides.mjs','chat.mjs']) copyFileSync(file,'dist/'+file);
if (!html.includes('href="'+installer+'"')) throw Error('Unexpected installer link; review and update site-config.mjs');
let homepage=withPublisher(optimize(addGuides(html)));
if (!downloadsEnabled) {
  const button = [...homepage.matchAll(/<a class="btn btn-green" href="([^"]+)">([^<]+)<\/a>/g)].filter(match=>match[1]===installer);
  if (button.length!==1) throw Error('Unexpected installer CTA');
  homepage=homepage.replace(button[0][0], '<span class="btn btn-green" aria-disabled="true">التنزيل غير متاح مؤقتًا</span><p class="dl-soon" role="status">'+downloadNotice+'</p>');
}
writeFileSync('dist/index.html',homepage.replaceAll(installer,origin+'/download').replace('</body>', '<script type="module" src="/chat.mjs"></script>\n</body>'));
copyFileSync('BingSiteAuth.xml','dist/BingSiteAuth');
appendFileSync('dist/_headers','/BingSiteAuth\n  Content-Type: application/xml; charset=utf-8\n');
const extraProof = '82a4a8a37a3c4d50a71db0fee6d653e5';
for (const suffix of ['', '.txt']) copyFileSync(extraProof+'.txt','dist/'+extraProof+suffix);
appendFileSync('dist/_headers','/'+extraProof+'\n  Content-Type: text/plain; charset=utf-8\n');
