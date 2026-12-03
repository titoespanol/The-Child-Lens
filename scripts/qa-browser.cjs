exports.launch = () => {
  const name=process.env.MCH_BROWSER||'chromium';
  const type=require('@playwright/test')[name];
  if(!['chromium','webkit','firefox'].includes(name)||!type)throw Error('Unsupported QA browser');
  const options={headless:true};
  if(name==='chromium'&&(process.env.CHROME_EXECUTABLE||process.platform==='darwin'))options.executablePath=process.env.CHROME_EXECUTABLE||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  return type.launch(options);
};
