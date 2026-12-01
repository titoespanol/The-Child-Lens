const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const version=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12);
const privacy='/map/clarity-privacy.js?v='+version('map/clarity-privacy.js');
const measurement='/map/measurement.js?v='+version('map/measurement.js');
const profiles=version('map/profiles.js');
function walk(dir){for(const item of fs.readdirSync(dir,{withFileTypes:true})){if(['.git','_next','docs','supabase'].includes(item.name))continue;const file=path.join(dir,item.name);if(item.isDirectory())walk(file);else if(file.endsWith('.html')){let s=fs.readFileSync(file,'utf8');s=s.replace(/<script defer src="\/map\/clarity-privacy\.js[^\"]*"><\/script>/g,'');s=s.replace(/<script defer src="\/map\/measurement\.js[^\"]*"><\/script>/g,`<script defer src="${privacy}"></script><script defer src="${measurement}"></script>`);s=s.replace(/(["/])profiles\.js\?v=[^"\s>]+/g,'$1profiles.js?v='+profiles);
const published=version('map/published-profiles.js');s=s.replace(/published-profiles\.js\?v=[^"\s>]+/g,'published-profiles.js?v='+published);fs.writeFileSync(file,s);}}}walk(process.cwd());
