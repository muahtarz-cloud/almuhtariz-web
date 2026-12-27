import {origin,downloadsEnabled} from './site-config.mjs';
import {currentRelease,releases,releasePagePath,releasePageCreated,releaseLink} from './release-info.mjs';

const escape = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderReleases(){
  const url=origin+releasePagePath;
  const title='سجل إصدارات المحترز Pro | الإصدار '+currentRelease.version;
  const description='أحدث إصدار رسمي للمحترز Pro هو '+currentRelease.version+' لنظام Windows. تابع سجل التحديثات وتاريخ النشر والمميزات الجديدة.';
  const latest = [releasePageCreated,currentRelease.date].sort().at(-1);
  const data={'@context':'https://schema.org','@type':'WebPage','@id':url+'#page',url,name:title,description,dateModified:latest,inLanguage:'ar-SA',
    about:{'@id':origin+'/#software'},isPartOf:{'@id':origin+'/#website'}};
  const cards=releases.map((item,i)=>`<article class="release"><h2>المحترز Pro <bdi>${escape(item.version)}</bdi> ${i===0?'<span class="current">الإصدار الحالي</span>':''}</h2>
<p>تاريخ النشر: <time datetime="${item.date}">${item.date}</time> · المساعد الذكي: <bdi>${item.ai}</bdi></p>
<ul>${item.notes.map(note=>'<li>'+escape(note)+'</li>').join('')}</ul>
${downloadsEnabled?'<a href="'+escape(releaseLink(item))+'">بيان الإصدار الرسمي على GitHub</a>':''}</article>`).join('');
  return `<!doctype html>
<html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(description)}">
<meta name="robots" content="index,follow"><link rel="canonical" href="${url}">
<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${origin}/guide-logo.png">
<link rel="icon" href="/guide-logo.png"><link rel="stylesheet" href="/product-guides.css">
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
<style>.releases-list{max-width:850px;margin:0 auto;padding:3rem 1rem}.release{background:#162b25;border:1px solid #365d50;border-radius:16px;margin:1.25rem 0;padding:1.5rem}.release h2{font-size:1.35rem}.release li{margin:.6rem 0}.release a{color:#72e0c6}.current{display:inline-block;color:#08110f;background:#72e0c6;padding:.2rem .65rem;border-radius:8px;font-size:.85rem;vertical-align:middle}time{direction:ltr;unicode-bidi:isolate}</style>
</head><body><header><div class="wrap"><a class="brand" href="/"><img src="/guide-logo.png" width="44" height="44" alt="شعار المحترز"><span>المحترز <b>Pro</b></span></a><a class="cta" href="/#download">التنزيل</a></div></header>
<main class="releases-list"><h1>سجل إصدارات المحترز Pro</h1><p>الإصدار الحالي: <bdi>${currentRelease.version}</bdi> لنظام Windows. هذه الصفحة مرجع التحديثات الرسمية الحديثة، ويُتاح تنزيل الإصدار المعتمد من الموقع.</p>
${downloadsEnabled?'<div class="actions"><a class="cta" href="/download">تنزيل الإصدار الحالي</a></div>':''}${cards}
<p>احتفظ بنسخة احتياطية قبل الترقية. قد يعرض Windows تحذير ثقة بسبب شهادة الناشر ذاتية التوقيع.</p></main>
<footer class="wrap"><div class="actions"><a href="/">الموقع الرسمي</a><a href="/#download">التحميل</a><a href="/#support">الدعم الفني</a></div></footer><script type="module" src="/chat.mjs"></script></body></html>`;
}
