import {releasePagePath} from './release-info.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {pages as originalPages} from './topics.mjs';
import {aliases,profile} from './identity.mjs';
import {solutions} from './solutions.mjs';
const pages=[...originalPages,...solutions];
import {guides} from './guides.mjs';

import {origin as base} from './site-config.mjs';
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const save=(name,data)=>writeFileSync('dist/'+name,data);
const bySlug=new Map(pages.map(p=>[p.slug,p]));
const link=slug=>`<a href="/${slug}">${esc(bySlug.get(slug).label)}</a>`;
const publicEmail=(name)=>`<a class="public-email" href="mailto:${name}@muhtariz.pro"><bdi>${name}@muhtariz.pro</bdi></a>`;
const css=`
.guide-links{display:flex;flex-wrap:wrap;gap:10px}
.guide-links a{display:inline-block;padding:9px 17px;border:1px solid #365d50;background:#10211d;border-radius:12px;color:#f4efe4;text-decoration:none}
.guide-links a:hover,.guide-links a:focus-visible{border-color:#f0c56b;color:#f0c56b}
#product-guides{border-top:1px solid #234139;padding-block:46px}
#product-guides h2{font-size:1.5rem;color:#f0c56b;margin:0 0 18px}
#product-guides p{max-width:65ch;margin-bottom:18px}
.public-email{color:#f0c56b;text-decoration:underline;text-underline-offset:4px;overflow-wrap:anywhere}
.contact-line{margin-top:12px;line-height:1.8}
.guide-context{display:block;margin-top:12px;color:var(--gold2,#f0c56b);font-weight:650;text-decoration:underline;text-underline-offset:4px}
@media(min-width:961px) and (max-width:1200px){.nav nav{gap:.65rem}.nav nav a{font-size:.9rem}}
`;
const articleCSS=`
*{box-sizing:border-box}body{margin:0;color:#f4efe4;background:#08110f;font:1.1rem/1.95 system-ui,Tahoma,sans-serif}
a{color:#f0c56b;text-underline-offset:5px}a:focus-visible{outline:3px solid #f0c56b;outline-offset:4px}
.wrap{width:min(1140px,91%);margin:auto}header{border-bottom:1px solid #234139}
header .wrap,.brand,.actions{display:flex;align-items:center;gap:14px}header .wrap{justify-content:space-between;padding:14px 0}
.brand{color:#f4efe4;font-weight:800;text-decoration:none;font-size:1.25rem;gap:9px}.brand b,.eyebrow{color:#f0c56b}
.cta{display:inline-block;border-radius:10px;background:#f0c56b;color:#241a05;padding:8px 18px;text-decoration:none;font-weight:750}
.hero{background:radial-gradient(ellipse at 20% 40%,#12473988,transparent 57%);border-bottom:1px solid #234139}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(20px,5vw,64px);align-items:center;padding-block:clamp(32px,6vw,78px)}
.grid>*{min-width:0}h1,h2,h3,p,figure{margin:0}h1{font-size:clamp(1.8rem,3vw,2.75rem);line-height:1.55;margin:14px 0}
p,figcaption{color:#c6d8d1}figure img{width:100%;display:block;border-radius:12px;border:1px solid #366758;box-shadow:0 20px 55px #0004}
figcaption{font-size:.88rem;text-align:center;margin-top:12px}.eyebrow{font-weight:650;font-size:.95rem}
h2{font-size:1.45rem;line-height:1.6;margin-bottom:18px}h3{font-size:1.16rem}
.content{grid-template-columns:1.35fr 1fr;align-items:start}ol{list-style:none;padding:0;counter-reset:n;margin:0}
li{position:relative;padding-inline-start:52px;counter-increment:n}li+li{margin-top:24px}
li:before{content:counter(n);position:absolute;inset-inline-start:0;top:3px;width:34px;text-align:center;line-height:34px;color:#72e0c6;background:#123a30;border-radius:50%;font-weight:800}
aside{background:#10211d;border:1px solid #315347;border-radius:18px;padding:clamp(20px,3vw,34px)}
aside h2{color:#f0c56b}aside h3{margin:22px 0 12px;border-top:1px solid #315347;padding-top:18px}
.practical{padding-block:8px 44px}.practical h2{color:#f0c56b}
.practical-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.practical-grid section{padding:20px;border:1px solid #315347;border-radius:14px;background:#10211d}
.practical-grid h3{margin-bottom:9px}.publisher-note{margin-top:16px;font-size:.9rem}
@media(max-width:810px){.practical-grid{grid-template-columns:1fr}}
#download{border-top:1px solid #234139;padding:32px 0 100px}.actions{flex-wrap:wrap;gap:22px}
@media(max-width:810px){.grid{grid-template-columns:1fr}.brand{font-size:1rem}.brand img{width:34px;height:34px}body{font-size:1rem}.cta{font-size:.95rem;padding:8px 12px}}
`;
const tips={
  "accounting": [
    "لماذا يختلف رصيد اليوم عن كشف الشهر؟",
    "إذا كان رصيد العميل ١٢٠٠ ريال في نهاية مايو وسدّد ٣٠٠ ريال في أول يونيو، فسيبقى كشف مايو عند ١٢٠٠ ريال. مدّد فترة الكشف إلى يوم السداد وابحث عن سند القبض. إذا لم توجد حركات أخرى، يفترض أن يصبح الرصيد ٩٠٠ ريال.",
    "einvoice",
    "شاشة القيود المحاسبية"
  ],
  "einvoice": [
    "كيف أكتشف خطأ وحدة البيع قبل الإصدار؟",
    "طلب العميل علبتين في كل منهما ١٢ قطعة. إذا كان السعر في المسودة للقطعة، قارن الإجمالي بسعر ٢٤ قطعة. وإذا كان السعر للعلبة، فتحقق من اختيار علبتين فقط. راجع الخصم والإجمالي مع طلب العميل قبل إصدار الفاتورة.",
    "inventory",
    "بيانات الشركة والعنوان الوطني"
  ],
  "zatca": [
    "هل المشكلة في الاتصال أم في فاتورة واحدة؟",
    "حدّد آخر فاتورة نجح إرسالها من الجهاز نفسه. إذا تعثر مستند واحد، راجع رسالته وبياناته أولًا. إذا تكررت المشكلة مع عدة مستندات، سجّل وقت أول تعثر وحالة الاتصال. عند طلب المساعدة، أخفِ بيانات العملاء وأي رمز تحقق من نص الخطأ.",
    "einvoice",
    "إعداد الربط مع منصة فاتورة"
  ],
  "pos": [
    "ماذا لو ظهر عجز نقدي يساوي دفعة بالبطاقة؟",
    "إذا نقص الصندوق ٨٠ ريالًا وزاد إجمالي جهاز الشبكة بالمبلغ نفسه، قارن وقت العملية ورقم الإيصال بطريقة الدفع المسجّلة. تأكد من أن تقرير الشبكة يغطي الوردية نفسها، خصوصًا عندما تمتد بعد منتصف الليل.",
    "accounting",
    "ورديات الكاشير ونقاط البيع"
  ],
  "inventory": [
    "متى أعيد عدّ الصنف؟",
    "إذا أحصيت ٤٠ قطعة ثم بعت ثلاثًا قبل استخراج تقرير الرصيد، فقد يعرض التقرير ٣٧ قطعة. قارن توقيت العد بوقت آخر حركة بيع أو استلام. أعد عدّ الصنف في الموقع نفسه إذا بقي الفرق بعد مطابقة الحركات.",
    "pos",
    "الأصناف والخدمات والمخزون"
  ],
  "ai-accountant": [
    "كيف أصوغ سؤالًا يمكنني التحقق من إجابته؟",
    "جرّب أن تسأل «ما الأصناف التي انخفضت مبيعاتها في الأسبوع الثاني مقارنة بالأول من الشهر نفسه؟». اختر صنفًا من الإجابة وقارن كميته وقيمة مبيعاته في الفترتين. افصل أثر المرتجعات والخصومات قبل استنتاج أن الطلب تراجع.",
    "inventory",
    "واجهة المحاسب الذكي"
  ],
  "pricing": [
    "كيف أقيّم البرنامج خلال الشهر المجاني؟",
    "اختر يوم عمل نموذجيًا وجرّبه ببيانات تجريبية. ابدأ بصنف تعرف كميته، وسجّل بيعًا ثم راجع الرصيد وإجمالي المبيعات. قارن الوقت الذي احتجته لإعداد التقرير بطريقتك المعتادة وحدّد ما يحتاجه فريقك من تدريب.",
    "pos",
    "اللوحة الرئيسية لبرنامج المحترز"
  ]
};
// These procedures are drawn from the reviewed public product support guide.
const practical={
  accounting:['chart','transition','financial','banks'],
  einvoice:['new-invoice','sales','quotes','vat'],
  zatca:['zatca-preparation','zatca-onboarding','zatca-queue','zatca-recovery'],
  pos:['pos-admin','pos-sales','pos-connect','printing'],
  inventory:['items','pricing','stock','cost-basis'],
  'ai-accountant':['pulse','profitability','forecast','review'],
  pricing:['company','subscriptions','backup','transition-review']
};
const titles={
  accounting:'برنامج محاسبة للكمبيوتر بدون إنترنت',
  einvoice:'الفوترة الإلكترونية وإصدار الفواتير',
  zatca:'الربط مع هيئة الزكاة ومنصة فاتورة',
  pos:'برنامج نقاط بيع وكاشير للمحلات',
  inventory:'إدارة المخزون والجرد والباركود',
  'ai-accountant':'المحاسب الذكي وتحليل الأرباح',
  pricing:'سعر برنامج محاسبة وتجربة مجانية 30 يومًا'
};
const supportById=new Map(guides.map(g=>[g.id,g]));
const usedIds=Object.values(practical).flat();
if(new Set(usedIds).size!==usedIds.length||usedIds.some(id=>!supportById.has(id)))throw Error('Invalid practical guide selection');
function practicalSection(slug){
  return `<section class="wrap practical" aria-labelledby="practical-title"><h2 id="practical-title">إجراءات عملية من دليل استخدام المحترز</h2><div class="practical-grid">${practical[slug].map(id=>{
    const g=supportById.get(id);
    return `<section><h3>${esc(g.title)}</h3><p>${esc(g.answer)}</p></section>`;
  }).join('')}</div></section>`;
}
// Public YouTube tutorials only; use plain anchors, no third-party scripts or players.
const tutorials={
  accounting:[
    ['الدرس 2: العملاء والموردون ومستويات الأسعار','3AlCOBE7A6k'],
    ['الدرس 4: قراءة التقارير المالية والسيولة','HbT2WBqT54M'],
    ['الدرس 5: دفتر الأستاذ وتغيّر رصيد الصندوق','y79mWqztGFA'],
    ['الدرس 6: الإقفال المحاسبي الشهري','8gWLVq-_1Zs']
  ],
  'ai-accountant':[['الدرس 4: قراءة التقارير المالية والسيولة','HbT2WBqT54M']],
  inventory:[['الدرس 3: بطاقة الصنف وأول فاتورة شراء','6P3jrL4fNZ8']],
  zatca:[['الدرس 1: الربط مع الهيئة في ثلاث خطوات','KS5FJp23z6Q']],
  einvoice:[['الدرس 1: الربط مع الهيئة في ثلاث خطوات','KS5FJp23z6Q']]
};
function tutorialSection(slug){
  const videos=tutorials[slug];
  if(!videos?.length)return '';
  return `<section class="wrap practical" aria-labelledby="tutorial-title"><h2 id="tutorial-title">شروحات بالفيديو</h2><nav class="guide-links" aria-label="شروحات المحترز Pro على يوتيوب">${videos.map(([label,id])=>`<a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${esc(label)} (يوتيوب)</a>`).join('')}</nav></section>`;
}
const videoStyle = `<style>
.clip{position:relative;display:grid;place-items:center;aspect-ratio:16/9;overflow:hidden;border:1px solid #547765;border-radius:16px;background:#07120e;box-shadow:0 20px 55px #0004}
.clip img,.clip iframe{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border:0;border-radius:0}
a.clip{aspect-ratio:auto;text-decoration:none;padding-bottom:12px;gap:12px;background:#10211d}a.clip img{position:static;aspect-ratio:16/9;height:auto;box-shadow:none}.clip span{display:flex;align-items:center;gap:.55em;background:#10211df5;border:1px solid #f0c56b;border-radius:99px;color:#fff;padding:6px 18px;font-size:1rem;font-weight:700}
.clip span:before{content:"";border-block:7px solid transparent;border-left:12px solid #f0c56b}
.clip:hover span,.clip:focus-visible span{background:#205646}
</style>`;
function videoFigure({id,name}){
  const url='https://www.youtube.com/watch?v='+id;
  return `<figure><a class="clip" data-video="${id}" href="${url}" aria-label="تشغيل الفيديو: ${esc(name)}"><img src="/${id}.jpg" width="480" height="360" alt="${esc(name)}"><span>شاهد الشرح العملي</span></a><figcaption>شرح من قناة المحترز Pro · <a href="${url}" target="_blank" rel="noopener noreferrer">افتح الفيديو على YouTube</a></figcaption><script type="module" src="/tutorial-player.mjs"></script></figure>`;
}
const cases = {
  'ai-accountant': [
    'هل يستحق عرض الخصم أن يتكرّر؟',
    'جرّب أن تسأل المحاسب الذكي «قارن مجمل ربح الصنف في أسبوع العرض بالأسبوع السابق، وافصل أثر السعر عن أثر الكمية». اختر الصنف نفسه والفرع نفسه، واستبعد الضريبة من المقارنة.',
    'في مثال افتراضي، بعت 100 قطعة بسعر 20 ريالًا وتكلفة 12 ريالًا للقطعة. مجمل الربح 800 ريال. عند تخفيض السعر إلى 17 ريالًا وبيع 140 قطعة ارتفعت المبيعات من 2,000 إلى 2,380 ريالًا، لكن مجمل الربح انخفض إلى 700 ريال.',
    'للوصول إلى 800 ريال بالسعر المخفّض تحتاج إلى بيع 160 قطعة عند ثبات التكلفة. راجع المرتجعات وصافي الكمية وتكلفة البيع في التقارير قبل تكرار العرض.',
    'shop-accounting','wholesale-retail'
  ],
  pos: [
    'كيف تختبر باركود الحبة والعبوة قبل فتح الكاشير؟',
    'لنفترض أن المتجر يبيع زجاجة الماء بريالين وعبوة من 6 زجاجات بعشرة ريالات. عند تجهيز الصنف، ابدأ بسلة تجريبية فارغة وامسح باركود العبوة مرة واحدة. راجع اسم الصنف والوحدة والسعر الظاهر قبل تحصيل أي مبلغ.',
    'أضف زجاجتين منفردتين. إذا كانت الأسعار نهائية ولا توجد خصومات إضافية، فالمتوقع 14 ريالًا مقابل 8 زجاجات. ظهور 16 ريالًا قد يعني أن الكاشير احتسب العبوة بسعر ست حبات منفردة.',
    'إذا ظهر فرق، راجع الباركود المرتبط بكل وحدة ومستوى السعر المستخدم. أفرغ سلة الاختبار قبل خدمة العميل. وعند أول بيع فعلي طابق الكمية المباعة مع حركة الصنف في المستودع.',
    'wholesale-retail','shop-accounting'
  ],
  accounting: [
    'لماذا يبقى للعميل رصيد بعد السداد؟',
    'في مثال لحساب عميل، بدأ الشهر برصيد مستحق قدره 300 ريال. اشترى بالأجل بمبلغ 900 ريال وسدّد 700 ريال. يبقى عليه 500 ريال، منها جزء من رصيد الفترة السابقة.',
    'اعرض كشف الحساب من بداية الشهر، وقارن رصيد الافتتاح بالفترة السابقة. طابق رقم سند القبض وتاريخه واسم العميل قبل تسجيل أي مبلغ إضافي.',
    'sales-purchases','small-business'
  ],
  einvoice: [
    'كيف تتحقق من سعر الوحدة قبل إصدار الفاتورة؟',
    'طلب عميل صندوقين، وفي كل صندوق 12 قطعة. إذا كان سعر الصندوق المتفق عليه 90 ريالًا، فإجمالي البضاعة قبل أي خصم أو ضريبة هو 180 ريالًا. راجع وحدة البيع عند قراءة الباركود.',
    'عند ظهور 24 قطعة في المعاينة، تحقّق من أن السعر المعروض للقطعة يعادل 7.50 ريال في هذا المثال. راجع الإجمالي وبيانات المشتري قبل الإصدار حتى لا يتكرر احتساب سعر الصندوق لكل قطعة.',
    'wholesale-retail','sales-purchases'
  ],
  zatca: [
    'ما الذي تراجعه عند عودة الاتصال؟',
    'افترض أنك أنهيت ثلاث فواتير أثناء اضطراب الشبكة. دوّن أرقامها وأوقات إصدارها، ثم افتح متابعة الفوترة بعد عودة الاتصال وابحث عن حالة كل مستند على حدة.',
    'إذا ظهرت نتيجة لفاتورتين وبقيت الثالثة قيد الانتظار، فتابع المستند الثالث من سجله الأصلي. تجنّب إعادة إنشاء البيع أو تكرار الربط. إذا استمر التعثر، احتفظ بنص الرسالة ورقم المستند للدعم من دون مشاركة رمز الربط.',
    'local-accounting','windows-accounting'
  ],
  inventory: [
    'كيف تطابق الجرد عند الشراء بالكرتون والبيع بالقطعة؟',
    'استلمت 5 كراتين في كل منها 12 قطعة، وبعت 17 قطعة. مع رصيد افتتاحي صفري ودون حركات أخرى، يجب أن تجد 43 قطعة، أي 3 كراتين كاملة و7 قطع منفردة.',
    'إذا وجدت 31 قطعة فقط، فالفرق يساوي كرتونًا كاملًا. راجع معامل التحويل في بطاقة الصنف ومستودع الاستلام وأي تحويل إلى فرع آخر قبل تسوية الجرد.',
    'wholesale-retail','shop-accounting'
  ],
  pricing: [
    'كيف تعرف أن البرنامج يناسب منشأتك خلال التجربة؟',
    'اختر دورة بيع صغيرة ببيانات تجريبية. أضف صنفًا، وسجّل استلام كمية منه، ثم نفّذ بيعًا وتحقق من الرصيد ومجمل الربح. قارن الوقت الذي استغرقته بالوقت المعتاد في منشأتك.',
    'قبل اختيار الاشتراك، اختبر صلاحيات الموظفين على أجهزتك وتأكد من معرفة المسؤول بمكان النسخة الاحتياطية. دوّن أي أسئلة عن التجديد أو نقل الجهاز واطرحها على الدعم قبل الشراء.',
    'windows-accounting','small-business','local-accounting'
  ]
};

function caseStudy(slug){
  if(!Object.hasOwn(cases,slug))return '';
  const [heading,...items]=cases[slug];
  const firstLink=items.findIndex(item=>bySlug.has(item));
  if(firstLink<1)throw Error('Missing case links '+slug);
  return `<section class="wrap practical" aria-labelledby="case-title"><h2 id="case-title">${esc(heading)}</h2>
<div style="max-width:75ch">${items.slice(0,firstLink).map(t=>`<p>${esc(t)}</p>`).join('')}</div>
<nav aria-label="دروس مرتبطة بالمثال" class="guide-links">${items.slice(firstLink).map(link).join('')}</nav></section>`;
}

function render(p){
  const [question,answer,next,alt]=tips[p.slug] ?? [p.question,p.answer,p.related[0],p.alt];
  const url=base+'/'+p.slug;
  const title=(titles[p.slug] ?? p.title)+' | المحترز Pro';
  const data={'@context':'https://schema.org','@type':'WebPage',url,name:p.title,description:p.intro,inLanguage:'ar-SA',
    image:url+'.webp',publisher:{'@type':'Organization','@id':base+'/#publisher',name:'شركة المحترز للمقاولات العامة',url:base+'/#about'},isPartOf:{'@type':'WebSite',name:'المحترز Pro',url:base+'/'}};
  if(p.video){
    data.about={'@id':base+'/#software'};
    data.isPartOf['@id']=base+'/#website';
    const {id,name,uploadDate}=p.video;
    if(!/^[\w-]{11}$/.test(id)||!name||!Number.isFinite(Date.parse(uploadDate)))throw Error('Invalid video');
    save(id+'.jpg',readFileSync(id+'.jpg'));
    save('tutorial-player.mjs',readFileSync('tutorial-player.mjs'));
    data.video={'@type':'VideoObject',name,description:p.intro,uploadDate,
      thumbnailUrl:base+'/'+id+'.jpg',embedUrl:'https://www.youtube-nocookie.com/embed/'+id,
      url:'https://www.youtube.com/watch?v='+id,inLanguage:'ar'};
  }
  return `<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow">
<title>${esc(title)}</title><meta name="description" content="${esc(p.intro)}">
<link rel="canonical" href="${url}"><link rel="icon" href="/guide-logo.png">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}">
<meta property="og:url" content="${url}"><meta property="og:description" content="${esc(p.intro)}">
<meta property="og:image" content="${url}.webp">
<script type="application/ld+json">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>
<link rel="stylesheet" href="/product-guides.css">${p.video?videoStyle:""}</head><body>
<header><div class="wrap"><a class="brand" href="/"><img src="/guide-logo.png" width="44" height="44" alt="شعار المحترز"><span>المحترز <b>Pro</b></span></a><a href="/#download" class="cta">تنزيل البرنامج</a></div></header>
<main><article><div class="hero"><div class="wrap grid">
<div><a class="eyebrow" href="/#product-guides">أدلة المحترز</a> · ${esc(p.label)}
<h1>${esc(p.title)}</h1><p>${esc(p.intro)}</p></div>
${p.video?videoFigure(p.video):`<figure><a href="/${p.slug}.webp"><img src="/${p.slug}.webp" alt="${esc(alt)} في المحترز Pro"></a><figcaption>اضغط على الصورة لعرض الشاشة بالحجم الكامل</figcaption></figure>`}
</div></div>
<div class="wrap grid content"><section><h2>${p.heading ?? (p.slug==='pricing'?'اختيار الاشتراك':'خطوات العمل في المحترز')}</h2><ol>
${p.steps.map(([h,t])=>`<li><h3>${esc(h)}</h3><p>${esc(t)}</p></li>`).join('\n')}</ol>
<h2 style="margin-top:2rem">${esc(question)}</h2><p>${esc(answer)}</p>
<p>للمتابعة، راجع دليل ${link(next)}.</p></section>
<aside><h2>${esc(p.example[0])}</h2><p>${esc(p.example[1])}</p>
<h3>أدلة ذات صلة</h3><nav class="guide-links" aria-label="أدلة ذات صلة">${p.related.filter(slug=>slug!==next).map(link).join('')}</nav></aside>
</div>
${caseStudy(p.slug)}${practical[p.slug]?practicalSection(p.slug):''}${tutorialSection(p.slug)}
${p.video?`<p class="wrap"><a href="${profile}">المحترز للمحاسبة · <bdi lang="en">Almuhtariz Pro</bdi> — خصائص البرنامج وروابطه الرسمية</a></p>`:''}</article></main>
<footer class="wrap" id="download"><h2>جرّب المحترز على ويندوز</h2><div class="actions"><a class="cta" href="/#download">الانتقال إلى التنزيل</a><a href="/#support">الدعم الفني</a><a href="/">الرئيسية</a></div><p class="contact-line">الدعم الفني: ${publicEmail('support')}</p>${p.slug==='pricing'?'<p class="contact-line">الخدمات والمبيعات: '+publicEmail('services')+'</p>':''}<p class="publisher-note">دليل استخدام المحترز Pro من <a href="/#about">شركة المحترز للمقاولات العامة</a>.</p></footer>
<script type="module" src="/chat.mjs"></script></body></html>`;
}

export function addGuides(html){
  const title='برنامج محاسبة سعودي ونقاط بيع وفوترة إلكترونية | المحترز Pro';
  const description='برنامج محاسبة سعودي للكمبيوتر يضم نقاط البيع والكاشير والمخزون والفوترة الإلكترونية. جرّب المحترز Pro مجانًا 30 يومًا، ثم 60 ريالًا شهريًا شاملة الضريبة.';
  html=html.replace(/<meta name="keywords"[^>]*>/,'')
    .replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
    .replace(/(<meta (?:property|name)="(?:og:|twitter:)?(title|description)" content=")[^"]*"/g,
      (_,start,key)=>start+(key==='title'?title:description)+'"')
    .replace(/<div class="hero-brand">(.*?)<\/div>\s*<h1>.*?<\/h1>/,
      '<h1><span class="hero-brand">$1</span> برنامج محاسبة <span class="g">وفوترة إلكترونية</span> للمنشآت السعودية</h1>');
  if(html.includes('name="keywords"')||!html.includes('<h1><span class="hero-brand">'))throw Error('Unexpected homepage markup');
  const urls=[base+'/',...pages.map(p=>base+'/'+p.slug),base+profile,base+releasePagePath];
  const sitemap=readFileSync('sitemap.xml','utf8');
  const listed=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  if(bySlug.size!==pages.length || listed.length!==urls.length || !urls.every(url=>listed.includes(url)))throw Error('Sitemap mismatch');
  const images=[...html.matchAll(/<img [^>]*src="data:image\/(png|webp);base64,([^"]+)"[^>]*alt="([^"]+)"[^>]*>/g)];
  function image(prefix,file,type){
    const match=images.find(m=>m[3].startsWith(prefix)&&m[1]===type);
    if(!match)throw Error('Missing product image: '+prefix);
    save(file,Buffer.from(match[2],'base64'));
  }
  image('شعار المحترز الرسمي','guide-logo.png','png');
  save('product-guides.css',css+articleCSS);
  for(const p of pages){
    if(!/^[a-z-]+$/.test(p.slug))throw Error('Invalid slug');
    image(p.image,p.slug+'.webp','webp');
    save(p.slug+'.html',render(p));
  }
  const directory=`<section id="product-guides"><div class="wrap"><h2>أدلة استخدام المحترز Pro</h2><p><a class="guide-context" href="${profile}">المحترز للمحاسبة · <bdi lang="en">Almuhtariz Pro</bdi> — خصائص البرنامج وروابطه الرسمية</a></p><p>اختر موضوعًا للتعرّف على طريقة العمل داخل البرنامج، مع أمثلة وإجراءات مراجعة وشاشات من المحترز.</p><nav class="guide-links" aria-label="أدلة استخدام البرنامج">${originalPages.map(p=>link(p.slug)).join('')}</nav><h2 style="margin-top:2rem">حلول المحترز حسب نشاطك</h2><nav class="guide-links" aria-label="حلول المحترز حسب نشاطك">${solutions.map(p=>link(p.slug)).join('')}</nav></div></section>`;
  const menuLink='<a href="#product-guides">الأدلة</a>';
  html=html.replace(/(<nav id="menu"[^>]*>[\s\S]*?)(<a href="#support">)/, (_,start,end)=>start+menuLink+'\n      '+end)
    .replace(/(<nav aria-label="روابط أسفل الصفحة"[^>]*>)/,'$1'+menuLink);
  const contextualLinks={
    'مبيعات ونقاط بيع':'pos','مخزون وباركود':'inventory','محاسبة وقيود':'accounting',
    'فوترة إلكترونية':'einvoice','مساعد ذكي عربي':'ai-accountant'
  };
  for(const [heading,slug] of Object.entries(contextualLinks)){
    const pattern=new RegExp('(<h3>'+heading+'</h3><p>[^<]*</p>)(</article>)');
    const anchor=link(slug).replace('<a ','<a class="guide-context" ');
    if(!pattern.test(html))throw Error('Missing feature: '+heading);
    html=html.replace(pattern,(_,start,end)=>start+anchor+end);
  }
  if(!html.includes('<section id="tour">')||html.split(menuLink).length!==3)throw Error('Unexpected navigation markup');
  if(!html.includes('</main>')||!html.includes('</head>'))throw Error('Missing guide insertion points');
  // Add only the verified public contact aliases, keeping support workflows intact.
  function appendContact(heading, contact){
    const pattern=new RegExp('(<h3>'+heading+'</h3>\\s*<p>[\\s\\S]*?</p>)(</article>)');
    if(!pattern.test(html))throw Error('Missing contact card: '+heading);
    html=html.replace(pattern,(_,start,end)=>start+contact+end);
  }
  appendContact('الدعم الفني على مدار الساعة',`<p class="contact-line">البريد الإلكتروني للدعم الفني: ${publicEmail('support')}</p>`);
  appendContact('الشركة المنتجة',`<p class="contact-line">الخدمات والمبيعات: ${publicEmail('services')}</p>`);
  const priceCTA='<a class="btn btn-green btn-xl" href="#download">جرّب مجانًا لمدة 30 يومًا</a>';
  if(html.split(priceCTA).length!==2)throw Error('Missing pricing contact insertion point');
  html=html.replace(priceCTA,priceCTA+`<a class="btn btn-ghost btn-xl" href="https://tawk.to/chat/6b2e81f3364958443893eab3/1kamqn8q0?layout=modern" rel="noreferrer">استفسارات الخدمات والمبيعات</a>`);
  const website={'@context':'https://schema.org','@type':'WebSite',url:base+'/',
    name:'المحترز Pro',alternateName:aliases,inLanguage:'ar-SA',
    '@id':base+'/#website',publisher:{'@id':base+'/#publisher'},about:{'@id':base+'/#software'}};
  const identity='<script type="application/ld+json">'+JSON.stringify(website)+'</script>';
  return html.replace('</head>',identity+'<style>'+css+'</style></head>').replace('<section id="tour">',directory+'\n<section id="tour">');
}
