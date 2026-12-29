import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';

const browser=await chromium.launch({...(process.platform==='darwin'?{channel:'chrome'}:{}),...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true});
try{
  const page=await browser.newPage({viewport:{width:1330,height:900},offline:true});
  await page.goto(new URL('./index.html',import.meta.url).href,{waitUntil:'load'});
  const count=await page.evaluate(async()=>{
    await document.fonts.ready;
    for(const image of document.images){image.loading='eager';await image.decode();}
    return document.images.length;
  });
  if(count!==4)throw Error(`Expected four illustration assets; got ${count}`);
  await page.pdf({path:fileURLToPath(new URL('./Rumah-Anjung-Seri-Tanjung-Revision-C.pdf',import.meta.url)),printBackground:true,preferCSSPageSize:true});
  console.log(`Revision C: validated ${count} illustrations and printed concept PDF`);
}finally{await browser.close();}
