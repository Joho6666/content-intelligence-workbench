// Studio keeps only transient searches and previews in memory.
const studio={term:'AI',focus:'大学生 · AI 实战、短视频与接单',results:null,active:false,picked:[],angle:'',model:'',url:'',media:''};
function studioBtn(action,label,id='',cls=''){return '<button type="button" data-op="studio" data-task="'+action+'" data-id="'+esc(id)+'" class="'+cls+'">'+label+'</button>'}
function banner(tag,title,copy,buttons){return '<section class="banner3"><div><small>'+tag+'</small><h2>'+title+'</h2><p>'+copy+'</p></div><div class="inline">'+buttons+'</div></section>'}
function radar(){const r=studio.results;
 return '<section class="box radar"><h2>素材搜索</h2><div class="inline"><input id="term3" maxlength="80" aria-label="搜索关键词" value="'+esc(studio.term)+'" placeholder="AI 剪辑，大学生，接单">'+studioBtn('find',studio.active?'搜索中…':'搜索三站','','primary')+studioBtn('topics','去做选题')+'</div><small>逗号分隔。前三个词用于 Hacker News 搜索，少数派和 B 站从近期内容中筛选。只收藏链接。</small>'+(r?'<div class="inline results3">'+r.sources.map(s=>s.error&&s.name==='Bilibili'?link('https://search.bilibili.com/all?keyword='+encodeURIComponent(r.q),'B 站暂不可用 · 手动搜索'):'<span class="tag" title="'+esc(s.error)+'">'+esc(s.name)+' · '+(s.error?'暂不可用':s.count)+'</span>').join('')+'<small>'+esc(r.q)+' · 已去重</small></div><div class="list3">'+r.items.map((x,i)=>{const saved=rows.some(y=>y.kind==='clip'&&y.url===x.url);return '<div class="row line"><div><small>'+esc(x.tags)+' · '+esc(x.note)+'</small><h2>'+link(x.url,x.title)+'</h2></div>'+(saved?'<small>已收藏</small>':studioBtn('keep','收藏',i))+'</div>'}).join('')+(r.items.length?'':empty('暂无匹配，试试其他关键词或下方平台搜索。'))+'</div>':'')+'</section>'}
function studioEditor(x,field){const peer=x.kind==='peer';let s=field('title',peer?'对标账号名':'选题标题','text',null,true);
 if(peer)s+=field('platform','平台')+field('followers','观察到的粉丝数','number');
 s+=field('url',peer?'主页链接 · HTTPS':'出处链接')+field('tags',peer?'关注方向':'选题方向')+field('note',peer?'值得学习的内容与观察记录':'开场、拍摄步骤与结尾','area',null,true);
 form(peer?'对标账号':'选题卡',s,x.id);if(peer){const f=dlg.querySelector('form').elements;f.url.required=true;f.url.oninput=()=>{const p=parseProfile(f.url.value);if(p?.platform)f.platform.value=p.platform};if(!x.id)f.followers.value='';f.followers.required=true}}
function candidateList(){const map=new Map();for(const x of [...rows.filter(x=>x.kind==='clip'),...(studio.results?.items||[])])if(!map.has(x.url||x.title))map.set(x.url||x.title,x);return [...map.values()]}
function studioPage(){const list=rows.filter(x=>x.kind===({7:'idea',8:'peer',9:'post'})[tab]&&(tab!==9||x.status!=='published'));
 if(tab===9)list.sort(chron);
 let intro='';
 if(tab===7){const sources=candidateList();intro=banner('01　/　选题室','把素材变成一个可拍的问题','选 1–8 条候选。模型挑选素材和拍摄角度，本地生成可编辑的提纲。',btn('new','手写选题','idea')+btn('tab','找素材','2','primary'))+
 '<section class="box choose3"><label>目标受众和内容方向<input maxlength="160" id="focus3" value="'+esc(studio.focus)+'"></label><div class="list3">'+(sources.map((x,i)=>'<label class="rowPick"><input type="checkbox" data-pick="'+i+'" '+(studio.picked.includes(x.url||x.title)?'checked':'')+'><span>'+esc(x.title)+'</span></label>').join('')||empty('先在「发现灵感」搜索，或点右上角「记素材」。'))+'</div><div class="inline">'+(sources.length?studioBtn('ai','AI 选题','','primary')+studioBtn('manual','本地提纲'):'')+'<small>点击 AI 后选择模型，只提交方向与所选标题，使用模型额度。模拟决策可能较慢。</small></div></section>'}
 if(tab===8)intro=banner('02　/　对标库','观察同领域创作者','独立记录粉丝与内容变化，不计入自己的账号。Bluesky 可读取公开数据，其他平台手动记录。',btn('new','＋ 添加对标','peer','primary'));
 if(tab===9)intro=banner('03　/　发布准备','本地预览，检查后再交稿','只列出草稿和待发布作品。文件预览仅本次有效，排期不触发上传。',btn('new','＋ 新建草稿','post','primary'));
 return intro+'<div class="row toolbar"><h2>'+({7:'已存选题',8:'对标列表',9:'待处理'})[tab]+' · '+list.length+'</h2></div>'+(list.length?'<div class="grid">'+list.map(x=>{
 const peer=tab===8,post=tab===9,obs=x.observations||[],diff=obs.length>1?x.followers-obs.at(-2).followers:null;
 return '<article><div class="row"><span class="tag">'+esc(peer?x.platform:post?names()[x.status]:x.tags||'选题')+'</span>'+link(x.url,peer?'主页':'出处')+'</div><h2>'+esc(x.title)+'</h2>'+(post?'<small>'+esc(account(x.account)?label(account(x.account)):'未关联')+' · '+esc(x.date+' '+x.time)+'</small>':'')+(peer?'<b class="num">'+fmt(x.followers)+'</b><small>粉丝 · '+(diff==null?'首次记录':(diff>0?'+':'')+diff+' 较上次变化')+'</small>':'')+'<p class="cut">'+esc(x.note)+'</p><footer>'+btn('edit','编辑',x.id)+(peer?studioBtn('observations','历史',x.id)+(x.platform==='Bluesky'?studioBtn('peerRead','读取公开数据',x.id):'')+studioBtn('seed','做选题',x.id):post?studioBtn('preview','发布预览',x.id,'primary'):btn('draft','转为草稿',x.id,'primary'))+'</footer></article>'}).join('')+'</div>':empty(['保存的选题会出现在这里。','添加一个你想持续观察的创作者。','从 AI 选题转成草稿，或直接新建。'][tab-7]))}
function outline(seed,angle,model){const topic=seed.title.slice(0,60),frames={demo:['实测','能帮我省下哪一步？','先展示最终成品，再录屏完成一个具体任务。记录耗时、成本和失败点。'],compare:['对比','换一种做法会更好吗？','先并排展示两个结果。用相同素材、相同目标，比较时间、质量和使用成本。'],explain:['核查','这个说法经得起验证吗？','提出一个可验证的说法。展示原始出处、复现过程和不适用的条件。']};const [tag,q,body]=frames[angle];
 edit({kind:'idea',title:topic+'，'+q,tags:tag,note:[studio.focus,'开场：'+q,body,'结尾：给出适用场景，请观众说出下次想验证的任务。',model?'AI 选材与角度 · '+model:'本地提纲'].join('\n'),url:seed.url})}
function previewPack(x){const owner=account(x.account);if(!owner)throw Error('请选择目标账号');
 popup('发布预览 · 未上传','<div class="box pack3"><span class="tag">'+esc(label(owner))+'</span><p>'+esc(x.date?x.date+' '+x.time:'未排期')+'</p><h2>'+esc(x.title)+'</h2><p>'+esc(x.note||'尚未填写正文')+'</p><b>'+esc(x.tags)+'</b><div id="viewer3"></div><input aria-label="本地文件" id="local3" type="file" accept="video/*,image/*"></div><small>仅在本机预览。导出文本不包含媒体文件。</small><div class="checks3">'+['目标账号与可见范围正确','素材、音乐与肖像授权已核对','标题、话题与 AI 标识已核对'].map(v=>'<label class="rowPick"><input type="checkbox">'+v+'</label>').join('')+'</div><div class="inline">'+studioBtn('pack','导出文案与清单',x.id,'primary')+studioBtn('revise','返回编辑',x.id)+'</div>');
 const file=$('#local3');file.onchange=()=>{const f=file.files[0];if(!f)return;if(studio.url)URL.revokeObjectURL(studio.url);studio.url=URL.createObjectURL(f);const el=document.createElement(f.type.startsWith('video/')?'video':'img');el.controls=true;el.onerror=()=>{if(dlg.open&&$('#viewer3'))$('#viewer3').textContent='此格式或当前宿主不支持预览 · '+f.name};el.src=studio.url;$('#viewer3').replaceChildren(el)};
 dlg.addEventListener('close',()=>{if(studio.url)URL.revokeObjectURL(studio.url);studio.url=''},{once:true})}
function dyCompare(x,data){const points=data.filter(s=>s.source==='douyin').slice(0,14),prev=points[1],d=x.douyin;
 const fields=[['followers','粉丝'],['totalLikes','累计获赞'],['views','7 日播放'],['visits','主页访问'],['net','净增粉丝'],['published','投稿'],['likes','作品点赞'],['shares','分享'],['comments','评论'],['completion','完播率'],['skip','2 秒跳出率']];
 const metrics=fields.map(([k,l])=>{const diff=prev&&Math.round((d[k]-prev[k])*100)/100;const pct=k==='skip'||k==='completion';return '<div class="row line"><span>'+l+'</span><b>'+fmt(d[k])+(pct?'%':'')+'</b><small>'+(prev?(diff>0?'+':'')+diff+(pct?' 个百分点':''):'—')+'</small></div>'}).join('');
 const max=Math.max(1,...points.map(s=>s.views));popup('抖音 · '+x.title,'<p>统计期 '+esc(d.from)+' 至 '+esc(d.to)+'</p><small>'+(prev?'末列与上一次不同的快照比较，滚动周期可能重叠。':'首次记录。指标变化后才会生成第二个快照。')+'</small>'+metrics+'<h2>近 7 天播放 · 历史记录</h2>'+points.map(s=>'<div class="row"><small>'+esc(s.to)+' · '+esc(new Date(s.at).toLocaleString())+'</small><b>'+fmt(s.views)+'</b></div><div class="bar"><div style="width:'+Math.max(0,s.views/max*100)+'%"></div></div>').join(''))}
let pendingTopic=null;
async function chooseAngle(data,selection){const r=await rpc('topic',{titles:data.titles,focus:data.focus,selection});if(tab!==7||dlg.open)return;outline(data.items[r.index],r.angle,selection.name||selection.model)}
async function studioAction(b,id){const op=b.dataset.task,x=account(id);b.disabled=true;
 try{
 if(op==='find'){if(studio.active)return;studio.active=true;const q=studio.term;b.textContent='搜索中…';try{studio.results={...await rpc('scout',{q}),q}}finally{studio.active=false;if(tab===2)render()}return}
 if(op==='keep'){const i=studio.results.items[+id];await rpc('save_record',{...i,kind:'clip',unique:true});await reload();return notify('已存入素材库')}
 if(op==='topics'||op==='seed'){tab=7;filter=query='';if(x){if(x.kind==='peer'){render();return edit({kind:'idea',title:'从「'+x.title+'」的选题角度出发',note:x.note,url:x.url,tags:'对标研究'})}studio.picked=[x.url||x.title]}return render()}
 if(op==='ai'||op==='manual'){
  const items=candidateList().filter(i=>studio.picked.includes(i.url||i.title));if(items.length<1||items.length>8)throw Error('请选择 1–8 条候选素材');if(op==='manual'&&items.length>1)throw Error('本地提纲每次只选一条素材');if(op==='manual')return outline(items[0],'demo');
  const data={items,titles:items.map(i=>i.title),focus:studio.focus};
  if(window.cindyUI?.pickDecisionModel){const {x,y,width,height}=b.getBoundingClientRect();const r=await window.cindyUI.pickDecisionModel({anchor:{x,y,width,height},allowRemote:false});if(r.ok&&r.selection)return await chooseAngle(data,r.selection);if(r.cancelled||r.ok)return}
  const r=await rpc('decisionModels');if(!r.models?.length)throw Error('当前没有可用决策模型，可点「本地提纲」');pendingTopic={data,models:r.models};popup('选择决策模型',r.models.map((m,i)=>studioBtn('pickModel',esc(m.name||m.model)+(m.execution_mode==='llm_simulated'?' · 模拟决策':''),i)).join(''));return
 }
 if(op==='pickModel'){const {data,models}=pendingTopic;dlg.close();return await chooseAngle(data,models[+id])}
 if(op==='observations')return popup(x.title+' · 粉丝记录',(x.observations||[]).slice().reverse().map(v=>'<div class="row line"><small>'+esc(new Date(v.at).toLocaleString())+'</small><b>'+fmt(v.followers)+'</b></div>').join(''));
 if(op==='peerRead'){const p=parseProfile(x.url);if(p?.platform!=='Bluesky'||!p.title)throw Error('请填写 Bluesky 主页地址');const info=await rpc('peerProfile',{handle:p.title});return edit({...x,followers:info.followers})}
 if(op==='preview')return previewPack(x);
 if(op==='revise'){dlg.close();return edit(x)}
 if(op==='pack'){if($('.checks3 input:not(:checked)'))throw Error('请先核对三项发布检查');const r=await rpc('pack',{id,rev:x.rev});return notify(r.cancelled?'已取消':'已导出文本，未上传')}
 if(op==='contrast')return dyCompare(x,await rpc('history',{id}));
 }finally{b.disabled=false}}
document.addEventListener('input',e=>{const el=e.target;if(el.id==='term3')studio.term=el.value;if(el.id==='focus3')studio.focus=el.value;if(el.dataset.pick!=null){const i=candidateList()[+el.dataset.pick],key=i.url||i.title;studio.picked=studio.picked.filter(k=>k!==key);if(el.checked)studio.picked.push(key)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='term3'&&!e.isComposing)$('[data-task=find]').click()});
