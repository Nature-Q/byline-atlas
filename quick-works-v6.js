(() => {
  "use strict";
  const norm = v => String(v || "").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
  const clean = v => String(v || "").trim();
  const list = v => Array.isArray(v) ? v : [];
  const sourceKey = source => source.toLowerCase().replace(/[^a-z]/g,"");
  function orgClue(c) {
    // A visitor's uncorroborated search hint is never evidence that a candidate works at that institution.
    const value = clean(c.affiliation).split(/\s+·\s+|[;；]/)[0].trim();
    if (value.length<5 || value.length>260 || /待|未知|暂无|未提供|公开档案|未公开|未列出|待补|scholar profile/i.test(value)) return "";
    if (/^(university|hospital|china|institute|united states|department|affiliation unknown|research center)$/i.test(value)) return "";
    return value;
  }
  function linkedIds(c) {
    const prefix=clean(c.id), bag=c.providerIds || {};
    const s2=clean(bag.s2 || (/^S2[:/]/i.test(prefix)?prefix.slice(3):"")).replace(/^S2[:/]/i,"");
    const dblp=clean(bag.dblp || (/^DBLP[:/]/i.test(prefix)?prefix.slice(5):"")).replace(/^DBLP[:/]/i,"");
    const oa=clean(bag.openalex || (/^(A\d+|https?:\/\/(api\.)?openalex\.org\/)/i.test(prefix)?prefix:"")).replace(/^https?:\/\/(?:api\.)?openalex\.org\/(?:authors\/)?/i,"").toUpperCase();
    const fed=window.AtlasFederation.quickAdapters;
    const orcid=fed.candidateOrcid({...c,orcid:c.orcid||bag.orcid||(/^ORCID[:/]/i.test(prefix)?prefix.slice(6):"")});
    return {s2:/^\d{1,20}$/.test(s2)?s2:"",dblp:/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+$/.test(dblp)&&!dblp.includes("..")?dblp:"",oa:/^A\d+$/.test(oa)?oa:"",orcid};
  }
  const nameKeys = name => norm(name).split(" ").filter(Boolean).sort().join(" ");
  function preciseAffiliation(row,c,aff,orcid) {
    const byline=list(row.byline), named=byline.filter(p=>[c.name,...list(c.aliases)].some(n=>nameKeys(n)===nameKeys(p.name)));
    if(named.length!==1||byline.filter(p=>p.isTarget).some(p=>p!==named[0]))return false;
    const mine=named[0];
    if(orcid && mine.orcid && clean(mine.orcid).replace(/^https?:\/\/orcid.org\//,"").toUpperCase()!==orcid)return false;
    const token=norm(aff);
    return token && [...list(mine.affiliations),...list(mine.institutions)].some(i=>{
      const actual=norm(typeof i==="string"?i:i?.name);
      return actual===token || (" "+actual+" ").includes(" "+token+" ");
    });
  }
  function sourceJobs(c,year) {
    if(!c)return [];
    const ids=linkedIds(c),fed=window.AtlasFederation,ad=fed.quickAdapters,aff=orgClue(c);
    const person={...c,orcid:ids.orcid,requestedOrcid:ids.orcid,affiliationHint:aff,clue:aff};
    const jobs=[];
    const add=(name,read,scope)=>jobs.push({name,read,scope});
    if(ids.oa) add("OpenAlex",o=>window.ScholarSource.load("author",{...person,id:ids.oa},o),"按作者 ID 读取");
    for(const provider of ["s2","dblp"]) {
      const key=ids[provider];if(!key)continue;
      const label=provider==="s2"?"Semantic Scholar":"DBLP";
      add(label,async o=>{
        const result=await fed.loadSelectedProfile("author",{...person,provider,id:provider.toUpperCase()+"/"+key},o);
        const coverage=result.coverage.find(s=>s.source===label);
        return {...result,scanned:Math.max(0,coverage.scanned-(o.scanned||0)),sourceHits:coverage.hits,
          records:result.records.filter(r=>list(r.byline).some(p=>p.isTarget))};
      },"按数据库作者 ID 读取；同名误归可逐篇核查");
    }
    if(ids.orcid && ad.publicOrcidEnabled())add("ORCID",o=>ad.orcidWorks(person,o),"读取作者公开登记的成果");
    if(ids.orcid || aff && c.name) {
      // Even a shared university can contain multiple people with exactly the same name.
      // Leave source matches pending unless the author identifier or independent paper evidence confirms them.
      const subset=rows=>ids.orcid?rows:rows.filter(r=>preciseAffiliation(r,c,aff,"")).map(r=>({...r,
        identityBasis:"review",identityPending:true,identityStatus:"review",identityEvidence:"逐篇完整署名和单位相符；同单位可能存在同名作者，需其他证据确认归属。",identityEvidenceUrl:r.evidenceUrl||r.url}));
      add("Crossref",async o=>{
        const batch=await ad.crossrefStream(person,{...o,newest:Boolean(ids.orcid),authorAffiliation:aff},ids.orcid?"orcid":"name");
        return {...batch,records:subset(batch.records)};
      },ids.orcid?"按 ORCID 和发表日期，最新在前":"逐篇匹配完整姓名和本人署名单位");
      if(ids.orcid || /[a-z]/i.test(aff))add("Europe PMC",async o=>{
        const batch=await window.PmcSource.load("author",{...person,provider:"epmc"},{...o,matchAffiliation:true,pageSize:25});
        return {...batch,records:subset(batch.records)};
      },ids.orcid?"按 ORCID 查询 PubMed，最新在前":"按姓名和单位查询 PubMed，逐篇核对");
    }
    return jobs;
  }
  function supports(c){return Boolean(c && (list(c.sampleRecords).length || sourceJobs(c,"").length));}
  function interrupted() {return new DOMException("此次作者读取已取消。","AbortError");}
  function bounded(read,signal) {
    return new Promise((resolve,reject)=>{
      if(signal?.aborted){reject(interrupted());return;}
      const finish=(fn,val)=>{clearTimeout(timer);signal?.removeEventListener("abort",stopped);fn(val);};
      const stopped=()=>finish(reject,interrupted());
      const timer=setTimeout(()=>finish(reject,Error("来源响应超时，可重新刷新。")),12000);
      signal?.addEventListener("abort",stopped,{once:true});
      Promise.resolve().then(read).then(v=>finish(resolve,v),e=>finish(reject,e));
    });
  }
  async function load(c,{cursor=null,year="",signal,onUpdate}={}) {
    const y=clean(year);if(y&&!/^[1-9]\d{3}$/.test(y))throw Error("发表年应为四位数。");
    const signature=JSON.stringify([c?.provider,c?.id,c?.name,y,linkedIds(c||{}),orgClue(c||{})]);
    if(cursor && (cursor.quick6!==signature || !cursor.pages))throw Error("此游标属于其他作者或年份。");
    if(signal?.aborted)throw interrupted();
    const fed=window.AtlasFederation, jobs=sourceJobs(c,y);
    let records=cursor?[]:list(c?.sampleRecords).filter(r=>!y||Number(r.year)===Number(y));
    const coverage=Object.fromEntries(list(cursor?.coverage).map(s=>[s.source,s]));
    const pages={};
    if(!cursor && records.length){
      const source=c.scholarId && /scholar/i.test(c.provider)?"Google Scholar":c.sampleSource||"候选来源书目";
      coverage[source]={source,scanned:records.length,hits:null,status:"imported",more:false,message:"已载入候选关联的题录；仅覆盖当前提供的公开清单。"};
    }
    const todo=jobs.filter(j=>!cursor || Object.hasOwn(cursor.pages,sourceKey(j.name)));
    for(const j of todo){const old=coverage[j.name];coverage[j.name]={source:j.name,status:"loading",scanned:old?.scanned||0,hits:old?.hits??null,more:false,message:j.scope};}
    if(!todo.length&&!Object.keys(coverage).length)coverage["作者书目"]={source:"作者书目",status:"unavailable",scanned:0,hits:null,more:false,message:"暂缺可直读的作者标识或署名单位，可尝试完整检索或补充作者主页。"};
    function state() {
      const latest=Object.values(coverage), limited=latest.some(s=>["error","unavailable","partial","loading"].includes(s.status));
      const nextCursor=!latest.some(s=>s.status==="loading")&&Object.keys(pages).length?{quick6:signature,pages:{...pages},coverage:latest}:null;
      return {records:[...records],coverage:latest,total:records.length,source:"作者档案快速读取",sourceHits:latest.reduce((n,s)=>n+(s.hits||0),0),limited,nextCursor,
        note:"按来源到达次序更新；跨来源题录会去重。"};
    }
    const emit=()=>{if(!signal?.aborted && typeof onUpdate==="function")onUpdate(state());};
    emit();
    await Promise.all(todo.map(async j=>{
      const k=sourceKey(j.name),old=coverage[j.name],scanned=old.scanned;
      try{
        const b=await bounded(()=>j.read({cursor:cursor?.pages?.[k]||null,scanned,year:y,allTypes:true}),signal);
        if(signal?.aborted)throw interrupted();
        records=fed.resolveIdentity(fed.merge(records,b.records),c);
        if(b.nextCursor)pages[k]=b.nextCursor;
        const n=scanned+(Number.isFinite(b.scanned)?b.scanned:b.records.length);
        const hits=Number.isFinite(b.sourceHits)?b.sourceHits:null;
        coverage[j.name]={source:j.name,fetchedAt:new Date().toISOString(),status:b.limited||b.nextCursor||b.partialFailure?"partial":"ok",scanned:n,hits,more:Boolean(b.nextCursor),message:j.scope+(b.limited&&!b.nextCursor?"；来源可继续读取的范围有限":"")};
      }catch(e){
        if(signal?.aborted)throw interrupted();
        coverage[j.name]={source:j.name,status:"error",scanned,hits:old.hits??null,more:false,message:clean(e?.message||e).slice(0,170)||"请稍后重试。"};
        if(cursor?.pages?.[k]){pages[k]=cursor.pages[k];coverage[j.name].more=true;}
      }
      emit();
    }));
    return state();
  }
  window.AtlasQuickWorksV6=Object.freeze({supports,load});
})();
