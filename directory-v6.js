(function(root, factory) {
  if(typeof module==="object" && module.exports)module.exports=factory();
  else root.AtlasDirectoryV6=factory();
})(globalThis,function() {
  "use strict";
  const labels={openalex:"OpenAlex",orcid:"ORCID",s2:"Semantic Scholar",crossref:"Crossref",epmc:"Europe PMC",dblp:"DBLP",scholar:"Google Scholar"};
  const text=(v,max=500)=>typeof v==="string"?v.replace(/\s+/g," ").trim().slice(0,max):"";
  const arr=v=>Array.isArray(v)?v:[];
  const unique=items=>[...new Set(items.filter(Boolean))];
  const personKey=v=>text(v).normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
  const count=v=>Number.isSafeInteger(v)&&v>=0?v:null;
  const profileID=v=>{
    const s=text(v);if(/^[\w-]{12}$/.test(s))return s;
    try{const u=new URL(s);if(u.protocol!=="https:"||!/^scholar\.google\.(?:com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/i.test(u.hostname)||u.pathname!=="/citations")return "";
      const id=u.searchParams.get("user")||"";return /^[\w-]{12}$/.test(id)?id:"";}catch{return "";}
  };
  const scholarURL=id=>"https://scholar.google.com/citations?user="+id;
  const orcid=v=>{const id=text(v).replace(/^https?:\/\/orcid\.org\//i,"").toUpperCase();if(!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(id))return "";
    const c=id.replaceAll("-",""),check=(12-[...c.slice(0,15)].reduce((n,s)=>(n+Number(s))*2,0)%11)%11;return c[15]===(check===10?"X":String(check))?id:"";};
  const doi=v=>{const d=text(v).toLowerCase().replace(/^https?:\/\/(?:dx\.)?doi\.org\//,"");return /^10\.\d{4,9}\/[^\s<>"\\]+$/.test(d)?d:"";};
  const nameMatches=(full,q)=>personKey(full)===personKey(q)||personKey(full.split(" ").reverse().join(" "))===personKey(q);
  function card(source,id,name,details={}) {
    return {id,provider:source,name:text(name),affiliation:"",affiliationHint:"",sourceNames:[labels[source]],topics:[],providerIds:{},paperCount:null,...details};
  }
  function makeURL(host,params){const u=new URL(host);u.search=new URLSearchParams(params).toString();return u;}
  function cleanMarkup(s){
    const entities={amp:"&",apos:"'",quot:'"',lt:"<",gt:">",nbsp:" "};
    return text(String(s||"").replace(/<[^>]*>/g," ").replace(/&(#(?:x[0-9a-f]+|\d+)|\w+);/gi,(full,key)=>{
      if(key[0]!=="#")return entities[key]??full;const n=key[1].toLowerCase()==="x"?parseInt(key.slice(2),16):Number(key.slice(1));
      return Number.isInteger(n)&&n>=32&&n<=0x10ffff?String.fromCodePoint(n):"";
    }),3000);
  }
  const titleURL=id=>scholarURL(id);
  function scholarCard(html,id) {
    const name=cleanMarkup(html.match(/<[^>]+\bid=["']gsc_prf_in["'][^>]*>([\s\S]*?)<\//i)?.[1]);
    if(!name)throw Error("该 Scholar 主页暂未公开返回姓名，可能受访问验证或隐私设置限制。");
    const affiliation=cleanMarkup(html.match(/<div\b[^>]*\bclass=["'][^"']*\bgsc_prf_il\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1]);
    const citeURL=titleURL(id), topics=[...html.matchAll(/<a\b[^>]*\bclass=["'][^"']*\bgsc_prf_inta\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi)].map(m=>cleanMarkup(m[1])).filter(Boolean);
    const img=html.match(/<img\b[^>]*\bid=["']gsc_prf_pup-img["'][^>]*>/i)?.[0]||"";
    let photoUrl="";try{const u=new URL(img.match(/\bsrc=["']([^"']+)["']/i)?.[1]?.replaceAll("&amp;","&")||"",citeURL);
      if(["https://scholar.google.com","https://scholar.googleusercontent.com"].includes(u.origin)&&u.pathname==="/citations"&&u.searchParams.get("view_op")==="view_photo"&&u.searchParams.get("user")===id)photoUrl=u.href;}catch{}
    const sampleRecords=[];
    for(const m of html.matchAll(/<tr\b[^>]*\bclass=["'][^"']*\bgsc_a_tr\b[^"']*["'][^>]*>([\s\S]*?)<\/tr>/gi)){
      const row=m[1], link=row.match(/(<a\b[^>]*\bclass=["'][^"']*\bgsc_a_at\b[^"']*["'][^>]*>)([\s\S]*?)<\/a>/i);if(!link)continue;
      let u;try{u=new URL((link[1].match(/\bhref=["']([^"']+)["']/i)?.[1]||"").replaceAll("&amp;","&"),citeURL);}catch{continue;}
      if(u.origin!=="https://scholar.google.com"||u.pathname!=="/citations"||!u.searchParams.get("citation_for_view")?.startsWith(id+":"))continue;
      const title=cleanMarkup(link[2]);if(!title)continue;
      const meta=[...row.matchAll(/<div\b[^>]*\bclass=["'][^"']*\bgs_gray\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi)].map(x=>cleanMarkup(x[1]));
      const year=Number(cleanMarkup(row.match(/<td\b[^>]*\bclass=["'][^"']*\bgsc_a_y\b[^"']*["'][^>]*>([\s\S]*?)<\/td>/i)?.[1]));
      const cs=cleanMarkup(row.match(/<a\b[^>]*\bclass=["'][^"']*\bgsc_a_ac\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/i)?.[1]).replaceAll(",","");
      const citationEvidence=/^\d+$/.test(cs)?[{source:"Google Scholar",count:Number(cs),url:u.href,observedAt:new Date().toISOString().slice(0,10)}]:[];
      sampleRecords.push({id:"GS/"+u.searchParams.get("citation_for_view"),title,journal:meta[1]||"",authorString:meta[0]||"",authors:(meta[0]||"").split(/,\s*/).filter(Boolean),year:year>=1600&&year<2200?year:null,
        workType:"unknown",roles:[],roleUnknown:true,firstUnit:null,url:u.href,evidenceUrl:u.href,source:"Google Scholar",identityStatus:"supported",identityPending:false,identityBasis:"scholar-profile",identityEvidence:"来自选定学者的公开 Google Scholar 主页，逐篇署名角色尚待核对。",identityEvidenceUrl:citeURL,citationEvidence,provenance:[{source:"Google Scholar",id:u.searchParams.get("citation_for_view"),url:u.href}]});
    }
    return card("scholar","SCHOLAR/"+id,name,{profileUrl:citeURL,scholarId:id,providerIds:{scholar:id},topics,affiliation,photoUrl,sampleRecords,sampleTitle:sampleRecords[0]?.title||"",sampleUrl:sampleRecords[0]?.url||"",detail:"作者公开主页 · 首页 "+sampleRecords.length+" 条"});
  }
  const sources=Object.keys(labels).filter(x=>x!=="scholar");
  function upstream(source,q){
    if(source==="scholar")return scholarURL(q)+"&hl=zh-CN";
    if(source==="openalex")return makeURL("https://api.openalex.org/authors",{search:q,per_page:16,select:"id,display_name,orcid,last_known_institutions,affiliations,works_count,topics"});
    if(source==="s2")return makeURL("https://api.semanticscholar.org/graph/v1/author/search",{query:q,limit:12,fields:"name,affiliations,externalIds,paperCount"});
    if(source==="dblp")return makeURL("https://dblp.org/search/author/api",{q,format:"json",h:12});
    if(source==="orcid"){const words=q.split(/\s+/),quote=x=>'"'+x.replace(/["\\]/g," ")+'"';
      const search=['credit-name:'+quote(q),'other-names:'+quote(q)];if(words.length>1)search.push('(given-names:'+quote(words.slice(0,-1).join(" "))+' AND family-name:'+quote(words.at(-1))+')','(family-name:'+quote(words[0])+' AND given-names:'+quote(words.slice(1).join(" "))+')');return makeURL("https://pub.orcid.org/v3.0/expanded-search/",{q:search.join(" OR "),rows:18});}
    if(source==="crossref")return makeURL("https://api.crossref.org/works",{"query.author":q,rows:18,select:"title,DOI,author,published,container-title,type"});
    if(source==="epmc"){const words=q.split(" "),safe=s=>s.replace(/["\\]/g," ");const terms=[q];if(words.length>1)terms.push(words.at(-1)+" "+words.slice(0,-1).join(" "));return makeURL("https://www.ebi.ac.uk/europepmc/webservices/rest/search",{query:unique(terms).map(x=>'AUTH:"'+safe(x)+'"').join(" OR "),format:"json",resultType:"core",pageSize:12});}
    throw Error("未知目录来源。");
  }
  function personCandidates(source,raw) {
    if(source==="openalex")return arr(raw.results).flatMap(a=>{
      const id=text(a.id).match(/(?:^|\/)(A\d+)$/)?.[1];if(!id||!a.display_name)return [];
      const oi=orcid(a.orcid),ins=arr(a.last_known_institutions).length?arr(a.last_known_institutions):arr(a.affiliations).slice(0,3).map(v=>v.institution);
      return card(source,id,a.display_name,{orcid:oi,providerIds:{openalex:id,...(oi?{orcid:oi}:{})},affiliation:unique(ins.map(i=>text(i?.display_name))).join(" · "),topics:arr(a.topics).slice(0,3).map(t=>text(t.display_name)),paperCount:count(a.works_count),profileUrl:"https://openalex.org/"+id});
    });
    if(source==="orcid")return arr(raw["expanded-result"]).flatMap(a=>{const oi=orcid(a["orcid-id"]),name=[a["given-names"],a["family-names"]].filter(Boolean).join(" ")||a["credit-name"];return oi&&name?card(source,"ORCID/"+oi,name,{orcid:oi,requestedOrcid:oi,providerIds:{orcid:oi},affiliation:unique(arr(a["institution-name"]).map(v=>text(v))).join(" · "),profileUrl:"https://orcid.org/"+oi}):[];});
    if(source==="s2")return arr(raw.data).flatMap(a=>{const id=text(a.authorId),oi=orcid(a.externalIds?.ORCID);return /^\d+$/.test(id)&&a.name?card(source,"S2/"+id,a.name,{providerIds:{s2:id,...(oi?{orcid:oi}:{})},orcid:oi,profileUrl:"https://www.semanticscholar.org/author/"+id,affiliation:arr(a.affiliations).map(v=>text(v)).filter(Boolean).join(" · "),paperCount:count(a.paperCount)}):[];});
    return arr(raw.result?.hits?.hit).flatMap(v=>{const a=v.info||{},name=typeof a.author==="string"?a.author:a.author?.text,id=text(a.url).match(/^https?:\/\/(?:www\.)?dblp\.org\/pid\/([a-zA-Z0-9_./-]+?)(?:\.html)?$/)?.[1];
      const notes=Array.isArray(a.notes?.note)?a.notes.note:[a.notes?.note];return name&&id&&!id.includes("..")?card("dblp","DBLP/"+id,name,{providerIds:{dblp:id},profileUrl:"https://dblp.org/pid/"+id,affiliation:notes.filter(x=>x?.["@type"]==="affiliation").map(x=>text(x.text)).join(" · ")}):[];});
  }
  function paperCandidates(source,raw,q){
    const cr=source==="crossref", works=cr?arr(raw.message?.items):arr(raw.resultList?.result), groups=new Map();
    for(const w of works){
      const sourceAuthors=cr?arr(w.author):arr(w.authorList?.author);
      const byline=sourceAuthors.map(a=>({name:text([cr?a.given:a.firstName,cr?a.family:a.lastName].filter(Boolean).join(" ")),orcid:orcid(cr?a.ORCID:a.authorId?.value),
        institutions:(cr?arr(a.affiliation).map(i=>i?.name):arr(a.authorAffiliationDetailsList?.authorAffiliation).map(i=>i?.affiliation)).map(i=>text(i)).filter(Boolean)}));
      const hits=byline.map((a,i)=>nameMatches(a.name,q)?i:-1).filter(i=>i>=0);if(hits.length!==1)continue;
      const pos=hits[0],mine=byline[pos],oi=mine.orcid,aff=mine.institutions[0]||"",d=doi(cr?w.DOI:w.doi),pm=text(w.pmid||w.id);
      const title=text(cr?w.title?.[0]:w.title,1400),url=d?"https://doi.org/"+d:/^\d+$/.test(pm)?"https://europepmc.org/article/MED/"+pm:"";
      if(!title||!url||!oi&&!aff)continue;
      const pubYear=Number(cr?w.published?.["date-parts"]?.[0]?.[0]:w.pubYear),id=oi?"ORCID/"+oi:"NAME/"+personKey(q)+"/"+personKey(aff);
      const row={id:d||"MED/"+pm,doi:d,title,url,evidenceUrl:url,source:labels[source],year:pubYear||null,journal:text(cr?w["container-title"]?.[0]:w.journalInfo?.journal?.title),workType:cr?(w.type==="journal-article"?"article":text(w.type)):"article",
        roles:pos===0?["first"]:[],roleUnknown:true,firstUnit:null,rawAuthorName:mine.name,authors:byline.map(a=>a.name),byline:byline.map((a,i)=>({...a,institutions:a.institutions.map(name=>({name})),isTarget:i===pos,position:i===0?"first":i===byline.length-1?"last":"middle"})),
        workOrcid:oi,identityPending:!oi,identityStatus:oi?"supported":"review",identityBasis:oi?"work-orcid":"review",identityEvidence:oi?"该篇本人署名行与选定 ORCID 匹配。":"同名作者在该文的署名单位线索，身份待核对。",identityEvidenceUrl:url,provenance:[{source:labels[source],id:d||pm,url}]};
      if(!groups.has(id))groups.set(id,card(source,id,mine.name,{provider:oi?"orcid":"bibliographic",profileUrl:oi?"https://orcid.org/"+oi:url,orcid:oi,providerIds:oi?{orcid:oi}:{},affiliation:aff,affiliationHint:aff,sampleRecords:[],sampleTitle:title,sampleUrl:url,detail:oi?"作者署名附 ORCID":"论文署名单位线索，个人身份待核"}));
      const c=groups.get(id);if(c.sampleRecords.length<4&&!c.sampleRecords.some(p=>p.id===row.id))c.sampleRecords.push(row);
    }
    return [...groups.values()].slice(0,10);
  }
  function validName(q){return typeof q==="string"&&q.length>=2&&q.length<=100&&/\p{L}/u.test(q)&&/^[\p{L}\p{M}\s.,'’·-]+$/u.test(q);}
  async function sourceQuery(source,q,{signal,fetcher=fetch}={}){
    if(source==="scholar"?!/^[\w-]{12}$/.test(q):!sources.includes(source)||!validName(q))throw Error("请输入有效的姓名或主页编号。");
    if(source==="scholar" && fetcher===fetch && typeof window!=="undefined" && !rootHosted())throw Error("请用云端工作台读取该公开主页，或在此导入已保存的 Scholar 网页。");
    const response=await fetcher(upstream(source,q),{headers:{Accept:source==="scholar"?"text/html":"application/json"},signal,credentials:"omit",redirect:"error",referrerPolicy:"no-referrer"});
    if(!response.ok||response.status===202)throw Error(response.status===429?"来源限流，请稍后重试。":"来源暂不可用（HTTP "+response.status+"）。");
    if(source==="scholar")return [scholarCard(await response.text(),q)];
    const data=await response.json();return ["epmc","crossref"].includes(source)?paperCandidates(source,data,q):personCandidates(source,data);
  }
  function combined(batches,q,hint){
    const all=sources.flatMap(s=>batches[s]||[]), seen=new Map(), merged=[];
    // Merge only a shared validated ORCID. If a source returns multiple IDs for it, preserve those separate choices.
    const collisions=new Set(), keys=new Map();
    for(const c of all){if(!c.orcid)continue;const key=c.orcid+"|"+c.provider;const prior=keys.get(key);if(prior&&prior!==c.id)collisions.add(c.orcid);keys.set(key,c.id);}
    for(const c of all){const key=c.orcid&&!collisions.has(c.orcid)?"orcid:"+c.orcid:c.provider+":"+c.id, prev=seen.get(key);
      if(!prev){const next={...c,providerIds:{...c.providerIds},sourceNames:[...c.sourceNames],sampleRecords:[...(c.sampleRecords||[])]};seen.set(key,next);merged.push(next);continue;}
      prev.affiliation||=c.affiliation;prev.affiliationHint||=c.affiliationHint;prev.sampleTitle||=c.sampleTitle;prev.sampleUrl||=c.sampleUrl;
      prev.paperCount??=c.paperCount;Object.assign(prev.providerIds,c.providerIds);prev.sourceNames=unique([...prev.sourceNames,...c.sourceNames]);
      for(const r of c.sampleRecords||[])if(prev.sampleRecords.length<8&&!prev.sampleRecords.some(x=>x.id===r.id))prev.sampleRecords.push(r);
    }
    const rank=c=>(nameMatches(c.name,q)?35:0)+(hint&&personKey(c.affiliation).includes(personKey(hint))?60:0)+(c.provider==="bibliographic"?-12:0)+(c.affiliation?8:0)+(c.sampleTitle?2:0)+(c.orcid?6:0)+Math.min(4,Math.log1p(c.paperCount||0));
    return merged.sort((a,b)=>rank(b)-rank(a)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id)).slice(0,45);
  }
  const memory=new Map();
  async function requestSource(source,q,signal){
    const key=source+"|"+q.toLowerCase(),prior=memory.get(key);
    if(prior&&Date.now()-prior.time<300000)return prior.data;
    const controller=new AbortController(),abort=()=>controller.abort();if(signal?.aborted)throw new DOMException("已取消","AbortError");
    signal?.addEventListener("abort",abort,{once:true});const timer=setTimeout(abort,source==="scholar"?12000:8200);
    try{
      let data;
      if(rootHosted()){
        const u="/api/directory?"+new URLSearchParams({source,q});const r=await fetch(u,{signal:controller.signal,credentials:"omit",referrerPolicy:"no-referrer"});
        if(!r.ok){
          let message;try{message=(await r.json()).error;}catch{}
          // Public services sometimes accept the visitor's connection while their hosted route is unavailable.
          if(source==="scholar" || r.status!==502 || /限流|429|403/.test(message||""))throw Error(message||"来源暂不可用（HTTP "+r.status+"）。");
          data={candidates:await sourceQuery(source,q,{signal:controller.signal}),asOf:new Date().toISOString()};
        }else{
          const payload=await r.json();data={candidates:arr(payload.candidates),asOf:payload.asOf};
        }
      }else{
        data={candidates:await sourceQuery(source,q,{signal:controller.signal}),asOf:new Date().toISOString()};
      }
      if(memory.size>=100)memory.delete(memory.keys().next().value);memory.set(key,{data,time:Date.now()});return data;
    }finally{clearTimeout(timer);signal?.removeEventListener("abort",abort);}
  }
  function rootHosted(){return typeof window!=="undefined"&&Boolean(window.AtlasAIConfig?.directoryRelay);}
  async function resolveScholar(input,{signal}={}){const id=profileID(input);if(!id)throw Error("请输入有效的 Google Scholar 作者主页。");const data=await requestSource("scholar",id,signal);return data.candidates[0]||null;}
  async function search(value,options={},extra={}){
    if(typeof options==="string")options={...extra,affiliation:options};
    const q=text(value,101),hint=text(options.affiliation), signal=options.signal,id=/^https?:|[0-9_-]/i.test(q)?profileID(q):"";
    const active=id?["scholar"]:sources.filter(s=>s!=="orcid"||globalThis.AtlasFederationConfig?.publicOrcidEnabled!==false);
    if(!id&&!validName(q))throw Error("请输入姓名或完整的 Google Scholar 主页。");
    const batches={},states=new Map(active.map(s=>[s,{source:labels[s],key:s,status:"loading",count:0,message:"正在查询"}]));
    function snapshot(){const ss=[...states.values()];return {candidates:id?(batches.scholar||[]):combined(batches,q,hint),sources:ss,statuses:ss};}
    function emit(){if(!signal?.aborted)options.onUpdate?.(snapshot());}
    emit();
    await Promise.all(active.map(async s=>{try{const {candidates,asOf}=await requestSource(s,id||q,signal);if(signal?.aborted)return;batches[s]=candidates;
      states.set(s,{source:labels[s],key:s,status:"ok",count:candidates.length,message:candidates.length?"已返回候选":"未找到候选",asOf});}
      catch(e){if(signal?.aborted)return;states.set(s,{source:labels[s],key:s,status:"error",count:0,message:text(e.name==="AbortError"?"连接超时":e.message,160)});}emit();}));
    if(signal?.aborted)throw new DOMException("已取消","AbortError");return snapshot();
  }
  return Object.freeze({search,resolveScholar,sourceQuery,profileID,validName,sources:[...sources],labels:{...labels}});
});
