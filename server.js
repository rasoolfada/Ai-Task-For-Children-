const http=require("http"),fs=require("fs"),path=require("path");
const file=path.join(__dirname,"data","completions.json"),port=process.env.PORT||3000;
function ensure(){fs.mkdirSync(path.dirname(file),{recursive:true});if(!fs.existsSync(file))fs.writeFileSync(file,"[]\n")}
function reply(res,status,data){res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});res.end(JSON.stringify(data))}
http.createServer((req,res)=>{
 if(req.method==="GET"&&req.url==="/"){res.writeHead(200,{"Content-Type":"text/html; charset=utf-8"});return fs.createReadStream(path.join(__dirname,"public","index.html")).pipe(res)}
 if(req.method==="GET"&&req.url==="/api/completions"){try{ensure();return reply(res,200,JSON.parse(fs.readFileSync(file,"utf8")))}catch{return reply(res,500,{error:"خطا در خواندن فایل"})}}
 if(req.method==="POST"&&req.url==="/api/completions"){let body="";req.on("data",c=>{body+=c;if(body.length>10000)req.destroy()});req.on("end",()=>{try{const x=JSON.parse(body),name=String(x.name||"").trim();if(!name)return reply(res,400,{error:"نام وارد نشده"});ensure();let rows=JSON.parse(fs.readFileSync(file,"utf8"));if(!Array.isArray(rows))rows=[];const record={name,completed:true,completedAt:new Date().toISOString()};rows.push(record);const tmp=file+".tmp";fs.writeFileSync(tmp,JSON.stringify(rows,null,2)+"\n");fs.renameSync(tmp,file);reply(res,201,{ok:true,record})}catch{return reply(res,400,{error:"اطلاعات نامعتبر است"})}});return}
 reply(res,404,{error:"Not found"});
}).listen(port,()=>console.log(`Open http://localhost:${port}`));
