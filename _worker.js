// A published lesson has a padded 32 KiB UTF-8 header followed by the original MP3.
const headerSize = 32768;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if(url.pathname.startsWith("/admin")){
      const page=await env.ASSETS.fetch(request);
      const res=new Response(page.body,page);
      res.headers.set("Content-Security-Policy","frame-ancestors 'none'; base-uri 'none'; form-action 'self'; connect-src 'self'; object-src 'none'");
      res.headers.set("Cache-Control","no-store");
      return res;
    }
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/listen' || /^\/L\d\d-S\d\d-[PE]\d\d(?:\.html)?$/.test(url.pathname))) {
      const page = url.pathname === '/' ? await homepage(request,env) : await env.ASSETS.fetch(request);
      if (page.status !== 200 || !page.headers.get('Content-Type')?.includes('text/html')) return page;
      let added = false;
      const localized = new HTMLRewriter().on('title', {
        // Several standalone exercises omit the optional head tag.
        element(title) {if (added) return; added = true; title.before('<script defer src="/student-language.js"></script>', {html:true});}
      }).transform(page);
      localized.headers.delete('ETag');
      localized.headers.set('Cache-Control','no-cache');
      return localized;
    }
    if(url.pathname==='/')return homepage(request,env);
    if(url.pathname.startsWith("/api/")){
      try{return await api(request,env,url.pathname.slice(5))}
      catch(e){return e instanceof Response?e:reply({error:"Could not complete the request. Please try again."},500)}
    }
    if(url.pathname==="/exercise"){
      const id=url.searchParams.get("id");
      if(/^L\d\d-S\d\d-E\d\d$/.test(id)){
        const r=await env.DB.prepare("SELECT live FROM resources WHERE id=?").bind(id).first();
        if(r?.live)return Response.redirect(origin+JSON.parse(r.live).target,302);
      }
      return new Response("Exercise unavailable",{status:404});
    }
    if (url.pathname === "/listen/") {
      url.pathname = "/listen";
      return Response.redirect(url.toString(), 302);
    }
    if (!url.pathname.startsWith("/audio/")) return env.ASSETS.fetch(request);
    const match = /^\/audio\/(L\d{2}-S\d{2}-A\d{2})\.(mp3|json)$/.exec(url.pathname);
    const missing = () => new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
    if (!match) return missing();
    if (!["GET","HEAD"].includes(request.method))
      return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
    if (!env.AUDIO) return new Response(null,{status:503});
    const [,id,ext]=match;
    const legacy=id==="L01-S04-A01";
    
    let published;
    if(env.DB){
      try{
        const row=await env.DB.prepare("SELECT live FROM resources WHERE id=?").bind(id).first();
        if(row&&!row.live)return missing();
        if(row)published=JSON.parse(row.live);
      }catch{}
    }
    if(legacy && !published && ext==="json") return missing();
    if(published&&ext==="json"){
      const {title,prompt,transcript,slide,bookPage,titleEs,promptEs}=published;
      return new Response(request.method==="HEAD"?null:JSON.stringify({id,title,prompt,transcript,slide,bookPage,titleEs,promptEs}),{headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
    }
    const key=published?.file||id+(legacy?".mp3":".tlcc");
    const base=(legacy||published)?0:headerSize;
    const meta=!base?await env.AUDIO.head(key):await env.AUDIO.get(key,{range:{offset:0,length:base}});
    if(!meta || meta.size<=base) return missing();
    const size=meta.size-base;
    if(base){
      let lesson;
      try { lesson=JSON.parse(await meta.text()); } catch { return missing(); }
      if(lesson.format!=="TLCC1" || lesson.id!==id || lesson.bytes!==size ||
         !["title","prompt","transcript"].every(k=>typeof lesson[k]==="string")) return missing();
      if(ext==="json") return new Response(request.method==="HEAD"?null:JSON.stringify(lesson),{
        headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-cache","X-Content-Type-Options":"nosniff"}
      });
    }
    const headers = new Headers({
      "Content-Type":"audio/mpeg", "Content-Length":String(size),
      "Accept-Ranges":"bytes", "Cache-Control":published?"no-store":"public, max-age=300",
      "X-Content-Type-Options":"nosniff", "ETag":meta.httpEtag
    });
    if(request.method==="HEAD") return new Response(null,{headers});
    const ifRange=request.headers.get("If-Range");
    const range=/^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("Range")||"");
    let options={range:{offset:base,length:size}};
    let status=200;
    if (range && (range[1]||range[2]) && (!ifRange||ifRange===meta.httpEtag)) {
      const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
      const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1;
      if(start>end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
      options.range={offset:base+start,length:end-start+1};
      status=206;
      headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
      headers.set("Content-Length",String(options.range.length));
    }
    const object=await env.AUDIO.get(key,{...options,onlyIf:{etagMatches:meta.etag}});
    if(!object?.body) return new Response(null,{status:503});
    return new Response(object.body,{headers,status});
  }
};

const origin = "https://learn.tlccmx.com";
const reply=(value,status=200,headers={})=>Response.json(value,{status,headers:{"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff",...headers}});
const fail=(message,status=400)=>{throw reply({error:message},status)};
const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,"0")).join("");
const digest=async key=>btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(key)))));
let ready;
async function setup(db){
  const key=randomKey();
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS staff (id TEXT PRIMARY KEY,name TEXT UNIQUE COLLATE NOCASE,hash TEXT UNIQUE,activation TEXT)"),
    db.prepare("CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY,staff TEXT,expires INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS resources (id TEXT PRIMARY KEY,draft TEXT,live TEXT,rev INTEGER,updated INTEGER)")
  ]);
  const original=JSON.stringify({"level":1,"session":4,"type":"A","programme":"General English","minimumLevel":1,"access":"public","title":"Jack and Emma","titleEs":"Jack y Emma","prompt":"Listen to Jack and Emma. Where does Emma live? What about Paul?","promptEs":"Escucha a Jack y a Emma. ¿Dónde vive Emma? ¿Y Paul?","transcript":"Jack: Hello, my name’s Jack Thompson.\nEmma: Nice to meet you, Jack. I’m Emma Harris, and this is my brother Paul.\nJack: Nice to meet you too, Emma. Where are you from?\nEmma: We’re from Manchester, but I live here in London.\nJack: Does your brother live here too?\nEmma: No, he doesn’t. He lives in Manchester.","slide":4,"bookPage":null,"file":"L01-S04-A01.mp3","featured":true});
  await db.prepare('INSERT OR IGNORE INTO resources VALUES(?,?,?,1,?)').bind('L01-S04-A01',original,original,Date.now()).run();
  await db.prepare("INSERT OR IGNORE INTO staff VALUES('owner','Owner',?,?)").bind(await digest(key),key).run();
}
async function api(req,env,path){
  const db=env.DB;
  if(new URL(req.url).origin!==origin||!db)fail("Use the TLCC Learn staff site.",403);
  if(!ready)ready=setup(db).catch(e=>{ready=null;throw e});
  await ready;
  const q=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql);
  const post=req.method==="POST";
  if((!post&&req.method!=="GET")||(post&&req.headers.get("Origin")!==origin))fail("Request denied.",403);
  const read=async()=>{
    if(!post||req.headers.get("Content-Type")!=="application/json"||+req.headers.get("Content-Length")>90000)fail("Invalid request");
    const body=await req.json().catch(()=>null);
    if(!body||typeof body!=="object")fail("Invalid data");
    return body;
  };
  const cookie="__Host-academic";
  const flags="; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=";
  if(path==="login"){
    const {key}=await read();
    if(!/^[a-f0-9]{64}$/.test(key))fail("Check your staff key.",401);
    const user=await q("SELECT id FROM staff WHERE hash=?",await digest(key)).first();
    if(!user)fail("Check your staff key.",401);

    const token=randomKey();
    await db.batch([q("DELETE FROM sessions WHERE expires<=?",Date.now()),q("UPDATE staff SET activation=NULL WHERE id=? AND activation IS NOT NULL",user.id),
      q("INSERT INTO sessions VALUES(?,?,?)",await digest(token),user.id,Date.now()+28800000)]);
    return reply({ok:true},200,{"Set-Cookie":cookie+"="+token+flags+"28800"});
  }
  const token=/(?:^|; *)__Host-academic=([a-f0-9]{64})(?:;|$)/.exec(req.headers.get("Cookie")||"")?.[1];
  const hash=token&&await digest(token);
  const user=hash&&await q("SELECT staff.id,name FROM sessions JOIN staff ON sessions.staff=staff.id WHERE sessions.hash=? AND expires>?",hash,Date.now()).first();
  if(!user)fail("Please sign in.",401);
  const owner=user.id==="owner";
  if(path==="logout"&&post){
    await q("DELETE FROM sessions WHERE hash=?",hash).run();
    return reply({},200,{"Set-Cookie":cookie+"="+flags+"0"});
  }
  if(path==="team"&&owner){
    const {name,remove}=await read();
    if(remove&&remove!=="owner"){
      await db.batch([q("DELETE FROM staff WHERE id=? AND id!='owner'",remove),q("DELETE FROM sessions WHERE staff=?",remove)]);
      return reply({});
    }
    if(typeof name!=="string"||!name.trim()||name.length>60)fail("Enter a name.");
    const key=randomKey();
    const result=await q("INSERT OR IGNORE INTO staff VALUES(?,?,?,NULL)",crypto.randomUUID(),name.trim(),await digest(key)).run();
    if(!result.meta.changes)fail("Name already in use.");
    return reply({key});
  }
  if(path==="list"&&!post){
    const rows=(await q("SELECT id,rev,json_extract(draft,'$.slide') slide,json_extract(draft,'$.bookPage') bookPage,json_extract(draft,'$.title') title,live IS NOT NULL published,live IS NOT draft changed,json_extract(live,'$.featured') featured FROM resources ORDER BY updated DESC").all()).results;
    return reply({name:user.name,rows,team:owner?(await q("SELECT id,name FROM staff WHERE id!='owner'").all()).results:null});
  }
  if(path==="transcribe"&&post){
    const bytes=await mp3(req);
    try{
      let s="";
      for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
      const result=await env.AI.run("@cf/openai/whisper-large-v3-turbo",{audio:btoa(s),language:"en"});
      if(result.text?.trim())return reply({text:result.text.trim()});
    }catch{}
    fail("Transcription failed. Retry, enter the transcript manually, or save a draft.",502);
  }
  const [action,id,extra]=path.split("/");
  if(!/^L\d\d-S\d\d-[AE]\d\d$/.test(id)||extra)fail("Unknown resource.",404);
  const row=await q("SELECT * FROM resources WHERE id=?",id).first();
  const draft=row&&JSON.parse(row.draft);
  if(!post&&row){
    if(action==="edit")return reply({...draft,file:undefined,id,rev:row.rev});
    if(action==="preview"&&draft.file){
      const audio=await env.AUDIO.get(draft.file);
      if(audio)return new Response(audio.body,{headers:{"Content-Type":"audio/mpeg","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
    }
  }
  if(!post||!["draft","publish"].includes(action))fail("Not found.",404);
  const form=await req.formData();
  const val=k=>String(form.get(k)||"").trim();
  const level=Number(id.slice(1,3)),session=Number(id.slice(5,7)),type=id[8];
  const rev=Number(val("rev"));
  if(!level||!session||(!rev&&!id.endsWith("00"))||(rev&&row?.rev!==rev))fail("Reopen the latest version before editing.",409);
  const item={level,session,type,programme:"General English",minimumLevel:level,access:"public",title:val("title"),prompt:val("prompt"),featured:val("featured")==="on",transcript:val("transcript")};
  if(!item.title||item.title.length>120||item.prompt.length>500||item.transcript.length>25000)fail("Check the title, instructions and transcript lengths.");
  let upload;
  if(type==="A"){
    for(const field of ['slide','bookPage']){
      const raw=val(field);
      if(raw && !/^[1-9]\d{0,3}$/.test(raw))fail('Use a slide or page number between 1 and 9999.');
      item[field]=form.has(field)?(Number(raw)||null):(draft?.[field]??null);
    }
    item.titleEs=form.has('titleEs')?val('titleEs'):(draft?.titleEs||'');
    item.promptEs=form.has('promptEs')?val('promptEs'):(draft?.promptEs||'');
    if(item.titleEs.length>120||item.promptEs.length>500)fail('Check the Spanish text lengths.');
    if(action==='publish'&&!item.transcript)fail('A transcript is required. Transcribe again, enter the text or save a draft.');
    upload=form.get("file");
    if(upload?.size){
      const bytes=await mp3(upload);
      item.file="private/"+crypto.randomUUID()+".mp3";
      await env.AUDIO.put(item.file,bytes);
    }else if(draft?.file)item.file=draft.file;
    else fail("Choose an MP3.");
  }else{
    item.target=val("target");
    if(!/^L\d\d-S\d\d-P\d\d(?:\.html)?$/.test(item.target))fail("Use an existing TLCC exercise filename.");
    item.target="/"+item.target.replace(/\.html$/,"");
    const page=await env.ASSETS.fetch(new Request(origin+item.target));
    if(!page.ok||!page.headers.get("content-type")?.includes("text/html"))fail("Exercise page not found.");
  }
  const data=JSON.stringify(item),live=action==="publish"?data:null;
  if(rev){
    const r=await q("UPDATE resources SET draft=?,live=coalesce(?,live),rev=rev+1,updated=? WHERE id=? AND rev=?",data,live,Date.now(),id,rev).run();
    if(!r.meta.changes)fail("Someone else saved first. Reopen the latest version.",409);
    return reply({id,rev:rev+1});
  }
  const prefix=id.slice(0,-2);
  const last=await q("SELECT max(id) latest FROM resources WHERE id LIKE ?",prefix+"%").first();
  let num=Math.max(Number(last?.latest?.slice(-2)||0),prefix==="L01-S04-A"?1:0);
  while(++num<=99){
    const next=prefix+String(num).padStart(2,"0");
    if(type==="A"&&await env.AUDIO.head(next+".tlcc"))continue;
    const r=await q("INSERT OR IGNORE INTO resources VALUES(?,?,?,1,?)",next,data,live,Date.now()).run();
    if(r.meta.changes)return reply({id:next,rev:1});
  }
  fail("No numbers left for this session.",409);
}
async function mp3(input){
  const n=input.size??Number(input.headers?.get("Content-Length"));
  if(!n||n>8*1024*1024)fail("Choose an MP3 up to 8 MB.");
  const bytes=new Uint8Array(await input.arrayBuffer());
  if(bytes.length!==n||!(bytes[0]===255&&(bytes[1]&224)===224||String.fromCharCode(...bytes.slice(0,3))==="ID3"))fail("Invalid MP3.");
  return bytes;
}

async function homepage(req,env){
  const page=await env.ASSETS.fetch(req);
  if(!env.DB||req.method!=="GET"||!page.ok)return page;
  try{
    const rows=(await env.DB.prepare("SELECT id,live FROM resources WHERE json_extract(live,'$.featured')=1 OR (id='L01-S04-A01' AND live IS NOT NULL) ORDER BY id").all()).results;
    if(!rows.length)return page;
    const esc=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
    const groups=new Map();
    const dual=(en,es)=>es?'<span class="ref-en">'+esc(en)+'</span><span class="ref-es">'+esc(es)+'</span>':esc(en);
    for(const {id,live} of rows){
      const {title,prompt,titleEs,promptEs,slide,bookPage,featured}=JSON.parse(live);
      if(!featured)continue;
      const refs=[slide&&dual('Slide '+slide,'Diapositiva '+slide),bookPage&&dual('Book p. '+bookPage,'Libro pág. '+bookPage)].filter(Boolean).join(' · ');
      const level=+id.slice(1,3),audio=id[8]==="A";
      groups.set(level,(groups.get(level)||"")+'<article class="card"><div class="art" aria-hidden="true"><span>'+(audio?'🎧':'📝')+'</span><span>💬</span></div><div class="card-body"><span class="pill">SESSION '+Number(id.slice(5,7))+' · '+(audio?'LISTENING':'EXERCISE')+'</span>'+(refs?'<div class="audio-ref">'+refs+'</div>':'')+'<h3>'+dual(title,titleEs)+'</h3><p>'+dual(prompt,promptEs)+'</p><a class="button" href="'+(audio?'/listen?audio=':'/exercise?id=')+id+'">▶ '+(audio?'Listen now':'Play activity')+'</a></div></article>');
    }
    let html="";
    for(const [level,cards] of groups)if(level!==1)html+='<div class="heading"><h2>Level '+level+'</h2></div><div class="grid">'+cards+'</div>';
    let source=page;
    if(rows.some(r=>r.id==='L01-S04-A01')){
      // The original static card is replaced only once its published record exists.
      const html=(await page.clone().text()).replace(/<article class="card">(?:(?!<\/article>)[\s\S])*?listen\?audio=L01-S04-A01"[\s\S]*?<\/article>/,'');
      const headers=new Headers(page.headers);headers.delete('Content-Length');headers.delete('Content-Encoding');
      source=new Response(html,{headers});
    }
    const response=new HTMLRewriter().on('head',{element(el){el.append('<style>.ref-es,html[lang^=es] .ref-en{display:none}html[lang^=es] .ref-es{display:inline}.audio-ref{margin-top:9px;font-weight:700;color:#23496d;font-size:.93rem}</style>',{html:true})}}).on(".grid",{element(el){el.append(groups.get(1)||"",{html:true});el.after(html,{html:true})}})
      .on(".count",{element(el){el.setInnerContent((3+rows.filter(r=>r.id.startsWith("L01")).length)+" activities available")}}).transform(source);
    response.headers.delete("ETag");response.headers.set("Cache-Control","no-store");
    return response;
  }catch{return page}
}
