const fs = require('fs');
let s = fs.readFileSync('demo.js', 'utf8');
const sub = (a, b) => { if (!s.includes(a)) throw new Error('missing ' + a); s = s.replace(a, () => b); };

// 1. Home starts animating as the welcome panel lifts, not after it has gone.
sub("setTimeout(() => { if (!welcoming) return; welcoming = false; render(); arrive(); }, 450);",
  "if (!arrived) { arrive(); setTimeout(() => { welcoming = false; render(true); }, 450); }");

// 2. Every change has a way in and a way out.
sub("  function entrances(fresh) {", `  const isSheet = (el) => el.nodeType === 1 && [el, ...el.querySelectorAll('*')].some((n) => /border-radius:\\s*32px 32px 0(px)? 0/.test(n.getAttribute('style') || ''));
  // A copy of something that is leaving, so it can animate after the page has already changed.
  function ghost(el, frames, duration) {
    if (still || !el.isConnected) return;
    const k = stage.getBoundingClientRect().width / 390, a = el.getBoundingClientRect(), o = stage.getBoundingClientRect(), look = getComputedStyle(el);
    if (!a.width) return;
    const copy = el.cloneNode(true);
    copy.removeAttribute('id');
    Object.assign(copy.style, { position: 'absolute', left: (a.left - o.left) / k + 'px', top: (a.top - o.top) / k + 'px', right: 'auto', bottom: 'auto', width: a.width / k + 'px', height: a.height / k + 'px', margin: 0, boxSizing: 'border-box', pointerEvents: 'none', zIndex: 6, font: look.font, color: look.color });
    copy.setAttribute('aria-hidden', 'true');
    stage.append(copy);
    const from = [el, ...el.querySelectorAll('*')], to = [copy, ...copy.querySelectorAll('*')];
    from.forEach((n, i) => { if (n.scrollTop) to[i].scrollTop = n.scrollTop; });
    copy.animate(frames, { duration, easing: OUT_EASE, fill: 'forwards' }).onfinish = () => copy.remove();
  }
  const leave = (el) => { if (el.nodeType === 1) ghost(el, isSheet(el) ? [{ transform: 'none' }, { transform: 'translateY(100%)' }] : [{ opacity: 1 }, { opacity: 0 }], isSheet(el) ? 260 : 140); };
  function entrances(fresh) {
    for (const el of fresh) if (!isSheet(el)) animate(el, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: OUT_EASE });`);
sub("while (at) { const gone = at; at = at.nextSibling; gone.remove(); }", "while (at) { const gone = at; at = at.nextSibling; if (fresh.quiet !== true) leave(gone); gone.remove(); }");
sub("function draw(into, name) {", "function draw(into, name, quiet) {");
sub("const fresh = [];\n    patch(into, next, fresh);", "const fresh = [];\n    fresh.quiet = quiet === true;\n    patch(into, next, fresh);");
sub("  function render() {\n    const fresh = draw(layer, current);", "  function render(quiet) {\n    const fresh = draw(layer, current, quiet);");
sub("    entrances(fresh);\n  }", "    if (quiet !== true) entrances(fresh);\n  }");

const start = s.indexOf('  function go(name) {'), end = s.indexOf('  // Things the separate mockups');
s = s.slice(0, start) + `  const TABS = ['home', 'workouts', 'calories', 'analytics', 'profile'], SHEETS = ['sheet', 'empty', 'routineNew', 'routineEdit'];
  function go(name) {
    const from = current, changed = name !== current;
    current = name;
    // The old screen stays on top or underneath while the new one arrives.
    if (changed && name !== 'finished') {
      if (SHEETS.includes(from)) ghost(layer, [{ transform: 'none' }, { transform: 'translateY(100%)' }], 280);
      else if (SHEETS.includes(name)) ghost(layer, [{ opacity: 1 }, { opacity: 1 }], 400);
      else ghost(layer, [{ opacity: 1 }, { opacity: 0 }], from === 'finished' ? 320 : 160);
    }
    layer.textContent = '';
    render(true);
    if (name === 'home' && !arrived && !welcoming) return arrive();
    if (!changed || name === 'finished') return;
    // Sheets sit above the old screen's copy while they slide up.
    layer.style.zIndex = SHEETS.includes(name) ? 7 : '';
    if (SHEETS.includes(name)) animate(layer, [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 400, easing: DRAWER });
    else if (TABS.includes(name) && TABS.includes(from)) animate(layer, [{ opacity: 0, transform: 'translateX(' + (TABS.indexOf(name) > TABS.indexOf(from) ? 16 : -16) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: OUT_EASE });
  }
` + s.slice(end);

// Swiped rows leave sideways, days slide, and a theme change cross-fades.
sub("    if (current !== 'sheet' && current !== 'empty') return;\n    const text = b.textContent.trim();",
  "    const text = b.textContent.trim();\n    if (current !== 'sheet' && current !== 'empty') return;");
sub("    if (b.dataset.set) {", "    if (b.dataset.set) {\n      ghost(layer, [{ opacity: 1 }, { opacity: 0 }], 260);");
sub("paint(); layer.textContent = ''; render();", "paint(); layer.textContent = ''; render(true);");
sub("  bar.addEventListener('click'", `  stage.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.textContent.trim() === 'Delete') ghost(b.closest('[style*="display:flex"]') || b.parentElement, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-100%)', opacity: 0 }], 220);
    const day = { 'Previous day': -24, 'Next day': 24 }[b.getAttribute('aria-label')];
    if (day) requestAnimationFrame(() => { const m = layer.firstElementChild; if (m) animate(m, [{ opacity: 0.3, transform: 'translateX(' + day + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: OUT_EASE }); });
  }, true);
  bar.addEventListener('click'`);
sub("#bar[hidden]{display:none}", "#bar[hidden]{display:none}\n#bar{animation:barin 300ms cubic-bezier(0.32,0.72,0,1) both}\n@keyframes barin{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}");
// Amber is too pale for a line on a bright background.
sub("if (t === 'AmBr') for (const p of Object.values(set)) p.body = p.body.replace(", "if (t === 'AmBr') for (const p of Object.values(set)) p.body = p.body.replace(/stroke:#ffbe55/g, 'stroke:#a86400').replace(");
fs.writeFileSync('demo.js', s);

// Values and graph lines that change in place fade to their new state; so do chip colours.
s = fs.readFileSync('demo.js', 'utf8');
sub("if (cur.nodeType === 3) { if (cur.data !== n.data) cur.data = n.data; }",
  "if (cur.nodeType === 3) { if (cur.data !== n.data) { cur.data = n.data; if (fresh.quiet !== true) animate(old, [{ opacity: 0.2, offset: 0 }], { duration: 200, easing: OUT_EASE }); } }");
sub("for (const a of [...n.attributes]) if (cur.getAttribute(a.name) !== a.value) cur.setAttribute(a.name, a.value);",
  "for (const a of [...n.attributes]) if (cur.getAttribute(a.name) !== a.value) { cur.setAttribute(a.name, a.value); if (a.name === 'd' && fresh.quiet !== true) animate(cur, [{ opacity: 0, offset: 0 }], { duration: 240, easing: OUT_EASE }); }");
sub("#bar[hidden]{display:none}", "#bar[hidden]{display:none}\n#stage button,#stage a{transition:transform 160ms cubic-bezier(0.23,1,0.32,1),background-color 160ms ease,color 160ms ease,outline-color 160ms ease}");
fs.writeFileSync('demo.js', s);
