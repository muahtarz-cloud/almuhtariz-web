import {currentRelease} from './release-info.mjs';
import {aliases,profile,sources} from './identity.mjs';
// Use visible answers, the download button and the canonical URL from this build.
import {downloadsEnabled} from './site-config.mjs';
export function withPublisher(html) {
  const text = value => value.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
  const section = id => html.match(new RegExp('<section id="'+id+'"[^>]*>(.*?)</section>','s'))[1];
  const url = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  const downloadUrl = section('download').match(/href="(https:\/\/github\.com\/blomunited11-dot\/almuhtariz-downloads\/releases\/download\/[^/"]+\/Almuhtariz-Installer\.exe)"/)[1];
  const name = html.match(/<meta name="author" content="([^"]+)"/)[1];
  if (!section('about').includes(name) || !section('support').includes(name)) throw Error('Publisher mismatch');
  const questions = [];
  function add(question, answer) {
    questions.push({'@type':'Question', name:text(question), acceptedAnswer:{'@type':'Answer',text:text(answer)}});
  }
  const faq = section('faq');
  function addCard(id) {
    const [,q,a] = html.match(new RegExp('<h3 id="'+id+'">([^<]+)</h3>\\s*<p>(.*?)</p>','s'));
    add(q,a);
  }
  addCard('backup');
  for (const [,q,a] of faq.matchAll(/<details><summary>(.*?)<\/summary>\s*<p>(.*?)<\/p><\/details>/gs)) add(q,a);
  if (questions.length<2 || questions.length-1 !== faq.split('<details>').length-1) throw Error('Unexpected FAQ markup');
  addCard('restore');
  addCard('device-link');
  if (new Set(questions.map(q=>q.name)).size!==questions.length) throw Error('Duplicate FAQ');
  return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_,raw) => {
    const data = JSON.parse(raw);
    const find = type => data['@graph'].find(o=>o['@type']===type);
    const org = find('Organization');
    if (org.name!==name || find('SoftwareApplication').publisher.name!==name) throw Error('Publisher mismatch');
    Object.assign(org,{'@id':url+'#publisher',url:url+'#about'});
    Object.assign(find('SoftwareApplication'),{
      softwareVersion:currentRelease.version, dateModified:currentRelease.date, releaseNotes:url+'releases', alternateName:aliases, sameAs:sources, subjectOf:{'@id':url+profile.slice(1)+'#page'},
      '@id':url+'#software', url, ...(downloadsEnabled ? {downloadUrl} : {}),
      publisher:{'@type':'Organization','@id':org['@id'],name}
    });
    if (!downloadsEnabled) delete find('SoftwareApplication').downloadUrl;
    find('FAQPage').mainEntity=questions;
    return '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>';
  });
}
