import {currentRelease,releasePagePath} from './release-info.mjs';
import {origin} from './site-config.mjs';
import {solutions} from './solutions.mjs';

export const aliases=['Almuhtariz Pro','المحترز للمحاسبة'];
export const profile='/almuhtariz-pro';
const channel='https://www.youtube.com/@almuhtariz';
const blog='https://muhtarizpro.blogspot.com/';
const intro='https://go.muhtariz.pro/';
const socials = [
  {name:'تيك توك', url:'https://www.tiktok.com/@almuhtariz', icon:'<path fill="currentColor" d="M14 2h3a5 5 0 0 0 5 5v3.4a8.4 8.4 0 0 1-5-1.65V16a6.5 6.5 0 1 1-7.5-6.42v3.52A3.1 3.1 0 1 0 13.6 16V2Z"/>'},
  {name:'إنستغرام', url:'https://www.instagram.com/almuahtarz.pro/', icon:'<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/>'}
];
export const sources=[channel,blog,intro,...socials.map(item=>item.url)];

export const socialFooter = `<nav class="pro-social" aria-label="حسابات المحترز Pro الرسمية">
  <strong>تابع المحترز Pro</strong>
  ${socials.map(({name,url,icon})=>`<a href="${url}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>${name}</a>`).join('')}
</nav>`;

export const socialStyle = `<style>
.pro-social{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.25rem 1.25rem;margin:1.5rem auto 0;padding:1rem;border-top:1px solid #365d50}
.pro-social a{display:inline-flex;align-items:center;gap:.5rem;min-height:44px;color:#f0c56b;font-weight:700;text-decoration:none}
.pro-social a:hover,.pro-social a:focus-visible{text-decoration:underline;text-underline-offset:.3em}
</style>`;

export function renderProfile(home){
  const url=origin+profile;
  const graph=JSON.parse(home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
  const app=graph.find(x=>x['@type']==='SoftwareApplication');
  const publisher=graph.find(x=>x['@type']==='Organization');
  const title='المحترز للمحاسبة | Almuhtariz Pro لنظام Windows';
  const description='تعرّف على المحترز Pro للمحاسبة والفوترة الإلكترونية ونقاط البيع على ويندوز. تجد هنا الموقع الرسمي وأدلة الاستخدام والمدونة وقناة الشرح على يوتيوب.';
  const page={'@type':'AboutPage','@id':url+'#page',url,name:title,description,inLanguage:'ar-SA',
    isPartOf:{'@id':origin+'/#website'},mainEntity:{'@id':app['@id']},publisher:{'@id':publisher['@id']}};
  const data={'@context':'https://schema.org','@graph':[page,app,publisher]};
  const links=[
    [origin+'/','الموقع الرسمي','muhtariz.pro'],[channel,'قناة الشروحات على يوتيوب','@almuhtariz'],
    [blog,'مدونة المحترز للمحاسبة','muhtarizpro.blogspot.com'],[intro,'صفحة التعريف المختصرة','go.muhtariz.pro']
  ];
  return `<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<meta name="robots" content="index,follow"><link rel="canonical" href="${url}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}">
<meta property="og:image" content="${origin}/pricing.webp"><link rel="icon" href="/guide-logo.png">
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
<link rel="stylesheet" href="/product-guides.css">
<style>
h1 bdi{display:block;text-align:right;font-size:.64em;color:#f0c56b;margin-top:.45em}
.hero .actions{margin-top:1.25rem}
.directory{padding-block:2.2rem;border-top:1px solid #254238}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(235px,100%),1fr));gap:14px}
.cards a{display:block;padding:18px;border:1px solid #365d50;border-radius:15px;background:#10211d;text-decoration:none;color:#fff;font-weight:bold}
.cards a:hover,.cards a:focus-visible{border-color:#f0c56b}
.cards bdi{display:block;color:#72e0c6;font-size:.9rem;font-weight:400;overflow-wrap:anywhere;margin-top:.5em;text-align:right}
.features{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(310px,100%),1fr));gap:24px}
.features p{margin-bottom:0}
</style></head><body>
<header><div class="wrap"><a class="brand" href="/"><img src="/guide-logo.png" width="44" height="44" alt=""><span>المحترز <b>Pro</b></span></a><a class="cta" href="/#download">تنزيل البرنامج</a></div></header>
<main><div class="hero"><div class="wrap grid">
<div><a href="#official" class="eyebrow">الروابط الرسمية ↓</a>
<h1>المحترز للمحاسبة <bdi lang="en" dir="ltr">Almuhtariz Pro</bdi></h1>
<p>المحترز Pro برنامج محاسبة عربي للمنشآت السعودية يعمل على أجهزة ويندوز (Windows). يجمع الفواتير والمخزون والحسابات في برنامج واحد، ويحفظ بيانات المنشأة محليًا على جهازك.</p>
<p>الإصدار الحالي: <bdi>${currentRelease.version}</bdi> · <a href="${releasePagePath}">سجل الإصدارات</a>.</p>
<p>تطوّره وتنشره <a href="/#about">${publisher.name}</a>.</p>
<div class="actions"><a class="cta" href="/windows-accounting">دليل التثبيت على ويندوز</a><a href="/pricing">الأسعار والتجربة</a></div></div>
<figure><a href="/pricing.webp"><img src="/pricing.webp" alt="شاشة الترحيب في برنامج المحترز Pro للمحاسبة"></a><figcaption>اضغط لعرض شاشة البرنامج بالحجم الكامل</figcaption></figure>
</div></div>
<section class="wrap directory" id="official"><h2>روابط المحترز Pro الرسمية</h2>
<nav class="cards" aria-label="الموقع والمدونة والقناة">${links.map(([href,name,host])=>`<a href="${href}">${name}<bdi dir="ltr">${host}</bdi></a>`).join('')}</nav></section>
<section class="wrap directory"><h2>كيف تستخدم المحترز في عملك اليومي؟</h2>
<div class="features">
<div><h3><a href="/inventory">المشتريات والمخزون</a></h3><p>سجّل فاتورة المورد وحدّد مستودع الاستلام. بعد الترحيل، راجع حركة الصنف ورصيده قبل طلب كمية جديدة.</p></div>
<div><h3><a href="/pos">المبيعات ونقاط البيع</a></h3><p>اقرأ الباركود في شاشة الكاشير، وتحقّق من الكمية وسعر الوحدة ثم اختر طريقة الدفع. راجع <a href="/einvoice">الفوترة الإلكترونية</a> ودليل <a href="/zatca">الربط مع منصة فاتورة</a>.</p></div>
<div><h3><a href="/accounting">الحسابات والتقارير</a></h3><p>تتبّع أثر الفواتير في دفتر الأستاذ وراجع أرصدة الحسابات في ميزان المراجعة. تعرّف أيضًا على <a href="/ai-accountant">المحاسب الذكي بالعربية</a>.</p></div>
</div></section>
<section class="wrap directory"><h2>أدلة عملية بالفيديو</h2><nav class="guide-links" aria-label="أدلة بالفيديو">${solutions.map(p=>`<a href="/${p.slug}">${p.title}</a>`).join('')}</nav></section></main>
<footer class="wrap"><div class="actions"><a href="/">الموقع الرسمي للمحترز Pro</a><a href="/#support">الدعم الفني</a><a href="/#download">تنزيل البرنامج</a></div></footer>
<script type="module" src="/chat.mjs"></script></body></html>`;
}
