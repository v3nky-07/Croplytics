// Local-only sandbox. No credentials, account access or external data requests.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crops=require('./crop-data');
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',json:'application/json',webp:'image/webp'};
const root=path.join(__dirname,'public');
const files=new Set(fs.readdirSync(root).filter(name=>/^[\w.-]+\.(?:html|css|js|json|webp)$/.test(name)));
const stub='<script>window.firebase={auth:{currentUser:null},onAuthStateChanged(a,cb){cb(null)}};</script>'+
    '<style>#loginBtn,#signupBtn,#logoutBtn,#saveResultsBtn{display:none!important}</style>';
const server=http.createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store');
    const json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data));};
    try{
        const route=decodeURIComponent(req.url.split('?')[0]);
        if(route.startsWith('/api/crops/')){
            res.setHeader('X-Crop-Source','bundled');
            const state=route.slice('/api/crops/'.length);
            return json(Object.hasOwn(crops,state)?crops[state]:[]);
        }
        if(route.startsWith('/api/market/'))return json({status:'setup'});
        const file=route==='/'?'index.html':route.slice(1);
        if(!files.has(file)){res.writeHead(404);return res.end();}
        res.setHeader('Content-Type',types[file.split('.').pop()]);
        let body=fs.readFileSync(path.join(root,file));
        if(file==='index.html')body=body.toString().replace(/<script type="module">[\s\S]*?<\/script>/,stub)
          .replace(/<link[^>]*fonts\.(?:google|gstatic)[^>]*>/g,'').replace('GRAINWALA &nbsp; / &nbsp; 02','GRAINWALA · DEMO');
        res.end(body);
    }catch{res.writeHead(400);res.end();}
});
if(require.main===module)server.listen(3000,'127.0.0.1',()=>console.log('Grainwala demo  http://127.0.0.1:3000'));
module.exports=server;
