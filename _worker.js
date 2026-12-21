// A published lesson has a padded 32 KiB UTF-8 header followed by the original MP3.
const headerSize = 32768;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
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
    if(legacy && ext==="json") return missing();
    const key=id+(legacy?".mp3":".tlcc");
    const base=legacy?0:headerSize;
    const meta=legacy?await env.AUDIO.head(key):await env.AUDIO.get(key,{range:{offset:0,length:base}});
    if(!meta || meta.size<=base) return missing();
    const size=meta.size-base;
    if(!legacy){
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
      "Accept-Ranges":"bytes", "Cache-Control":"public, max-age=300",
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
