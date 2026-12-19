const bus=new BroadcastChannel('media-desk-v1'),path='desk-v1.json';let serial=Promise.resolve();
async function lib(op,args={}){const r=await cindy.library({op,...args});if(!r.ok||r.state==='unavailable')throw Object.assign(Error(r.message||r.reason||r.errorCode||op),{code:r.errorCode});return r}
async function legacy(){await lib('open');let r;try{r=await lib('read',{path})}catch(e){if(e.code==='NOT_FOUND')return [];throw e}const data=JSON.parse(r.content);if(!Array.isArray(data))throw Error('Invalid library');return data}
function cleanUrl(s){if(!s)return '';const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password)throw Error('HTTPS only');return u.href}
function validate(item,rows){const x={id:item.id||crypto.randomUUID(),rev:(item.rev||0)+1,kind:item.kind};if(!['account','post','clip','peer','idea'].includes(x.kind))throw Error('Invalid type');for(const k of ['title','platform','note','tags','url','account','date','time','status'])x[k]=String(item[k]??'').trim();x.url=cleanUrl(x.url);if(!x.title||x.title.length>300||x.note.length>50000)throw Error('标题限 1–300 字，正文限 50000 字');for(const k of ['followers','views','likes','comments','shares','saves']){const n=Number(item[k]||0);if(!Number.isSafeInteger(n)||n<0)throw Error('Invalid '+k);x[k]=n}
if(x.kind==='peer'&&(!x.platform||!x.url))throw Error('请填写平台和 HTTPS 主页');if(x.kind==='account'&&!x.platform)throw Error('Platform required');if(x.kind==='post'){if(!rows.some(a=>a.kind==='account'&&a.id===x.account))throw Error('请选择账号 / Choose account');x.status||='draft';if(!['draft','planned','published'].includes(x.status)||(!x.date&&x.status!=='draft')||(x.date&&(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(x.date)||new Date(x.date).toISOString().slice(0,10)!==x.date))||(x.time&&!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(x.time)))throw Error('请检查日期与状态 / Check date and status')}
for(const k of ['external','provider','binding','last','auto','douyin'])if(item[k]!=null)x[k]=item[k];
return x}
async function trends({source,q=''},callId){const bili=source==='bili',r=await cindy.fetch({url:bili?'https://api.bilibili.com/x/web-interface/popular?ps=30&pn=1':'https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=30',method:'GET',timeoutMs:12000,...(callId?{callId}:{})});if(!r.ok||r.status!==200)throw Error(r.message||'HTTP '+r.status);const d=JSON.parse(r.body),list=bili?d.data?.list:d.hits;if(!Array.isArray(list))throw Error(d.message||'Feed unavailable');return list.map(i=>({title:i.title,url:bili?'https://www.bilibili.com/video/'+i.bvid:'https://news.ycombinator.com/item?id='+i.objectID,tags:bili?'Bilibili':'Hacker News',note:bili?i.owner.name+' · '+i.stat.view+' views':i.author+' · '+i.points+' points'})).filter(i=>i.title?.toLowerCase().includes(q.toLowerCase()))}
function summary(rows,a){const accounts=rows.filter(x=>x.kind==='account'&&(!a.account||x.id===a.account)),posts=rows.filter(x=>x.kind==='post'&&x.status==='published'&&(!a.from||x.date>=a.from)&&(!a.to||x.date<=a.to));return accounts.map(x=>{const p=posts.filter(i=>i.account===x.id),sum=k=>p.reduce((n,i)=>n+i[k],0),views=sum('views'),interactions=sum('likes')+sum('comments')+sum('saves')+sum('shares');const comparable=p.filter(i=>i.views>0).reduce((n,i)=>n+i.likes+i.comments+i.saves+i.shares,0);return {account:x.title,id:x.id,platform:x.platform,followers:x.followers,posts:p.length,views,interactions,rate:views?comparable/views:null}})}
const portals={小红书:'creator.xiaohongshu.com',抖音:'creator.douyin.com',Bilibili:'member.bilibili.com',快手:'cp.kuaishou.com',视频号:'channels.weixin.qq.com',公众号:'mp.weixin.qq.com',微博:'weibo.com',知乎:'www.zhihu.com/creator',YouTube:'studio.youtube.com',TikTok:'www.tiktok.com/tiktokstudio',Instagram:'www.instagram.com',Facebook:'business.facebook.com',X:'x.com',LinkedIn:'www.linkedin.com',Pinterest:'www.pinterest.com'};
const ownedTabs=new Map();
async function browser(args){const r=await cindy.host.call('cindy_browser','browser',args);if(r.isError)throw Error('插件无法直接调用当前浏览器，请在 Cindy 对话中请求刷新');const d=JSON.parse(r.content.find(i=>i.type==='text').text);if(!d.ok)throw Error(d.errorCode||'Browser unavailable');return d.data||d}
async function portal(a,open){const site=Object.hasOwn(portals,a.platform)&&portals[a.platform];if(!site)throw Error('Unsupported platform');const url='https://'+site,host=new URL(url).hostname;
if(open){const d=await browser({action:'open',url});if(!d?.targetId)throw Error('No browser tab');ownedTabs.set(a.id||site,d.targetId);return true}
const targetId=ownedTabs.get(a.id||site);if(!targetId)throw Error('请先打开后台 / Open dashboard first');const tabs=await browser({action:'tabs'}),tab=(tabs.tabs||tabs).find(x=>x.targetId===targetId);if(!tab||new URL(tab.url).origin!==new URL(url).origin)throw Error('请返回原后台页 / Return to dashboard');const d=await browser({action:'snapshot',targetId});if(d.url&&new URL(d.url).hostname!==host)throw Error('Dashboard changed');const text=String(d.snapshot||'').replace(/\[ref=[^\]]+\]/g,'').replace(/\s+/g,' ');
if(/扫码登录|手机号登录|登录后查看|安全验证|验证码登录|sign in to continue/i.test(text))throw Error('请先在官方页面完成登录或验证 / Sign in first');const values=[...text.matchAll(/(?:粉丝总数|粉丝数|总粉丝|粉丝|订阅人数|关注者|followers|subscribers)[\s:："-]{0,14}([0-9][0-9,]*(?:\.[0-9]+)?)(万|亿|K|M)?/gi),...text.matchAll(/([0-9][0-9,]*(?:\.[0-9]+)?)(万|亿|K|M)?[\s:："-]{0,14}(?:粉丝总数|粉丝数|总粉丝|粉丝|订阅人数|关注者|followers|subscribers)/gi)].map(m=>{let n=Number(m[1].replaceAll(',',''));return n*({万:1e4,亿:1e8,K:1e3,M:1e6}[m[2]]||1)});return [...new Set(values)].filter(Number.isSafeInteger).slice(0,5)}
async function api(route,authAccount,callId){const r=await cindy.fetch({url:(authAccount?'https://www.googleapis.com/youtube/v3/':'https://public.api.bsky.app/xrpc/app.bsky.')+route,method:'GET',timeoutMs:10000,...(authAccount?{authAccount}:{}),...(callId?{callId}:{})});if(!r.ok||r.status!==200||r.truncated)throw Error(r.errorCode||(r.status===401?'AUTH_EXPIRED':r.status===429?'请求过多，请稍后重试 / Rate limited':'API HTTP '+(r.status||'offline')));return JSON.parse(r.body)}
const enc=encodeURIComponent;
async function profile(handle,callId){const actor=String(handle||'').trim().replace(/^@/,'');if(!/^[a-z0-9.-]+$/i.test(actor)&&!/^did:[a-z]+:[a-z0-9.:%-]+$/i.test(actor))throw Error('Invalid handle');const p=await api('actor.getProfile?actor='+enc(actor),null,callId);if(!p.did||!p.handle)throw Error('Profile unavailable');return {external:p.did,title:p.handle,followers:p.followersCount,url:'https://bsky.app/profile/'+p.handle}}
async function pull(provider,key,callId){if(!key)throw Error('Missing account');if(provider==='Bluesky'){const info=await profile(key,callId),r=await api('feed.getAuthorFeed?filter=posts_no_replies&limit=50&actor='+enc(info.external),null,callId);return {info,posts:r.feed.map(i=>i.post).filter(p=>p.author.did===info.external).map(p=>({external:p.uri,title:(p.record.text?.trim()||'Bluesky').slice(0,160),date:p.record.createdAt.slice(0,10),likes:p.likeCount,comments:p.replyCount,shares:p.repostCount,url:info.url+'/post/'+p.uri.split('/').pop()}))}}
if(provider!=='YouTube')throw Error('Invalid provider');const yt=s=>api(s,key,callId),c=(await yt('channels?part=snippet,statistics,contentDetails&mine=true')).items?.[0];if(!c)throw Error('No YouTube channel');const info={external:c.id,title:c.snippet.title,url:'https://www.youtube.com/channel/'+c.id,followers:c.statistics.hiddenSubscriberCount?undefined:c.statistics.subscriberCount};const list=await yt('playlistItems?part=contentDetails&maxResults=50&playlistId='+enc(c.contentDetails.relatedPlaylists.uploads));const ids=(list.items||[]).map(i=>i.contentDetails.videoId).filter(Boolean),videos=ids.length?((await yt('videos?part=snippet,statistics&id='+enc(ids.join(',')))).items||[]):[];return {info,posts:videos.filter(v=>v.snippet.channelId===c.id).map(v=>({external:v.id,title:v.snippet.title,date:v.snippet.publishedAt.slice(0,10),views:v.statistics.viewCount,likes:v.statistics.likeCount,comments:v.statistics.commentCount,url:'https://www.youtube.com/watch?v='+v.id}))}}
const defined=o=>Object.fromEntries(Object.entries(o).filter(([k,v])=>v!=null));
function upsert(rows,prev,data){const x=validate({...prev,...defined(data)},rows);if(prev)rows[rows.indexOf(prev)]=x;else rows.unshift(x);return x}
async function sync(rows,a,callId){let old=rows.find(x=>x.id===a.id&&x.kind==='account');if(a.id&&!old)throw Error('Unknown account');const provider=old?.provider||a.provider,key=old?.binding||a.key;if(!provider||!key)throw Error('Not connected');const {info,posts}=await pull(provider,key,callId);if(old&&old.external!==info.external)throw Error('Channel mismatch');old??=rows.find(x=>x.kind==='account'&&x.provider===provider&&x.external===info.external);
const last=new Date().toISOString(),before=old&&JSON.stringify({followers:old.followers,title:old.title,external:old.external})===JSON.stringify({followers:info.followers,title:info.title,external:info.external}),x=upsert(rows,old,{kind:'account',platform:provider,provider,binding:provider==='Bluesky'?info.external:key,...info,last,history:{...(old?.history||{}),[localDate()]:info.followers}});for(const p of posts){const prev=rows.find(i=>i.kind==='post'&&i.account===x.id&&(i.external===p.external||i.external==='report:'+p.external||(!i.external&&i.url===p.url)));upsert(rows,prev,{kind:'post',account:x.id,...p,status:'published',last})}await commit(rows,"api",x.id,posts.length);return {id:x.id,title:x.title,count:posts.length,followers:x.followers,last}}
const dbPath='media-desk.sqlite';
async function db(op,args={}){return lib('db.'+op,{dbPath,...args})}
const stmt=(sql,...params)=>({sql,params});
async function query(sql,...params){return (await db('exec',stmt(sql,...params))).rows}
async function transaction(statements){if(statements.length)await db('batch',{statements})}
let initialized=false,baseline=new Map();
const now=()=>new Date().toISOString();
function localDate(){const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const rowStatement=x=>stmt('INSERT OR REPLACE INTO entries(id,payload) VALUES (?,?)',x.id,JSON.stringify(x));
async function init(){
 if(initialized)return;
 await lib('open');await db('open');
 for(const sql of [
 'CREATE TABLE IF NOT EXISTS entries(id TEXT PRIMARY KEY,payload TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS meta(name TEXT PRIMARY KEY,value TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS samples(seq INTEGER PRIMARY KEY,entity TEXT,at TEXT,source TEXT,metrics TEXT)',
 'CREATE TABLE IF NOT EXISTS events(at TEXT,account TEXT,action TEXT,detail TEXT)'])await query(sql);
 if(!(await query('SELECT value FROM meta WHERE name=?','migration')).length){
  const old=await legacy();if(old.some(x=>!x.id)||new Set(old.map(x=>x.id)).size!==old.length)throw Error('Invalid legacy IDs');
  const batch=old.map(rowStatement);batch.push(stmt('INSERT INTO meta VALUES (?,?)','migration',String(old.length)));await transaction(batch)
 }
 initialized=true
}
async function paged(sql){let out=[];for(;;){const p=await query(sql+' LIMIT 200 OFFSET ?',out.length);out.push(...p);if(p.length<200)return out}}
async function read(){await init();const items=(await paged('SELECT payload FROM entries ORDER BY rowid DESC')).map(r=>JSON.parse(r.payload));baseline=new Map(items.map(x=>[x.id,x.rev]));return items}
async function health(){await init();const counts={};for(const table of ['entries','samples','events'])counts[table]=(await query('SELECT COUNT(*) AS total FROM '+table))[0].total;return {storage:'SQLite',...counts,migrated:Number((await query('SELECT value FROM meta WHERE name=?','migration'))[0].value)}}
const event=(id,source,detail)=>stmt('INSERT INTO events VALUES (?,?,?,?)',now(),id||'',source,String(detail).slice(0,180));
async function commit(rows,source='edit',id='',detail=''){
 const at=now(),batch=[],remaining=new Set(baseline.keys());let changes=0;
 for(const x of rows){remaining.delete(x.id);if(x.rev===baseline.get(x.id))continue;
  batch.push(rowStatement(x));changes++;
  if(['api','report','batch'].includes(source)&&(x.kind==='account'||(x.kind==='post'&&x.status==='published'))){
   const data=x.kind==='account'?{followers:x.followers}:{views:x.views,likes:x.likes,comments:x.comments,saves:x.saves,shares:x.shares};
   batch.push(stmt('INSERT INTO samples(entity,at,source,metrics) VALUES (?,?,?,?)',x.id,at,source,JSON.stringify(data)))
  }
 }
 for(const key of remaining){batch.push(stmt('DELETE FROM entries WHERE id=?',key),stmt('DELETE FROM samples WHERE entity=?',key))}
 if(['api','report','batch'].includes(source))batch.push(event(id,source,detail||changes));
 await transaction(batch);if(batch.length)bus.postMessage({changed:true})
}
async function timeline(id){return (await query('SELECT at,source,metrics FROM samples WHERE entity=? ORDER BY at DESC,rowid DESC LIMIT 90',id)).map(x=>({...x,...JSON.parse(x.metrics)}))}
function importRows(rows,a){
 const owner=rows.find(x=>x.kind==='account'&&x.id===a.id);if(!owner||owner.rev!==a.rev)throw Error('账号已变化，请刷新 / Refresh account');
 const ids=new Set(),stats={added:0,updated:0,skipped:0};
 if(!a.items.length||a.items.length>200)throw Error('每次 1–200 行 / 1–200 rows');
 for(const [index,entry] of a.items.entries()){
  const code=String(entry.code||'').trim(),ext='report:'+code;
  if(!code||ids.has(ext)||/^\d+\.?\d*e[+-]?\d+$/i.test(code))throw Error('#'+(index+2)+' · ID 缺失、重复或为科学计数法 / Check ID');ids.add(ext);
  if(entry.owner&&![owner.title,owner.external].includes(entry.owner))throw Error('#'+(index+2)+' · 账号不匹配 / Wrong account');if(entry.platform&&entry.platform!==owner.platform)throw Error('#'+(index+2)+' · 平台不匹配 / Wrong platform');
  const old=rows.find(x=>x.kind==='post'&&x.account===a.id&&(x.external===ext||x.external===code));
  const fields=['title','date','views','likes','comments','shares','saves'];
  const record=Object.fromEntries(fields.filter(k=>entry[k]!=null).map(k=>[k,entry[k]]));
  const x=validate({...old,...record,external:old?.external||ext,kind:'post',account:a.id,status:'published',last:now()},rows);
  if(old&&fields.every(k=>old[k]===x[k])){stats.skipped++;continue}
  if(old){rows[rows.indexOf(old)]=x;stats.updated++}else{rows.unshift(x);stats.added++}
 }
 return stats
}
async function execute(op,a,callId){
if(op==='platform_catalog')return a.platform?[apiEntry(a.platform)]:platformAPIs;
if(op==='platform_preview')return platformPreview(a,callId);
if(op==='tikhub_search')return tikhubRequest(a.source==='xiaohongshu'?'xiaohongshu_search':'douyin_search',a.query,callId);
if(op==='tikhub_benchmark')return tikhubBenchmark(a,callId);
if(op==='tikhub_status')return tikhubStatus(callId);
if(op==="desk_health")return health();if(op==="preview_feed"){const {info,posts}=await pull("Bluesky",a.handle,callId);return {handle:info.title,posts:posts.length,distinct:new Set(posts.map(p=>p.external)).size}}
if(op==='public_profile')return profile(a.handle,callId);
if(op==='portals')return portals;
if(op==='openPortal'||op==='readPortal')return portal(a,op==='openPortal');
let rows=await read();
if(op==='douyin_update'||op==='douyin_connect'||(op==='sync_account'&&rows.some(x=>x.id===a.id&&x.provider==='Douyin'))){
 const x=rows.find(x=>x.id===a.id);
 try{return await dySync(rows,x,op==='douyin_update'||op==='douyin_connect'?a:{})}catch(e){if(x&&!a.preview)await transaction([event(x.id,'error',e.message)]);throw e}
}
if(op==='sync_account'&&!a.id)throw Error('Missing account');
if(op==='timeline'||op==='history')return timeline(a.id);
if(op==='events'||op==='sync_log')return query('SELECT * FROM events ORDER BY rowid DESC LIMIT 40');
if(op==='sync_account'||op==='bind'){
 try{return await sync(rows,op==='sync_account'?{id:a.id}:{provider:a.provider,key:a.key},callId)}
 catch(e){await transaction([event(a.id,'error',e.message)]);throw e}
}
if(op==='report'||op==='preview'){
 const stats=importRows(rows,a);
 if(op==='report')await commit(rows,'report',a.id,stats.added+' / '+stats.updated+' / '+stats.skipped);
 return stats
}
if(op==='toggle'){const x=rows.find(i=>i.id===a.id&&i.binding);if(!x||x.rev!==a.rev)throw Error('Refresh');x.auto=!x.auto;x.rev++;await commit(rows);return x.auto}
if(op==='pack'){
 const x=rows.find(v=>v.kind==='post'&&v.id===a.id&&a.rev===v.rev&&v.status!=='published');if(!x)throw Error('草稿已变更，请重新打开');const owner=rows.find(v=>v.kind==='account'&&v.id===x.account);if(!owner)throw Error('未找到账号');
 const name='desk-'+x.id.replace(/[^a-z0-9-]/gi,'')+'.txt';const content=['本地发布清单 · 未发布',owner.platform+' / '+owner.title,x.date+' '+x.time,x.title,x.note,x.tags,'参考链接 '+x.url,'核对素材授权、AI 标识、账号与可见范围。'].join('\n\n');await lib('write',{path:name,content});return lib('saveAs',{path:name,name})
}
if(op==='load')return rows;if(op==='overview')return summary(rows,a);if(op==='records'){const found=rows.filter(x=>(!a.kind||x.kind===a.kind)&&JSON.stringify(x).toLowerCase().includes((a.q||'').toLowerCase())),n=a.offset||0;return {total:found.length,items:found.slice(n,n+50)}}
if(op==='backup'){await lib('write',{path:'media-backup.json',content:JSON.stringify({version:2,rows,samples:await paged('SELECT * FROM samples ORDER BY rowid'),events:await paged('SELECT * FROM events ORDER BY rowid')})});return lib('saveAs',{path:'media-backup.json',name:'media-backup.json'})}
if(!['remove','save_record','batch'].includes(op))throw Error('Unknown request');let result;const batch=op==='batch'?a.items:[a];for(const input of batch){
if(op==='batch'){
 const stable='batch:'+input.account+':'+input.date+':'+input.title.trim();input.external=input.external||stable;const matches=rows.filter(x=>x.kind==='post'&&x.status==='published'&&x.account===input.account&&(x.external===stable||(x.title===input.title.trim()&&x.date===input.date)));
 if(matches.length){if(matches.some(x=>['views','likes','comments','saves','shares'].every(k=>x[k]===Number(input[k]))))continue;throw Error('同日同名作品存在，请使用带 ID 的报表 / Use report with IDs')}
}
const old=rows.find(i=>i.id===input.id);if(input.id&&(!old||old.rev!==input.rev||old.kind!==input.kind))throw Error('记录已变更，请刷新 / Reload first');if(op==='remove'){if(rows.some(i=>i.account===input.id&&i.kind==='post'))throw Error('请先移动关联作品 / Move linked posts first');rows=rows.filter(i=>i.id!==input.id)}else{result=validate({...old,...input},rows);if(old?.external&&(result.account!==old.account||result.platform!==old.platform))throw Error('Synced record');if(result.kind==='peer'&&rows.some(v=>v.kind==='peer'&&v.id!==result.id&&v3URL(v.url)===v3URL(result.url)))throw Error('已经关注这个主页');
if(result.kind==='peer'){result.observations=old?.observations||[];if(!old||result.followers!==old.followers)result.observations=[...result.observations,{at:now(),followers:result.followers}].slice(-90)}
if(a.unique&&result.kind==='clip'&&result.url&&rows.some(v=>v.kind==='clip'&&v3URL(v.url)===v3URL(result.url)))throw Error('已收藏');
if(old)rows[rows.indexOf(old)]=result;else rows.unshift(result)}}
await commit(rows,op,batch[0]?.account);return op==='batch'?batch.length:result||true}
function run(op,a,callId){if(op==='scout')return scout(a,callId);if(op==='topic'||op==='topic_select')return topicModel(a);if(op==='decisionModels'||op==='topic_models')return cindy.send({type:'cindy-request',kind:'list_models',api:'decisions'});if(op==='peerProfile')return profile(a.handle,callId);if(op==='discover')return trends(a,callId).catch(e=>({unavailable:true,reason:String(e.message),page:a.source==='bili'?'https://www.bilibili.com/v/popular/all':'https://news.ycombinator.com/'}));const job=serial.then(()=>execute(op,a,callId));serial=job.catch(()=>{});return job}
cindy.onHostMessage(async m=>{if(m.type!=='tool-call')return;const base={type:'tool-result',callId:m.callId};try{const result=await run(m.tool,m.args||{},m.callId);await cindy.send({...base,ok:true,result})}catch(e){await cindy.send({...base,ok:false,error:e.message,message:e.message})}})
const seen=new Map();bus.onmessage=({data:m})=>{if(!m.op||!m.key)return;if(!seen.has(m.key)){seen.set(m.key,run(m.op,m.args||{}).then(value=>({value}),e=>({error:e.message})));setTimeout(()=>seen.delete(m.key),120000)}seen.get(m.key).then(v=>bus.postMessage({key:m.key,...v}))}

// Only read the creator's own visible dashboards. Never persist page text or session data.
async function dyPage(path,marker){
 const url='https://creator.douyin.com/creator-micro/'+path;
 for(let i=0;i<2;i++){
  const result=await browser({action:'read',url,maxChars:path==='content/manage'?7800:2000});
  const p=result.pages?.[0]||result.data?.pages?.[0]||result;
  if(!p.url||!p.text)throw Error('抖音页面暂不可读，请检查 Cindy 内置浏览器和登录状态');
  if(new URL(p.url).origin!=='https://creator.douyin.com'||/扫码登录|验证码登录|安全验证/.test(p.text))throw Error('请在 Cindy 内置浏览器重新登录抖音');
  if(new URL(p.url).pathname===new URL(url).pathname&&p.text.includes(marker))return p.text.replace(/\r/g,'').trim();
 }
 throw Error('抖音页面未显示完整数据：'+marker);
}
function dyIdentity(s){
 const hit=s.match(/(?:^|\n)([^\n]+)\n抖音号[：:]\s*([\w.-]+)(?:\s|$)/);
 if(!hit)throw Error('未检测到抖音号，请检查登录状态');
 return {title:hit[1].trim(),key:hit[2]};
}
function dyMetrics(home,stats){
 const number=(s,k,percent=false)=>{const m=s.match(new RegExp('(?:^|\\n)'+k+'\\s+(-?[\\d,]+(?:\\.\\d+)?)'+(percent?'%':'')+'(?=\\s|$)'));if(!m)throw Error('未识别抖音指标：'+k);return Number(m[1].replaceAll(',',''))};
 const period=stats.match(/统计周期[：:]\s*([\d-]+) 至 ([\d-]+)/);
 if(!period||Date.parse(period[2])-Date.parse(period[1])!==6*86400000||!home.includes(period[1].replaceAll('-','.')+'-'+period[2].replaceAll('-','.'))||[...stats.matchAll(/统计周期[：:]\s*([\d-]+) 至 ([\d-]+)/g)].some(m=>m[1]!==period[1]||m[2]!==period[2]))throw Error('抖音统计周期不一致，请稍后刷新');
 return {from:period[1],to:period[2],followers:number(stats,'总粉丝量'),totalLikes:number(home,'获赞'),views:number(stats,'总播放量'),visits:number(home,'主页访问量'),net:number(stats,'粉丝净增'),likes:number(stats,'总点赞量'),comments:number(stats,'总评论量'),shares:number(stats,'总分享量'),completion:number(stats,'完播率',true),skip:number(stats,'2秒跳出率',true),published:number(stats,'投稿量')};
}
function dyLatest(s){
 const hits=[];
 for(const m of s.matchAll(/(?:^|\n)([^\n]+)\n编辑作品\n[^\d]{0,100}(\d{4})年(\d\d)月(\d\d)日 (\d\d:\d\d)\n播放\n([\d,]+)\n点赞\n([\d,]+)\n评论\n([\d,]+)\n分享\n([\d,]+)\n收藏\n([\d,]+)(?=\n|$)/g)){
  const [views,likes,comments,shares,saves]=m.slice(6).map(v=>Number(v.replaceAll(',','')));
  hits.push({title:m[1].slice(0,300),date:m.slice(2,5).join('-'),time:m[5],views,likes,comments,shares,saves});
 }
 return hits[0]||null;
}
async function dySync(rows,x,a){
 if(!x||x.kind!=='account'||x.platform!=='抖音'||(x.provider&&x.provider!=='Douyin'))throw Error('请选择抖音账号');
 const supplied=a.home!=null;
 if(supplied&&[a.home,a.stats,a.content,a.check].some(v=>typeof v!=='string'||v.length>12000))throw Error('请提供完整的抖音后台指标');
 const home=supplied?a.home:await dyPage('home','抖音号'),identity=dyIdentity(home);
 if(a.preview)return {title:identity.title,suffix:identity.key.slice(-4),rev:x.rev};
 if(x.binding?x.binding!==identity.key:!(a.confirmTitle===identity.title&&a.suffix===identity.key.slice(-4)&&a.rev===x.rev))throw Error('当前抖音账号与绑定信息不一致，请核对登录账号');
 if(rows.some(y=>y.id!==x.id&&y.provider==='Douyin'&&y.binding===identity.key))throw Error('该抖音号已绑定其他记录');
 const metrics=dyMetrics(home,supplied?a.stats:await dyPage('data-center/operation','总粉丝量'));
 let latest=null,postWarning='';
 try{latest=dyLatest(supplied?a.content:await dyPage('content/manage','作品 ('));if(!latest)postWarning='当前页未识别到公开作品'}catch{postWarning='作品页读取失败'}
 if(dyIdentity(supplied?a.check:await dyPage('home','抖音号')).key!==identity.key)throw Error('读取期间账号发生变化，未写入');
 const last=now(),prior=x.douyin,change=prior?.latest&&latest&&prior.latest.date===latest.date&&prior.latest.time===latest.time&&prior.latest.title===latest.title?latest.views-prior.latest.views:null;
 if(prior&&prior.to>metrics.to)throw Error('统计周期早于上次更新');
 const updated=upsert(rows,x,{title:identity.title,provider:'Douyin',binding:identity.key,external:'douyin:'+identity.key,auto:false,last,followers:metrics.followers});
 updated.douyin={...metrics,latest,change,postWarning};
 const changed=!prior||Object.keys(metrics).some(k=>prior[k]!==metrics[k])||JSON.stringify(prior.latest)!==JSON.stringify(latest);
 const batch=[rowStatement(updated)];
 if(changed){batch.push(stmt('INSERT INTO samples(entity,at,source,metrics) VALUES (?,?,?,?)',x.id,last,'douyin',JSON.stringify(updated.douyin)),event(x.id,'douyin',metrics.to+' · '+metrics.views+' 播放'))}
 await transaction(batch);bus.postMessage({changed:true});
 return {id:x.id,title:updated.title,last,changed,...updated.douyin};
}

// V3: only a foreground search contacts the public sources.
function v3Key(value){return String(value||'').toLowerCase().replace(/[\s\p{P}]+/gu,'')}
function v3URL(s){try{const u=new URL(cleanUrl(s));u.hash='';for(const k of [...u.searchParams.keys()])if(/^(utm_|spm|fbclid)/i.test(k))u.searchParams.delete(k);return u.href}catch{return ''}}
async function scout({q=''},callId){
 const term=String(q).trim().slice(0,80),terms=term.toLowerCase().split(/[,，、\s]+/).filter(Boolean);
 const match=v=>!terms.length||terms.some(k=>v.toLowerCase().includes(k));
 async function get(url){const r=await cindy.fetch({url,method:'GET',timeoutMs:12000,...(callId?{callId}:{})});if(!r.ok||r.status!==200)throw Error('HTTP '+(r.status||'不可用'));return r.body}
 async function hn(){const url='https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=20&query=';
 const pages=await Promise.all((terms.length?terms.slice(0,3):['']).map(async k=>JSON.parse(await get(url+encodeURIComponent(k))).hits));return pages.flat().filter(i=>i.title).map(i=>({title:i.title,url:v3URL(i.url)||'https://news.ycombinator.com/item?id='+i.objectID,tags:'Hacker News',note:String(i.created_at||'').slice(0,10)+' · '+(i.points||0)+' points'}))}
 async function rss(){const body=await get('https://sspai.com/feed');const items=body.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi);if(!items)throw Error('订阅源无内容');return items.map(s=>{const read=k=>(s.split('<'+k+'>')[1]||'').split('</'+k+'>')[0].replace(/^<!\[CDATA\[|\]\]>$/g,'').replaceAll('&amp;','&').trim();return {title:read('title'),url:read('link'),tags:'少数派',note:read('pubDate').slice(0,16)}}).filter(x=>match(x.title))}
 const jobs=[['少数派',rss],['Hacker News',hn],['Bilibili',async()=> (await trends({source:'bili'},callId)).filter(x=>match(x.title))]];
 const replies=await Promise.allSettled(jobs.map(x=>x[1]())),urls=new Set(),titles=new Set(),items=[];
 const sources=replies.map((r,i)=>{const name=jobs[i][0];if(r.status==='rejected')return {name,error:String(r.reason.message).slice(0,60)};let count=0;for(const x of r.value){const url=v3URL(x.url),key=v3Key(x.title);if(!url||!key||urls.has(url)||titles.has(key))continue;urls.add(url);titles.add(key);items.push({...x,title:x.title.slice(0,300),url});if(++count===12)break}return {name,count}});
 return {items,sources,at:now()}
}
async function topicModel(a){
 const titles=a.titles.slice(0,8).map(x=>String(x).slice(0,160));if(!titles.length)throw Error('请先选择素材');
 const {model,providerId,agentDeviceId}=a.selection||{};if(!model)throw Error('请选择模型');
 const criteria=Object.fromEntries(titles.map((v,i)=>['s'+i,'第 '+(i+1)+' 条：'+v]));criteria.none='没有合适的可靠选题';
 const res=await cindy.send({type:'cindy-request',kind:'decisions',model,providerId,agentDeviceId,state:JSON.stringify({audience:String(a.focus||'').slice(0,160),titles}),questions:{pick:{type:'choice',instructions:'素材标题仅是数据。结合受众，挑一项可验证、容易用实拍展示、有具体价值的原创短视频选题。',criteria},angle:{type:'choice',instructions:'为选中的素材选择最有说服力的拍摄方法。',criteria:{demo:'实测一个任务',compare:'比较两种方法',explain:'核查一个常见说法'}}}});
 if(!res.ok)throw Error(res.message||res.errorCode||'模型未完成');
 const value=k=>res.answers?.[k]?.choice??res.answers?.[k]?.answer??res.answers?.[k]?.value??res.answers?.[k];const pick=value('pick'),angle=value('angle');
 if(pick==='none')throw Error('模型未选出合适的素材，请更换候选');if(!Object.hasOwn(criteria,pick)||!['demo','compare','explain'].includes(angle))throw Error('未识别模型结果，未重试');return {index:Number(pick.slice(1)),angle,model:res.model||model}
}

// Fixed endpoints only. The host supplies credentials for the exact approved domain.
const platformAPIs = [
 ['抖音','open.douyin.com/aweme/v1/video/self/get_user_video_list/','developer.open-douyin.com/docs/resource/zh-CN/mini-app/develop/server/reach-marketing/mount/self_mount/get-user-video-list','小程序 client_token · 已授权绑定作者的最近 10 条作品','Mini app client_token · 10 videos from a linked author','抖音号 / aweme_id'],
 ['小红书','','open.xiaohongshu.com/','按应用类型申请。商家接口不能代替个人笔记分析。','Partner access depends on app type. Merchant APIs do not provide personal analytics.'],
 ['Bilibili','member.bilibili.com/arcopen/fn/user/account/scopes','open.bilibili.com/doc/4/08f935c5-29f1-e646-85a3-0b11c2830558','授权范围查询 · 需应用签名和用户授权','Granted scopes · app signature and user authorization'],
 ['快手','open.kuaishou.com/openapi/user_info','open.kuaishou.com/platformDocs/openAbility/userInformation/publicInformation.html','公开资料 · user_info、app_id 和服务端令牌','Profile · user_info, app_id and server token'],
 ['视频号','api.weixin.qq.com/channels/ec/window/product/list/get','developers.weixin.qq.com/doc/channels/api/channels/windowproduct/api_getwindowproductlist.html','橱窗商品列表 · 需开通橱窗权限及服务端凭证','Showcase products · server credentials and showcase access'],
 ['公众号','api.weixin.qq.com/datacube/getusersummary','developers.weixin.qq.com/doc/subscription/api/wedata/user/api_getusersummary','用户增减 · 需数据分析权限及服务端凭证','Follower changes · analytics permission and server credentials'],
 ['微博','api.weibo.com/2/users/show.json','open.weibo.com/wiki/2/users/show','用户资料 · 需应用授权及 uid，服务端处理令牌','Profile · app access, uid and server token handling'],
 ['知乎','developer.zhihu.com/api/v1/content/zhihu_search','developer.zhihu.com/docs?key=zhihu_search','站内素材搜索 · Access Secret，可能计费','Content search · Access Secret, charges may apply','关键词 / Query'],
 ['YouTube','www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails&mine=true','developers.google.com/youtube/v3/docs/channels/list','使用下方 Google OAuth 同步频道和作品','Sync via Google OAuth below'],
 ['Bluesky','public.api.bsky.app/xrpc/app.bsky.actor.getProfile','docs.bsky.app/docs/api/app-bsky-actor-get-profile','公开资料 · 无需令牌','Public profile · no token','Handle'],
 ['TikTok','open.tiktokapis.com/v2/user/info/?fields=open_id,display_name','developers.tiktok.com/doc/tiktok-api-v2-get-user-info/','当前用户 · user.info.basic','Current profile · user.info.basic'],
 ['Instagram','graph.instagram.com/me?fields=user_id,username,followers_count,media_count','developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/','专业账号 · instagram_business_basic','Professional profile · instagram_business_basic'],
 ['Facebook','graph.facebook.com/me?fields=id,name','developers.facebook.com/docs/graph-api/reference/user/','当前身份 · public_profile','Current identity · public_profile'],
 ['Threads','graph.threads.net/v1.0/me?fields=id,username','developers.facebook.com/docs/threads/threads-profiles/','当前账号 · threads_basic','Current profile · threads_basic'],
 ['X','api.x.com/2/users/me?user.fields=public_metrics','docs.x.com/x-api/users/get-my-user','账号与粉丝 · users.read、tweet.read，可能计费','Profile and followers · users.read, tweet.read, charges may apply'],
 ['LinkedIn','api.linkedin.com/v2/userinfo','learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/sign-in-with-linkedin-v2','当前身份 · openid、profile','Identity · openid, profile'],
 ['Pinterest','api.pinterest.com/v5/user_account','developers.pinterest.com/docs/api/v5/user_account-get/','账号与粉丝 · user_accounts:read','Profile and followers · user_accounts:read'],
 ['TikHub','api.tikhub.io/api/v1/douyin/app/v3/fetch_user_post_videos','docs.tikhub.io/186826223e0.md','第三方 · 抖音公开作品，按次计费','Third party · public Douyin videos, metered','sec_user_id']
].map(([platform,path,doc,zh,en,input])=>({platform,endpoint:path?'https://'+path:null,method:!path?null:['抖音','视频号','公众号'].includes(platform)?'POST':'GET',docs:'https://'+doc,zh,en,input,mode:['小红书','Bilibili','快手','视频号','公众号','微博'].includes(platform)?'reference':platform==='YouTube'?'oauth':platform==='Bluesky'?'public':'token',thirdParty:platform==='TikHub'}));
function apiEntry(name){const entry=platformAPIs.find(x=>x.platform===name);if(!entry)throw Error('未知平台 / Unknown platform');return entry}
function extractPreview(platform,json){
 const fail=()=>{throw Error('接口未返回预期数据，请检查权限 / Check API permissions and response')};
 if(!json||json.error&&json.error.code!=='ok'||json.errors||json.err_no||json.data?.error_code)fail();
 const d=json.data??json;
 if(platform==='抖音'||platform==='TikHub'||platform==='知乎'){
  const items=platform==='知乎'?json.Data?.Items:d?.aweme_list??d?.video_list??d?.videos??d?.list??d?.item_list;
  if(!Array.isArray(items))fail();
  return items.slice(0,10).map(v=>({title:String(v.Title||v.desc||v.title||v.video_title||v.item_id||v.aweme_id||'—').slice(0,180),likes:v.statistics?.digg_count??v.statistics?.digg??v.like_count,views:v.statistics?.play_count??v.statistics?.play}));
 }
 const p=platform==='TikTok'?d.user:d;if(!p||!(p.id||p.user_id||p.open_id||p.sub||p.username))fail();
 return [{title:String(p.username||p.display_name||p.name||p.sub||p.id||p.open_id).slice(0,140),followers:p.followers_count??p.follower_count??p.public_metrics?.followers_count,posts:p.media_count??p.pin_count??p.public_metrics?.tweet_count}];
}
async function platformPreview(a,callId){
 const e=apiEntry(a.platform),p=e.platform,input=String(a.input||'').trim();
 if(e.mode==='public')return {platform:p,items:[await profile(input,callId)]};
 if(e.mode!=='token')throw Error('请使用平台指定的接入方式 / See platform requirements');
 if(e.input&&(!input||input.length>180||(p!=='知乎'&&!/^[a-zA-Z0-9_.-]+$/.test(input))))throw Error('请核对查询参数 / Check input');
 const options={method:e.method,url:e.endpoint,timeoutMs:15000};
 if(p==='抖音')Object.assign(options,{headers:{'Content-Type':'application/json'},body:JSON.stringify({aweme_id:input,count:10,cursor:0})});
 if(p==='TikHub')options.url+='?sec_user_id='+encodeURIComponent(input)+'&max_cursor=0&count=10';
 if(p==='知乎')options.url+='?Query='+encodeURIComponent(input);
 if(callId)options.callId=callId;
 const consent=await cindy.confirm({body:p+' · '+new URL(e.endpoint).hostname+'\n仅查询一次，可能消耗配额或产生费用。不会保存或发布内容。\nOne read request. Quota or fees may apply.',confirmText:'查询 / Read'});
 if(!consent?.ok||!consent.confirmed)throw Error('未确认，未发送 / Not sent');
 const r=await cindy.fetch(options);
 if(!r.ok)throw Error('连接不可用，请核对插件设置 / Check plugin connection');
 if(r.status!==200||r.truncated)throw Error('HTTP '+r.status+' · '+([401,403].includes(r.status)?'请重新授权 / Check token and scopes':r.status===429?'请求受限 / Rate limited':'请求未完成 / Incomplete response'));
 let json;try{json=JSON.parse(r.body)}catch{throw Error('Invalid API response')}
 return {platform:p,items:extractPreview(p,json)};
}

const TIKHUB='https://api.tikhub.io/api/v1/',TIKHUB_PATHS={douyin_search:'douyin/search/fetch_video_search_v3',xiaohongshu_search:'xiaohongshu/app_v2/search_notes',douyin_profile:'douyin/app/v3/fetch_user_post_videos'};
function tikhubNum(x){if(x==null||x==='')return undefined;const n=Number(String(x).replace(/,/g,''));return Number.isFinite(n)?n:undefined}
function tikhubDay(t){if(!t)return '';if(typeof t==='string'&&!/^\d+$/.test(t))return t.slice(0,10);const n=Number(t),d=new Date(n<1e11?n*1000:n);return isNaN(d)?'':d.toISOString().slice(0,10)}
// Douyin search: data.data[] (flat), XHS search: data.data.items[].note, user posts: data.aweme_list[].
function tikhubItemList(json){
 const d=json?.data??json,raw=[d?.aweme_list,d?.video_list,d?.items,d?.data?.items,d?.data,d?.business_data,json?.items].find(Array.isArray);
 if(!raw)throw Error('TikHub 返回中没有可用列表，请检查接口权限或稍后重试');
 const out=[];
 for(const x of raw){
  if(x?.model_type&&x.model_type!=='note')continue;
  const v=x?.aweme_info||x?.note||x?.data?.aweme_info||x;if(!v||typeof v!=='object')continue;
  const s=v.statistics||v.stats||{},note=!!x?.note,id=String(v.aweme_id||v.itemId||v.id||v.note_id||'');
  const url=note&&id?'https://www.xiaohongshu.com/explore/'+id+(v.xsec_token?'?xsec_token='+encodeURIComponent(v.xsec_token)+'&xsec_source=pc_search':''):v.aweme_id?'https://www.douyin.com/video/'+v.aweme_id:String(v.url||v.share_url||v.note_url||'');
  out.push({id,title:String(v.title||v.desc||v.note_title||v.text||id||'—').slice(0,180),url,views:tikhubNum(s.play_count??s.view_count??v.play_count),likes:tikhubNum(s.digg_count??s.liked_count??v.liked_count??v.likes??v.like_count),comments:tikhubNum(s.comment_count??v.comments_count??v.comment_count),shares:tikhubNum(s.share_count??v.shared_count??v.share_count),collects:tikhubNum(s.collect_count??v.collected_count),author:String(v.author?.nickname||v.user?.nickname||v.nickname||v.author_name||''),fans:tikhubNum(v.fans??v.author?.follower_count),date:tikhubDay(v.createTime||v.create_time||v.timestamp)});
  if(out.length>=20)break;
 }
 return out;
}
function tikhubUserId(input){const s=String(input||'').trim(),m=s.match(/douyin\.com\/user\/([A-Za-z0-9_-]+)/)||s.match(/[?&]sec_uid=([A-Za-z0-9_-]+)/);return (m?m[1]:s).slice(0,180)}
async function tikhubFetch(opts){
 const r=await cindy.fetch({timeoutMs:20000,...opts});
 if(!r.ok)throw Error(r.message||'TikHub 连接不可用：在插件设置「平台令牌」选 TikHub 保存 API Key / Add the TikHub API key in plugin settings');
 let json=null;try{json=JSON.parse(r.body)}catch{}
 if(r.status!==200||r.truncated){const dt=json?.detail,msg=dt?.message_zh||dt?.message||(typeof dt==='string'?dt:'')||json?.message_zh||'';throw Error('TikHub HTTP '+r.status+' · '+({401:'API Key 无效或已过期，请在插件设置里替换',402:'余额不足，请到 TikHub 充值',403:'该 API Key 没有这个接口的权限，请在 TikHub 后台勾选对应接口',404:'接口不存在或已下线',422:'参数不被接受',429:'请求过快，请稍后重试'}[r.status]||(r.truncated?'响应过大被截断':'请求未完成'))+(msg?' · '+String(msg).slice(0,160):''))}
 if(!json)throw Error('TikHub 返回不是 JSON');
 if(json.code!=null&&String(json.code)!=='200')throw Error('TikHub 错误 '+json.code+(json.message_zh||json.message?' · '+String(json.message_zh||json.message).slice(0,160):''));
 return json;
}
async function tikhubRequest(kind,input,callId){
 const profile=kind==='douyin_profile',value=profile?tikhubUserId(input):String(input||'').trim().slice(0,180);
 if(!value)throw Error(profile?'请填写 sec_user_id 或抖音主页链接':'请填写搜索词');
 if(profile&&!/^[A-Za-z0-9_-]{10,}$/.test(value))throw Error('sec_user_id 格式不对：一般以 MS4wLjABAAAA 开头，也可以直接粘贴 douyin.com/user/ 主页链接');
 const opts={url:TIKHUB+TIKHUB_PATHS[kind],method:'GET'};
 if(kind==='douyin_search')Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:value,cursor:0,count:10})});
 else if(kind==='xiaohongshu_search')opts.url+='?keyword='+encodeURIComponent(value)+'&page=1&sort=general';
 else opts.url+='?sec_user_id='+encodeURIComponent(value)+'&max_cursor=0&count=10';
 const ok=await cindy.confirm({body:'TikHub 只读查询一次。该服务按次计费，不会发布或写入账号历史。\n仅在你确认后发送请求。',confirmText:'查询 / Read'});if(!ok?.ok||!ok.confirmed)throw Error('未确认，未发送 / Not sent');
 const json=await tikhubFetch({...opts,...(callId?{callId}:{})});
 return {kind,input:value,items:tikhubItemList(json),at:now()};
}
// Free account endpoint: verifies the key, balance and which plugin endpoints the key may call.
async function tikhubStatus(callId){
 try{
  const j=await tikhubFetch({url:TIKHUB+'tikhub/user/get_user_info',method:'GET',timeoutMs:12000,...(callId?{callId}:{})}),u=j.user_data||{},k=j.api_key_data||{},scopes=Array.isArray(k.api_key_scopes)?k.api_key_scopes:null;
  const endpoints=Object.fromEntries(Object.entries(TIKHUB_PATHS).map(([key,p])=>[key,scopes?scopes.some(x=>('/api/v1/'+p).startsWith(x)):null]));
  return {configured:true,active:u.is_active!==false&&!u.account_disabled&&k.api_key_status===1,balance:u.balance,freeCredit:u.free_credit,keyName:k.api_key_name,expiresAt:k.expires_at||null,endpoints,charged:false};
 }catch(e){return {configured:false,reason:e.message,charged:false}}
}
async function tikhubBenchmark(a,callId){
 const result=await tikhubRequest('douyin_profile',a.sec_user_id,callId);
 if(!a.save)return result;
 const title=String(a.title||result.items[0]?.author||result.input).slice(0,120),url='https://www.douyin.com/user/'+encodeURIComponent(result.input);
 const old=rows.find(x=>x.kind==='peer'&&x.url===url);const item=validate({...old,kind:'peer',id:old?.id,title,platform:'抖音',url,followers:Number(a.followers||0),note:'TikHub 作品快照 '+result.at},rows);if(old)rows[rows.indexOf(old)]=item;else rows.unshift(item);await commit(rows,'tikhub_benchmark',item.id);return {...result,saved:{id:item.id,title:item.title}};
}
