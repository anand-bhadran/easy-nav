// Which pages of this website are visited ($pageview: what PostHog's web analytics reads), and whether the download or
// web app buttons are used, sent to PostHog (the same project as the app). Only: the page, the site a visitor came from
// (its name only), the campaign tags in the address if any, a screen-size class, the browser type and language, and a
// visit number. No cookies, no PostHog library, no names or emails; a
// random number kept on the device. Nothing is sent when the browser says "Do Not Track", or while testing on a computer.
(function () {
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return
  if (!/(^|\.)easynavapp\.com$/.test(location.hostname)) return
  var KEY = 'phc_n6TwQVoUvEe8wvPDxFdSbrmYRqoQtU9ebZY84tjCpfL6'
  var HOST = 'https://us.i.posthog.com'
  var id = ''
  try {
    id = localStorage.getItem('easynav:site-id') || ''
    if (!id) localStorage.setItem('easynav:site-id', (id = 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12)))
  } catch (e) {}
  if (!id) id = 's-' + Math.random().toString(36).slice(2, 14)
  var q = new URLSearchParams(location.search)
  // a visit (PostHog's web analytics groups page views by a session number: a new one after 30 quiet minutes)
  function uuid7() {
    var b = new Uint8Array(16), t = Date.now(), h = ''
    crypto.getRandomValues(b)
    b[0] = (t / 1099511627776) & 255; b[1] = (t / 4294967296) & 255; b[2] = (t / 16777216) & 255; b[3] = (t / 65536) & 255; b[4] = (t / 256) & 255; b[5] = t & 255
    b[6] = (b[6] & 15) | 112; b[8] = (b[8] & 63) | 128
    for (var i = 0; i < 16; i++) h += (b[i] + 256).toString(16).slice(1)
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20)
  }
  function session() {
    var s = null
    try { s = JSON.parse(sessionStorage.getItem('easynav:site-session')) } catch (e) {}
    if (!s || !s.id || Date.now() - s.at > 30 * 60 * 1000) s = { id: uuid7(), at: 0 }
    s.at = Date.now()
    try { sessionStorage.setItem('easynav:site-session', JSON.stringify(s)) } catch (e) {}
    return s.id
  }
  var ref = ''
  try { ref = document.referrer ? new URL(document.referrer).hostname : '' } catch (e) {}
  if (ref === location.hostname) ref = ''
  function send(event, extra) {
    var w = window.innerWidth
    var props = {
      distinct_id: id, $session_id: session(), $process_person_profile: false, $geoip_disable: true, $lib: 'easynav-site',
      $current_url: location.origin + location.pathname, $host: location.host, $pathname: location.pathname,
      $referrer: ref ? 'https://' + ref + '/' : '$direct', $referring_domain: ref || '$direct',
      $viewport_width: w, $raw_user_agent: navigator.userAgent,
      page: location.pathname, screen: w < 700 ? 'phone' : w < 1100 ? 'tablet' : 'desktop', lang: (navigator.language || '').slice(0, 2)
    }
    for (var k in extra) props[k] = extra[k]
    try {
      fetch(HOST + '/capture/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: KEY, event: event, properties: props, timestamp: new Date().toISOString() }), keepalive: true }).catch(function () {})
    } catch (e) {}
  }
  var extra = { referrer: ref }
  ;['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) extra[k] = q.get(k).slice(0, 60) })
  send('$pageview', extra)
  // the buttons that matter: getting the phone app, opening the web app
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]')
    if (!a) return
    var href = a.getAttribute('href') || ''
    if (/\.apk(\?|$)|\/download\/?/.test(href)) send('site_download_clicked', {})
    else if (/(^|\/)app\/?($|[?#])/.test(href)) send('site_webapp_opened', {})
  }, true)
})()
