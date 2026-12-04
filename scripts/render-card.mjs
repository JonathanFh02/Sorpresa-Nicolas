import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/Users/jonathanflorezhenao/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=new URL('../',import.meta.url).pathname;
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
 const p=await b.newPage({viewport:{width:900,height:1000}});
 await p.goto('http://127.0.0.1:8765/tarjeta/tarjeta.html');
 await p.evaluate(()=>document.fonts.ready);
 await p.waitForFunction(()=>{const img=document.querySelector('#qr img');return img?.complete&&img.naturalWidth>0;});
 await p.emulateMedia({media:'print'});
 await p.pdf({path:root+'tarjeta/tarjeta-nicolas.pdf',format:'A5',preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});
 await p.locator('.card').screenshot({path:root+'tarjeta/tarjeta-nicolas.png'});
 console.log('Tarjeta A5 exportada a PDF y PNG con el QR definitivo.');
}finally{await b.close();}
