const {spawnSync}=require('node:child_process');
for(const browser of ['webkit','firefox']){
 for(const script of ['check-mobile-layout.cjs','check-account-details-and-titles.cjs','check-accessibility.cjs']){
  console.log('Checking '+browser+': '+script);
  const result=spawnSync(process.execPath,['scripts/'+script],{stdio:'inherit',env:{...process.env,MCH_BROWSER:browser}});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status||1);
 }
}
