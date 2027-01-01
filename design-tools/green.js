const fs=require('fs');
let s=fs.readFileSync('glass.js','utf8');
const sub=(a,b,all)=>{if(!s.includes(a))throw new Error('missing '+a);s=all?s.split(a).join(b):s.replace(a,()=>b);};
// Deep green: the amber themes keep their colours; green ones reuse their glass.
sub("const SERIF", `const amber = { acc: AMBER, accInk: AMBER_INK, nav: 'rgba(19,17,29,.86)', navLine: '#13111d', ring: '#f5c27e', track2: '#13111d' };
Object.assign(THEMES.Bright, amber);
Object.assign(THEMES.Dark, amber);
const green = { nav: 'rgba(14,34,25,.9)', navLine: '#0e2219', ring: '#a9cf8c' };
THEMES.GreenBright = { ...THEMES.Bright, ...green, base: '#e7ede6', ink: '#122018', mut: '#43554a', track: 'rgba(18,48,32,.13)', blobs: ['#b9d6a4', '#9ec7b4', '#d3dfae'], acc: '#1f5a3d', accInk: '#f4faf0' };
THEMES.GreenDark = { ...THEMES.Dark, ...green, base: '#0b1b13', ink: '#f1f7ee', mut: '#bfd0c1', track: 'rgba(235,255,230,.16)', blobs: ['#3f7350', '#1f5a4a', '#56703a'], acc: '#cbe4a8', accInk: '#142414' };
const SERIF`);
// One plain family instead of the serif.
sub("font-family:'DM Serif Display',serif;font-weight:400;line-height:1;font-variant-numeric:lining-nums","font-weight:600;letter-spacing:-.02em;line-height:1");
sub("family=DM+Serif+Display&family=Plus+Jakarta+Sans:wght@500;600;700;800","family=Outfit:wght@400;500;600;700");
sub("'Plus Jakarta Sans',sans-serif","'Outfit',sans-serif");
sub('font-weight:800','font-weight:700',true);
// Every accent follows the theme.
const a=s.indexOf('const backdrop'), b=s.indexOf('// The track is');
let mid=s.slice(a,b).split('${AMBER_INK}').join('${c.accInk}').split('${AMBER}').join('${c.acc}');
mid=mid.replace('background:rgba(19,17,29,.86)','background:${c.nav}').replace('0 0 0 2px #13111d,0 0 0 4px #f5c27e','0 0 0 2px ${c.navLine},0 0 0 4px ${c.ring}').replace('rgba(19,17,29,.92)','${c.navLine}').replace('box-shadow:0 8px 24px rgba(150,95,10,.28)','box-shadow:0 8px 24px rgba(10,20,14,.22)');
mid=mid.replace('Your lifts and your food, in one place.','Ready when you are.').replace('Start straight away. No account needed.','No account needed.');
s=s.slice(0,a)+mid+s.slice(b);
// Focus and selection colours per theme.
sub('const css = `body','const css = (c) => `body');
s=s.replace(/outline:3px solid \$\{AMBER\}/,'outline:3px solid ${c.acc}').replace('::selection{background:${AMBER};color:${AMBER_INK}}','::selection{background:${c.acc};color:${c.accInk}}');
sub("const root = (s) =>","const root = (s) =>");
sub("color-scheme:${s === 'Bright' ? 'light' : 'dark'}","color-scheme:${s.endsWith('Bright') ? 'light' : 'dark'}");
sub("const dc = (title, body, logic) =>","const dc = (title, body, logic, c) =>");
sub('<style>${css}</style></helmet>','<style>${css(c)}</style></helmet>');
sub("for (const s of ['Bright', 'Dark'])","for (const s of Object.keys(THEMES))");
sub("return {}; } }'));","return {}; } }', c));");
sub('first, LOGIC));','first, LOGIC, c));');
sub('<style>${css}</style><body','<style>${css(THEMES.Bright)}</style><body');
sub("grid-template-columns:390px 390px;","grid-template-columns:repeat(4,390px);");
sub("${previews.Bright.join('')}${previews.Dark.join('')}","${[0, 1].map((n) => Object.values(previews).map((p) => p[n]).join('')).join('')}");
fs.writeFileSync('glass.js',s);
