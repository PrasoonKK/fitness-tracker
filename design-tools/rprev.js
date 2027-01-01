const fs=require('fs');
// The motion preview handles taps; feed it the routine screens instead.
let p=fs.readFileSync('motion/preview.html','utf8');
const data=['WorkoutsDk','RoutineNewDk','RoutineEditDk','RoutineEditBr'].map((name)=>{const s=fs.readFileSync(`green/${name}.dc.html`,'utf8');return{name,body:s.match(/<x-dc>([\s\S]*)<\/x-dc>/)[1].replace(/<helmet>[\s\S]*?<\/helmet>/,''),logic:s.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1]};});
const css=fs.readFileSync('green/RoutineNewDk.dc.html','utf8').match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
p=p.replace(/const DATA=.*;\n/,()=>'const DATA='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n').replace(/<link[\s\S]*<\/style>/,()=>css);
fs.writeFileSync(process.argv[2],p);
