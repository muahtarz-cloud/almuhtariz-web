import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';

const base='https://almuhtariz-web.muahtarz.workers.dev';
const hash=b=>createHash('sha256').update(b).digest('hex').slice(0,20);

// Only offer screens whose original images are actually available in this checkout.
const screens={
  '01-main':'اللوحة الرئيسية لبرنامج المحاسبة',
  '02-01':'شاشة بيانات الشركة والعنوان',
  '03-02':'شاشة ورديات الكاشير',
  '05-04':'شاشة إدارة الأصناف والخدمات',
  '07-06':'شاشة إدارة المشتريات والموردين',
  '10-09':'شاشة القيود المحاسبية',
  '16-15':'شاشة المركز المالي',
  '19-18':'شاشة المحاسب الذكي والمساعد',
  '20-19':'شاشة المحاسب الذكي في المحترز',
  '22-21':'شاشة الفوترة الإلكترونية وتجهيز'
};

export function optimize(html){
  const files=new Map();
  mkdirSync('dist/media',{recursive:true});
  html=html.replace(/data:image\/(png|webp);base64,([A-Za-z0-9+/=]+)/g,(uri,type,body)=>{
    if(!files.has(uri)){
      const bytes=Buffer.from(body,'base64');
      const path='/media/'+hash(bytes)+'.'+type;
      writeFileSync('dist'+path,bytes);
      files.set(uri,base+path);
    }
    return files.get(uri);
  });
  writeFileSync('dist/_headers','/media/*\n  Cache-Control: public, max-age=31536000, immutable\n');
  const images=[...html.matchAll(/<img [^>]*src="([^"]+)"[^>]*alt="([^"]+)"/g)];
  const source=html.match(/var SHOTS=(\[[\s\S]*?\]);/);
  const shots=JSON.parse(source[1]).filter(([id])=>Object.hasOwn(screens,id));
  for(const row of shots){
    const image=images.find(m=>m[2].startsWith(screens[row[0]]));
    if(!image || !image[1].startsWith(base+'/media/'))throw Error('Unavailable screen '+row[0]);
    row[0]=image[1];
  }
  if(new Set(shots.map(row=>row[0])).size!==Object.keys(screens).length)throw Error('Incomplete gallery');
  html=html.replace(source[0],'var SHOTS='+JSON.stringify(shots)+';')
    .replaceAll("assets/gallery/'+s[0]+'.webp","'+s[0]+'")
    .replace("'assets/gallery/'+SHOTS[i][0]+'.webp'","SHOTS[i][0]")
    .replaceAll('23 شاشة',shots.length+' شاشات')
    .replace('الكل (23)','الكل ('+shots.length+')')
    .replace("+'/23</span>","+'/'+SHOTS.length+'</span>")
    .replace("+' / 23)'","+' / '+SHOTS.length+')'")
    .replace('<img id="lb-img"','<img loading="lazy" id="lb-img"');
  if(html.includes('assets/gallery/')||html.includes('data:image/'))throw Error('Stale image reference');
  // Keep the original immutable URLs available to cached pages.
  const labels=[
    ['شعار المحترز','almuhtariz-logo'],['اللوحة الرئيسية','accounting-dashboard'],
    ['شاشة إدارة الأصناف','inventory-items'],['شاشة المحاسب الذكي والمساعد','ai-assistant'],
    ['شاشة إدارة المشتريات','purchases-suppliers'],['شاشة بيانات الشركة','company-address'],
    ['شاشة ورديات','pos-shifts'],['شاشة القيود','journal-entries'],
    ['شاشة المركز المالي','financial-position'],['شاشة المحاسب الذكي في','ai-accountant'],
    ['شاشة الفوترة الإلكترونية','einvoice-setup'],['شاشة اللوحة الرئيسية','application-home']
  ];
  for(const [prefix,label] of labels){
    const src=images.find(m=>m[2].startsWith(prefix))?.[1];
    if(!src?.startsWith(base+'/media/'))throw Error('Missing image '+label);
    const named=src.replace('/media/','/media/'+label+'-');
    writeFileSync('dist'+named.slice(base.length),readFileSync('dist'+src.slice(base.length)));
    html=html.replaceAll(src,named);
  }
  const key=readFileSync('indexnow.txt','utf8').trim();
  if(!/^[a-f0-9]{32}$/.test(key))throw Error('Invalid public IndexNow verification file');
  writeFileSync('dist/'+key+'.txt',key);
  return html;
}