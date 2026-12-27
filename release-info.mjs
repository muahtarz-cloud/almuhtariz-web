// Only approved public releases. Update the latest entry and verified package
// metadata together; never select a private QA build or an unapproved tag.
export const releases = [
  {version:'2.10.38', ai:'1.1.0', date:'2026-12-26',
    notes:['تحسين شاشة نقطة البيع وإدخال الأصناف باللمس والباركود.','تحسين تسوية الوردية وتسريع إصدار الفواتير.','درج النقد اختياري؛ المساعد الذكي 1.1.0 وملف البدء دون تغيير.']},
  {version:'2.10.37', ai:'1.1.0', date:'2026-12-24',
    notes:['إظهار شاشة التجهيز وإعادة فحص جاهزية الخدمة المحلية بعد التفعيل.','تجهيز مكونات الفوترة من الحزمة المدمجة واستئناف خطوات الربط المكتملة.']},
  {version:'0.10.37', ai:'1.1.0', date:'2026-12-23',
    notes:['تجهيز مكونات الفوترة من الحزمة المدمجة والتحقق من سلامتها.','إرشادات رمز التحقق وحفظ تقدم الربط مع الهيئة.']},
];
export const currentRelease = releases[0];
export const releasePagePath = '/releases';
export const releasePageCreated = '2026-12-27';
export const downloadRepo = 'https://github.com/blomunited11-dot/almuhtariz-downloads';
export const releaseTag = item => 'windows-pro-'+item.version+'-ai-'+item.ai;
export const releaseLink = item => downloadRepo+'/releases/tag/'+releaseTag(item);
export const installerURL = downloadRepo+'/releases/download/'+releaseTag(currentRelease)+'/Almuhtariz-Installer.exe';
// Verified from the current public release and the official site metadata.
export const packageInfo = {
  version:'2.10.38', bootstrapBytes:42648, programBytes:365352720,
  programSha256:'403C9BE5511E881EE3842378FF8A1C56668005D218EA443AC991AAFB1AA5595E'
};
if(packageInfo.version!==currentRelease.version)throw Error('Review package bytes and SHA-256 for the approved release');
if(!/^[A-Fa-f0-9]{64}$/.test(packageInfo.programSha256))throw Error('Invalid program SHA-256');
export function updateReleaseFacts(html){
  const set = (pattern,value) => {
    if(!pattern.test(html))throw Error('Missing release fact: '+pattern);
    pattern.lastIndex=0;
    html=html.replace(pattern,value);
  };
  set(/(<dt>الإصدار الحالي<\/dt><dd class="mono">)[^<]+(<\/dd>)/,(_,a,b)=>a+currentRelease.version+b);
  set(/https:\/\/github\.com\/blomunited11-dot\/almuhtariz-downloads\/releases\/download\/[^/"\s]+\/Almuhtariz-Installer\.exe/g,installerURL);
  set(/\b\d+\.\d+ KiB\b/g,(packageInfo.bootstrapBytes/1024).toFixed(2)+' KiB');
  set(/\b\d+\.\d+ MiB\b/g,(packageInfo.programBytes/1048576).toFixed(2)+' MiB');
  set(/(<dt>بصمة البرنامج الكامل SHA-256<\/dt><dd[^>]*>)[A-Fa-f0-9]{64}(<\/dd>)/,(_,a,b)=>a+packageInfo.programSha256+b);
  return html;
}
// Keep editorial dates and only raise lastmod for pages whose release content
// actually changes, using the release date rather than the build clock.
export function releaseSitemap(xml,origin){
  for(const path of ['/', '/almuhtariz-pro',releasePagePath]){
    const loc=origin+path;
    const minDate=[releasePageCreated,currentRelease.date].sort().at(-1);
    const entries=[...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>)?\s*<\/url>/g)];
    const entry=entries.find(x=>x[1]===loc);
    if(!entry)throw Error('Missing release sitemap URL: '+loc);
    const date=[entry[2]||'',minDate].sort().at(-1);
    xml=xml.replace(entry[0],'<url><loc>'+loc+'</loc><lastmod>'+date+'</lastmod></url>');
  }
  return xml;
}
