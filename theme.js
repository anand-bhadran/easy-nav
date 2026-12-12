// Light / dark button for the website's pages. The pages follow the device's setting; tapping the button switches, and the
// choice is kept on this device until it matches the device's setting again. Load it after the page's <style>.
(function () {
  var KEY = 'en-theme';
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var DARK = /\(\s*prefers-color-scheme:\s*dark\s*\)/;
  var rules = [];
  var button;

  // the pages' dark styles are written as @media (prefers-color-scheme: dark); a choice switches those rules on or off
  Array.prototype.forEach.call(document.styleSheets, function (sheet) {
    var list;
    try { list = sheet.cssRules; } catch (e) { return; } // (fonts from another site)
    Array.prototype.forEach.call(list, function (r) {
      if (r.media && DARK.test(r.media.mediaText)) rules.push({ rule: r, media: r.media.mediaText });
    });
  });

  function chosen() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function isDark() {
    var c = chosen();
    return c ? c === 'dark' : system.matches;
  }
  function apply() {
    var c = chosen();
    rules.forEach(function (x) {
      x.rule.media.mediaText = !c ? x.media : c === 'dark' ? x.media.replace(DARK, '(min-width: 0px)') : 'not all';
    });
    root.style.colorScheme = c || '';
    window.dispatchEvent(new CustomEvent('themechange')); // (the home page repaints its city)
    if (!button) return;
    var dark = isDark();
    button.innerHTML = dark ? SUN : MOON;
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    button.title = button.getAttribute('aria-label');
  }

  var SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var MOON = SVG + '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN = SVG + '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  window.enIsDark = isDark;
  apply();

  document.addEventListener('DOMContentLoaded', function () {
    var css = document.createElement('style');
    css.textContent =
      '.theme-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:42px;height:42px;margin:0;padding:0;' +
      'border-radius:50%;border:1px solid var(--line);background:var(--card,var(--surface));color:var(--text,var(--ink));cursor:pointer}' +
      '.theme-btn:hover{border-color:var(--purple,var(--primary));color:var(--purple,var(--primary))}' +
      '.theme-btn.corner{position:absolute;top:14px;right:14px}';
    document.head.appendChild(css);

    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-btn';
    // the home page: at the end of its top bar; the other pages: in the card's top corner
    var bar = document.querySelector('.navlinks');
    var card = document.querySelector('main');
    if (bar) bar.appendChild(button);
    else if (card) {
      card.style.position = 'relative';
      button.className += ' corner';
      card.appendChild(button);
    } else return;
    button.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      try {
        if ((next === 'dark') === system.matches) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, next);
      } catch (e) {}
      apply();
    });
    apply();
  });

  if (system.addEventListener) system.addEventListener('change', apply);
  window.addEventListener('storage', apply); // (changed in another tab)
})();
