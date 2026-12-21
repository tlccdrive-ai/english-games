// Publish a track by adding its exact filename here after uploading it to R2.
const published = new Set(["L01-S04-A01.mp3"]);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/listen/") {
      url.pathname = "/listen";
      return Response.redirect(url.toString(), 302);
    }
    if (!url.pathname.startsWith("/audio/")) return env.ASSETS.fetch(request);
    const key = url.pathname.slice(7);
    if (!published.has(key)) return new Response(null, {status:404});
    if (!["GET","HEAD"].includes(request.method))
      return new Response(null,{status:405,headers:{Allow:"GET, HEAD"}});
    if (!env.AUDIO) return new Response(null,{status:503});
    const meta = await env.AUDIO.head(key);
    if (!meta) return new Response(null,{status:404});
    const size = meta.size;
    const headers = new Headers({
      "Content-Type":"audio/mpeg", "Content-Length":String(size),
      "Accept-Ranges":"bytes", "Cache-Control":"public, max-age=300",
      "X-Content-Type-Options":"nosniff", "ETag":meta.httpEtag
    });
    if(request.method==="HEAD") return new Response(null,{headers});
    const ifRange=request.headers.get("If-Range");
    const range=/^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("Range")||"");
    let options={};
    if (range && (range[1]||range[2]) && (!ifRange||ifRange===meta.httpEtag)) {
      const start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]));
      const end=range[1]&&range[2]?Math.min(size-1,Number(range[2])):size-1;
      if(start>end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
      options.range={offset:start,length:end-start+1};
      headers.set("Content-Range","bytes "+start+"-"+end+"/"+size);
      headers.set("Content-Length",String(options.range.length));
    }
    const object=await env.AUDIO.get(key,{...options,onlyIf:{etagMatches:meta.etag}});
    if(!object?.body) return new Response(null,{status:503});
    return new Response(object.body,{headers,status:options.range?206:200});
  }
};
