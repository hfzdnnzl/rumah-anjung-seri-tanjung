import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const browser=await chromium.launch({...(process.platform==='darwin'?{channel:'chrome'}:{}),...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
try{
  const page=await browser.newPage({viewport:{width:1360,height:900},offline:true});
  await page.goto(new URL('index.html',import.meta.url).href,{waitUntil:'load'});
  const stats=await page.evaluate(async()=>{
    await document.fonts.ready;
    for(const image of document.images){await image.decode();}
    return {sheets:document.querySelectorAll('.sheet').length,images:document.images.length};
  });
  assert.deepEqual(stats,{sheets:7,images:18});
  await page.pdf({path:fileURLToPath(new URL('Rumah-Anjung-Seri-Tanjung-Revision-D.pdf',import.meta.url)),printBackground:true,preferCSSPageSize:true});
  console.log(`Built Revision D: ${stats.sheets} design sheets and ${stats.images} verified illustrations.`);
}finally{await browser.close();}
