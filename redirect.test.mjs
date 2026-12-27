import {currentRelease,packageInfo,releasePagePath,releaseSitemap} from './release-info.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import { origin, legacyHost, installer, downloadsEnabled } from './site-config.mjs';

const cfg=JSON.parse(readFileSync('wrangler.jsonc','utf8'));
const paths=[...readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.equal(new Set(paths).size,16);
const served=new Set(cfg.routes.filter(r=>r.custom_domain).map(r=>r.pattern));
assert.deepEqual(served,new Set(['muhtariz.pro','www.muhtariz.pro']));
const env={ASSETS:{fetch:async ()=>new Response('asset')}};
const call=(url,method='GET')=>worker.fetch(new Request(url,{method}),env);
const q='?from=old%20site&v=2';
let count=0;
for (const p of [...paths,'/robots.txt','/sitemap.xml','/download']){
  assert(cfg.assets.run_worker_first.includes(p));
  for(const host of ['http://muhtariz.pro','http://www.muhtariz.pro','https://www.muhtariz.pro']){
    for (const method of ['GET','HEAD']){
      const r=await call(host+p+q,method);
      assert.equal(r.status,301);
      assert.equal(r.headers.get('location'),origin+p+q);
      count++;
    }
  }
  if(p!=='/download')assert.equal(await (await call(origin+p)).text(),'asset');
  if(paths.includes(p)){
    const old=await call('https://'+legacyHost+p+q);
    assert.equal(old.status,301);
    assert.equal(old.headers.get('location'),origin+p+q);
  }
}
for(const p of ['/accounting.html','/pos/','/index.html','/index']){
  const dest=p.startsWith('/index')?'/':p.replace(/\.html$|\/$/,'');
  assert.equal((await call('http://www.muhtariz.pro'+p+q)).headers.get('location'),origin+dest+q);
}
assert.equal(new URL((await call('http://muhtariz.pro//example.org')).headers.get('location')).origin,origin);
for(const p of readdirSync('.').filter(x=>/^google.*\.html$|^yandex_.*\.html$/.test(x))){
  const proof=await call(origin+'/'+p);
  assert.equal(proof.status,200);
  assert.match(await proof.text(),/verification/i);
}
for (const host of ['http://muhtariz.pro','https://www.muhtariz.pro'])assert.equal((await call(host+'/api/support','POST')).status,403);
assert.equal((await call(origin+'/api/support')).status,405);
if(downloadsEnabled)assert.equal((await call(origin+'/download')).headers.get('location'),installer);
const builtSitemap=readFileSync('dist/sitemap.xml','utf8');
assert.equal(builtSitemap,releaseSitemap(readFileSync('sitemap.xml','utf8'),origin));
assert.equal([...builtSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].length,16);
for (const p of ['/', '/almuhtariz-pro',releasePagePath]) {
 const entry=[...builtSitemap.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod><\/url>/g)].find(x=>x[1]===origin+p);
 assert(entry && entry[2]>=currentRelease.date,p+' release lastmod');
}
for (const path of paths) {
  const page=readFileSync('dist/'+(path==='/'?'index':path.slice(1))+'.html','utf8');
  assert(page.includes('rel="canonical" href="'+origin+path+'"'),path+' canonical');
  if(path!==releasePagePath)assert(page.includes('href="'+releasePagePath+'"'),path+' releases link');
  if(path==='/' || path==='/almuhtariz-pro'){
    const app=JSON.parse(page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'].find(x=>x['@type']==='SoftwareApplication');
    assert.equal(app.softwareVersion,currentRelease.version);
    assert.equal(app.dateModified,currentRelease.date);
    assert.equal(app.releaseNotes,origin+releasePagePath);
    if(downloadsEnabled)assert.equal(app.downloadUrl,origin+'/download');
    assert(page.includes(currentRelease.version));
  }
  if(path==='/')assert(page.includes(packageInfo.programSha256));
  if(path===releasePagePath) {
    assert(page.includes(currentRelease.version));
    assert(page.includes('datetime="'+currentRelease.date+'"'));
    assert(!page.includes('noindex'));
  }
  const footer=page.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  for (const url of ['https://www.tiktok.com/@almuhtariz','https://www.instagram.com/almuahtarz.pro/']) {
    assert.equal(footer?.split('href="'+url+'"').length,2,path+' social footer '+url);
    if (path==='/' || path==='/almuhtariz-pro') {
      const graph=JSON.parse(page.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
      assert(graph.find(x=>x['@type']==='SoftwareApplication').sameAs.includes(url),path+' sameAs '+url);
    }
  }
}
const redirect=readFileSync('docs/index.html','utf8');
assert(redirect.includes('content="0; url='+origin+'/"'));
assert(redirect.includes('rel="canonical" href="'+origin+'/"'));
assert.deepEqual(readdirSync('docs').sort(),['.nojekyll','index.html']);
console.log('PASS',count,'redirects, canonical pages, download, support, verification, legacy URL, Pages source');
