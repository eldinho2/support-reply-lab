import http from "node:http";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const root=new URL("./public/",import.meta.url);
const paths=new Map([["/","index.html"],["/index.html","index.html"],["/styles.css","styles.css"],["/app.mjs","app.mjs"],["/kb.mjs","kb.mjs"]]);
const types={"html":"text/html; charset=utf-8","css":"text/css; charset=utf-8","mjs":"text/javascript; charset=utf-8"};
const port=Number(process.env.PORT||4173);
const key=process.env.TENSORPASS_SITE_KEY||"";
if(key&&!/^tpk_[A-Za-z0-9_-]+$/.test(key))throw Error("Invalid site key format");
const server=http.createServer(async(req,res)=>{
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Referrer-Policy","strict-origin-when-cross-origin");
  if(req.method!=="GET"&&req.method!=="HEAD"){res.writeHead(405,{"Allow":"GET, HEAD"}).end();return;}
  let pathname;try{pathname=new URL(req.url,"http://localhost").pathname}catch{res.writeHead(400).end();return}
  if(pathname==="/config.json"){
    res.writeHead(200,{"Content-Type":"application/json","Cache-Control":"no-store"}).end(req.method==="HEAD"?undefined:JSON.stringify({siteKey:key}));return;
  }
  const file=paths.get(pathname);
  if(!file){res.writeHead(404,{"Content-Type":"text/plain"}).end("Not found");return}
  try{
    const contents=await readFile(fileURLToPath(new URL(file,root)));
    res.writeHead(200,{"Content-Type":types[file.split(".").pop()],"Cache-Control":"no-store"});
    res.end(req.method==="HEAD"?undefined:contents);
  }catch{res.writeHead(500).end("Unable to load page");}
});
server.listen(port,"127.0.0.1",()=>console.log("Support Reply Lab: http://localhost:"+port));
