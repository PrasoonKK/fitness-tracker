const fs=require('fs');
let s=fs.readFileSync('hero.js','utf8');
const a=s.indexOf('  <nav style='), b=s.indexOf('</nav>`;',a)+'</nav>`;'.length;
if(a<0||b<a) throw new Error('nav not found');
// The floating pill from the user's picture, the same in bright and dark.
const nav=`  <nav aria-label="Pages" style="position:absolute;left:24px;right:24px;bottom:16px;height:72px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;padding:0 12px;border-radius:36px;background:rgba(19,17,29,.92);border:1px solid rgba(255,255,255,.16);box-shadow:0 12px 32px rgba(10,8,20,.32);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)">\${Object.keys(ICONS).map((t, i) => \`<a class="press" href="#" aria-label="\${t}"\${i ? '' : ' aria-current="page"'} style="width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;\${i ? 'color:#b9b8c4' : 'background:#f5f4f0;color:#14121c;box-shadow:0 0 0 2px #13111d,0 0 0 4px #f5c27e'}">\${icon(ICONS[t])}</a>\`).join('')}</nav>\`;`;
s=s.slice(0,a)+nav+s.slice(b);
s=s.replace('stroke-width="2" stroke-linecap','stroke-width="1.75" stroke-linecap');
s=s.replace('padding:16px 16px 8px;','padding:16px 16px 104px;');
s=s.replace("display:flex;flex-direction:column`;\nconst body","display:flex;flex-direction:column;position:relative`;\nconst body");
fs.writeFileSync('hero.js',s);
