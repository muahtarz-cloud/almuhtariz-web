import {origin, legacyHost, installer, publicPaths} from './site-config.mjs';
import {terms} from './knowledge.mjs';
const topics = ['price','trial','points','refund','download','renew','device','expiry','authority','ai','urgent','human'];
const reply=(topic,status=200,source='fallback')=>Response.json({topic,source},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
  async fetch(request,env) {
    const url = new URL(request.url);
    // Serve the exact verification path without static HTML redirects.
    if (url.pathname === '/yandex_1e11fb30e36715b5.html' && ['GET','HEAD'].includes(request.method)) {
      return new Response(request.method === 'HEAD' ? null : '<html>\n    <head>\n        <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n    </head>\n    <body>Verification: 1e11fb30e36715b5</body>\n</html>\n', {
        headers: {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}
      });
    }
    if (['/google0c04127a38415585.html','/googlecd8bd081510e69b9.html'].includes(url.pathname) && ['GET','HEAD'].includes(request.method)) {
      return new Response(request.method === 'HEAD' ? null : 'google-site-verification: '+url.pathname.slice(1), {
        headers: {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}
      });
    }
    // Only public GET/HEAD marketing paths migrate. Keep proofs, cached assets and support API intact.
    if (['GET','HEAD'].includes(request.method)) {
      const path = ['/index.html','/index'].includes(url.pathname) ? '/' : url.pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/';
      if (publicPaths.has(path) && url.hostname === legacyHost) {
        return Response.redirect(origin + path + url.search, 301);
      }
      if (url.hostname === new URL(origin).hostname && publicPaths.has(path) && url.pathname !== path) {
        return Response.redirect(origin + path + url.search, 301);
      }
      if (path === '/download' && publicPaths.has(path)) {
        return new Response(null, {status:302, headers:{Location:installer,'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
      }
    }
    if (url.pathname !== '/api/support') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return reply('human',405);
    if (request.headers.get('Origin') !== url.origin) return reply('human',403);
    if (request.headers.get('Content-Type') !== 'application/json') return reply('human',415);
    const length=Number(request.headers.get('Content-Length'));
    if (!length || length > 128) return reply('human',413);
    const ids=await request.json().catch(()=>null);
    if (!Array.isArray(ids) || !ids.length || ids.length > 10 || !ids.every(i=>Number.isInteger(i) && i>=0 && i<terms.length)) return reply('human',400);
    try {
      const key=request.headers.get('CF-Connecting-IP') || 'unknown';
      if (!(await env.AI_LIMIT.limit({key})).success) return reply('human',429);
      const result=await env.AI.run('@cf/meta/llama-3.1-8b-instruct-fp8-fast',{
        messages:[
          {role:'system',content:'Classify Arabic accounting app support keywords. Return one label alone. price=subscription cost, trial=free period, points=number of included stores or terminals, refund=money back, download=install on Windows, renew=extend subscription, device=transfer license, expiry=access after expiration, authority=ZATCA connection, ai=smart assistant, urgent=stuck sale, human=unclear or other.'},
          {role:'user',content:ids.map(i=>terms[i]).join(' ')}
        ],max_tokens:8,temperature:0
      });
      const topic=result.response.trim().toLowerCase();
      return reply(topics.includes(topic)?topic:'human',200,'ai');
    } catch { return reply('human'); }
  }
};
