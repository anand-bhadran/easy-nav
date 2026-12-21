// Contact: a mail button in the top bar and the footer's "Contact" link open one small form. What is sent goes to the
// admin page's Feedback (the same table the app's feedback uses), marked "website", with the reply address in the words.
document.addEventListener('DOMContentLoaded', function () {
  var URL = 'https://kdtwhanwsmvauuaomngi.supabase.co/rest/v1/feedback';
  var KEY = 'sb_publishable_YVvtUb-AYCkddSdcAjj0iw_klB4DSzg'; // (publishable: a visitor can only add, never read)

  var css = document.createElement('style');
  css.textContent =
    '.contact-box{width:min(440px,calc(100vw - 32px));max-height:calc(100svh - 32px);padding:24px;border:1px solid var(--line);border-radius:20px;background:var(--surface);color:var(--text)}' +
    '.contact-box::backdrop{background:rgba(10,10,14,.55)}' +
    '.contact-box h2{font-size:24px;margin:0 0 4px}.contact-box p{color:var(--muted);font-size:15px}' +
    '.contact-box label{display:block;margin-top:14px;font-weight:700;font-size:14px}' +
    '.contact-box input,.contact-box textarea{display:block;width:100%;margin-top:4px;padding:11px 12px;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:12px;background:var(--ink);color:var(--text)}' +
    '.contact-box textarea{min-height:110px;resize:vertical}' +
    '.contact-box .hp{position:absolute;left:-9999px}' +
    '.contact-box .row{display:flex;gap:10px;justify-content:flex-end;margin-top:18px}' +
    '.contact-box .note{margin-top:12px;min-height:1.4em}' +
    // (the smaller pages have their own colour names and no button styles)
    '.contact-box.plain{background:var(--card);color:var(--ink);font:16px/1.5 system-ui,sans-serif}.contact-box.plain input,.contact-box.plain textarea{box-sizing:border-box;background:var(--bg);color:var(--ink)}' +
    '.contact-box.plain button{font:inherit;font-weight:700;padding:9px 20px;border-radius:999px;border:1px solid var(--line);background:none;color:var(--ink);cursor:pointer}.contact-box.plain [type=submit]{background:var(--primary);border-color:var(--primary);color:#fff}' +
    '@media (max-width:620px){.nav .navlinks{gap:8px}.nav .navlinks .btn-sm{padding:0 13px}}'; // (the two buttons and two icons stay on one row)
  document.head.appendChild(css);

  var box = document.createElement('dialog');
  box.className = 'contact-box' + (getComputedStyle(document.documentElement).getPropertyValue('--surface').trim() ? '' : ' plain');
  box.setAttribute('aria-labelledby', 'contactTitle');
  box.innerHTML =
    '<form novalidate><h2 id="contactTitle">Contact us</h2><p>A question, an idea or a problem. We reply by email.</p>' +
    '<label>Name<input name="name" maxlength="50" autocomplete="name" required></label>' +
    '<label>Email<input name="email" type="email" maxlength="120" autocomplete="email" required></label>' +
    '<label>Message<textarea name="message" maxlength="1500" required></textarea></label>' +
    '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<p class="note" role="status"></p>' +
    '<div class="row"><button type="button" class="btn btn-ghost btn-sm" data-close>Close</button><button type="submit" class="btn btn-primary btn-sm">Send</button></div></form>';
  document.body.appendChild(box);

  var form = box.querySelector('form'), note = box.querySelector('.note'), send = box.querySelector('[type=submit]');
  function open(e) {
    e.preventDefault();
    note.textContent = '';
    send.disabled = false;
    box.showModal();
  }
  box.querySelector('[data-close]').onclick = function () { box.close(); };

  form.onsubmit = function (e) {
    e.preventDefault();
    var v = function (n) { return form.elements[n].value.trim(); };
    if (!v('name') || !v('message') || !v('email') || !form.elements.email.checkValidity()) {
      note.textContent = 'Please fill in your name, a valid email and a message.';
      return;
    }
    if (v('website')) return box.close(); // (only a bot fills the hidden field)
    send.disabled = true;
    note.textContent = 'Sending…';
    fetch(URL, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ id: 'web-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8), name: v('name'), version: 'website', text: v('message') + '\n\nReply to: ' + v('email') }),
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      form.reset();
      note.textContent = 'Sent. Thank you.';
    }).catch(function () {
      send.disabled = false;
      note.textContent = 'Could not send. Please try again in a while.';
    });
  };

  // every "Contact us" link on the page (the address itself is never shown)
  Array.prototype.forEach.call(document.querySelectorAll('[data-contact]'), function (a) { a.addEventListener('click', open); });

  var bar = document.querySelector('.navlinks');
  if (!bar) return;
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'theme-btn';
  b.title = 'Contact us';
  b.setAttribute('aria-label', 'Contact us');
  b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>';
  b.onclick = open;
  bar.insertBefore(b, bar.querySelector('.theme-btn'));
});
