// Two jobs, both of which have to happen on the server.
//
// 1. www.ttcalc.shop -> https://ttcalc.shop (301, preserves path + query)
//    The domain's DNS is hosted at the registrar (xincache.com), so ttcalc.shop
//    is not a Cloudflare zone and Redirect Rules cannot apply. Both hosts CNAME
//    into this Pages project, so this middleware is the only layer that sees the
//    original host. Apex requests pass through untouched.
//
// 2. Stamp the consent model onto <html data-consent-region="...">.
//    Why server-side: the region has to be derived from the request IP, and it
//    must be known before consent.js runs. Inferring it in the browser (timezone,
//    language) fails in the direction that carries legal risk — a European
//    visitor misread as non-EEA would get GA4 loaded without explicit opt-in.
//    (TTCalc is 100% ad-free; Cloudflare Web Analytics is cookie-less & zero-PII
//    everywhere.)
//
//    Region values:
//      "strict" — opt-in. GA4 stays off until the visitor clicks Accept all.
//      "row"    — told-first (opt-out). Anonymous GA4 starts with notice;
//                 rejecting / withdrawing stops collection and reloads cleanly.
//
// Opt-out is a WHITELIST, deliberately. Everything unlisted defaults to
// "strict": the whole EEA (27 + IS/LI/NO), the UK, Switzerland, and every
// case where the country cannot be determined at all.
// GB is absent on purpose — UK GDPR still requires opt-in.

const OPTOUT_COUNTRIES = new Set([
  // North America
  'US', 'CA', 'MX',
  // South America
  'BR',
  // Oceania
  'AU', 'NZ',
  // Southeast Asia
  'SG', 'MY', 'TH', 'VN', 'PH', 'ID',
  // East Asia
  'JP', 'KR', 'HK', 'TW',
]);

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'www.ttcalc.shop') {
    url.hostname = 'ttcalc.shop';
    return Response.redirect(url.href, 301);
  }
  if (/^\/(?:site\.md|design\.md|readme\.md|\.assetsignore|\.gitignore|\.nojekyll)$/i.test(url.pathname)) {
    return new Response('Not Found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' }
    });
  }

  // Eliminate 405 Method Not Allowed on static HTML routes when external link
  // unfurlers, monitors, or form-redirected bots send OPTIONS or POST to "/".
  if (!url.pathname.startsWith('/api/')) {
    if (context.request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Allow': 'GET, HEAD, OPTIONS',
          'Access-Control-Max-Age': '86400',
        },
      });
    }
    if (context.request.method === 'POST') {
      return Response.redirect(url.href, 303);
    }
  }

  const res = await context.next();

  // Only rewrite body-bearing 200/4xx/5xx HTML GET/non-HEAD responses.
  // Redirects (3xx), null-body statuses (204/205/304), and HEAD requests must pass through untouched.
  const ct = res.headers.get('content-type') || '';
  if (
    !ct.includes('text/html') ||
    context.request.method === 'HEAD' ||
    res.status === 204 ||
    res.status === 205 ||
    res.status === 304 ||
    (res.status >= 300 && res.status < 400)
  ) {
    return res;
  }

  let country = '';
  try {
    country = (context.request.cf && context.request.cf.country) || '';
  } catch (e) {
    country = '';
  }
  const region = OPTOUT_COUNTRIES.has(country) ? 'row' : 'strict';

  // Diagnostic hatch: ?__consent_probe=1 echoes the detected country back to the
  // caller, so it can be confirmed that request.cf is really populated on this
  // project (ttcalc.shop is not a Cloudflare zone, so it is worth checking rather
  // than assuming). It tells the caller nothing they do not already send.
  const probe = url.searchParams.get('__consent_probe') === '1';
  const cfBeaconToken = context.env?.CF_WEB_ANALYTICS_TOKEN?.trim() || 'ed2db13b373047feb2557546d33ae13e';
  const isEmbed = url.searchParams.get('embed') === '1';

  let alreadyHasBeacon = false;
  let targetRes = res;
  if (cfBeaconToken && !isEmbed) {
    const html = await res.text();
    alreadyHasBeacon = /<script\b[^>]*\bsrc\s*=\s*(?:["'][^"']*beacon\.min\.js|[^\s>]*beacon\.min\.js)/i.test(html)
      || html.includes('static.cloudflareinsights.com/beacon.min.js');
    const headers = new Headers(res.headers);
    headers.delete('content-length');
    headers.delete('content-encoding');
    targetRes = new Response(html, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  }

  let rewriter = new HTMLRewriter()
    .on('html', {
      element(el) {
        el.setAttribute('data-consent-region', region);
        if (probe) el.setAttribute('data-cf-country', country || 'unknown');
      },
    });

  if (cfBeaconToken && !isEmbed && !alreadyHasBeacon) {
    const beaconCfg = JSON.stringify({ token: cfBeaconToken });
    rewriter = rewriter.on('body', {
      element(el) {
        el.append(
          `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${beaconCfg}'></script>`,
          { html: true }
        );
      },
    });
  }

  return rewriter.transform(targetRes);
}
