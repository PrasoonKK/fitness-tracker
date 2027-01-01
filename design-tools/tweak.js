const fs=require('fs');
let s=fs.readFileSync('glass.js','utf8');
const sub=(a,b)=>{if(!s.includes(a))throw new Error('missing '+a);s=s.replace(a,()=>b);};
sub('plate: 0.22,','plate: 0.14,');
// A large plate fills the upper half of the welcome screen.
sub('${backdrop(c)}\n<div style="position:absolute;left:16px','${backdrop(c)}\n<svg width="320" height="320" viewBox="0 0 320 320" aria-hidden="true" style="position:absolute;left:35px;top:56px;filter:drop-shadow(0 24px 32px rgba(10,8,20,.35))">\n  <circle cx="160" cy="160" r="156" fill="#2b2933"/><circle cx="160" cy="160" r="148" fill="none" stroke="${AMBER}" stroke-width="6"/><circle cx="160" cy="160" r="120" fill="#1b1a22"/><circle cx="160" cy="160" r="54" fill="#383541"/><circle cx="160" cy="160" r="30" fill="#c2bfcb"/><circle cx="160" cy="160" r="14" fill="#0b0a0f"/>\n</svg>\n<div style="position:absolute;left:16px');
fs.writeFileSync('glass.js',s);
