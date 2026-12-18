// Which pages of this website are visited, and whether the download or web app buttons are used, sent to PostHog (the
// same project as the app). Only: the page, the site a visitor came from (its name only), the campaign tags in the
// address if any, a screen-size class and the browser language. No cookies, no PostHog library, no names or emails; a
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
  function send(event, extra) {
    var w = window.innerWidth
    var props = { distinct_id: id, $process_person_profile: false, $lib: 'easynav-site', page: location.pathname, screen: w < 700 ? 'phone' : w < 1100 ? 'tablet' : 'desktop', lang: (navigator.language || '').slice(0, 2) }
    for (var k in extra) props[k] = extra[k]
    try {
      fetch(HOST + '/capture/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: KEY, event: event, properties: props, timestamp: new Date().toISOString() }), keepalive: true }).catch(function () {})
    } catch (e) {}
  }
  var ref = ''
  try { ref = document.referrer ? new URL(document.referrer).hostname : '' } catch (e) {}
  if (ref === location.hostname) ref = ''
  var extra = { referrer: ref }
  ;['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) extra[k] = q.get(k).slice(0, 60) })
  send('site_pageview', extra)
  // the buttons that matter: getting the phone app, opening the web app
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]')
    if (!a) return
    var href = a.getAttribute('href') || ''
    if (/\.apk(\?|$)|\/download\/?/.test(href)) send('site_download_clicked', {})
    else if (/(^|\/)app\/?($|[?#])/.test(href)) send('site_webapp_opened', {})
  }, true)
})()
