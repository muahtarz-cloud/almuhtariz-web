import {optimize} from './optimize.mjs';
import {addGuides} from './seo.mjs';
import { appendFileSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';

const html = readFileSync('index.html','utf8');
if (!html.includes('id="support"') || !html.includes('id="download"') || !html.includes('</body>')) throw Error('Missing support or download section');
mkdirSync('dist',{recursive:true});
for (const file of ['robots.txt','sitemap.xml','BingSiteAuth.xml','knowledge.mjs','guides.mjs','chat.mjs']) copyFileSync(file,'dist/'+file);
writeFileSync('dist/index.html',optimize(addGuides(html)).replace('</body>', '<script type="module" src="/chat.mjs"></script>\n</body>'));
copyFileSync('BingSiteAuth.xml','dist/BingSiteAuth');
appendFileSync('dist/_headers','/BingSiteAuth\n  Content-Type: application/xml; charset=utf-8\n');
