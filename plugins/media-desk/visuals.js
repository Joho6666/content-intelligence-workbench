const paths={
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 people:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2 M17 5q6 3 0 6m2 4q3 1 3 5',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M16.5 7.5l-3 6-6 3 3-6z',
 folder:'M2 7V5q0-1 2-1h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z M2 10h20',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2 M7 3v4m10-4v4M3 10h18 M8 15h2m4 0h2',
 chart:'M3 3v18h18 M8 16v-5m5 5V5m5 11V8',link:'M9 15l6-6 M10 7l2-2a5 5 0 1 1 7 7l-2 2 M14 17l-2 2a5 5 0 1 1-7-7l2-2',
 events:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2',refresh:'M20 10A8 8 0 0 0 6 6L3 9m0-6v6h6 M4 14a8 8 0 0 0 14 4l3-3m0 6v-6h-6',backup:'M12 3v12m-5-5 5 5 5-5 M3 16v3q0 2 2 2h14q2 0 2-2v-3',
 plus:'M12 5v14M5 12h14', arrow:'M5 12h14m-6-6 6 6-6 6',disk:'M3 15l3-10h12l3 10v4q0 1-1 1H4q-1 0-1-1zM3 14h18m-4 3h.1',pen:'M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5',play:'M3 6q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2zM10 9v6l5-3z',heart:'M12 21 4 13C-3 5 7 0 12 7c5-7 15-2 8 6z',clip:'M5 4q0-1 2-1h10q2 0 2 1v17l-7-5-7 5z'};
function icon(k){return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const icons=['home','people','compass','folder','calendar','chart','link','pen','people','play'];
function shell(){
 const titles=[t('工作台总览','Overview'),t('账号管理','Accounts'),t('发现灵感','Discover'),t('素材库','Clips'),t('草稿与排期','Planner'),t('作品分析','Analytics'),t('平台连接','Connections'),t('AI 选题','AI topics'),t('对标账号','Benchmarks'),t('发布中心','Publishing')];
 const date=new Intl.DateTimeFormat(zh?'zh-CN':'en',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
 $('#heading').innerHTML='<h1>'+titles[tab]+'</h1><small>'+date+'</small>';
 $('#storage').innerHTML=icon('disk')+'<div>'+t('本地作品库','Local library')+'<small>'+accs().length+t(' 个账号，',' accounts, ')+rows.filter(i=>i.kind==='clip').length+t(' 条素材',' clips')+'</small></div>';
 $('#actions').innerHTML=['events','refresh','backup'].map((k,i)=>{const label=[t('同步日志','Activity'),t('刷新','Refresh'),t('导出备份','Backup')][i];return '<button type="button" class="tool" data-op="'+k+'" title="'+label+'" aria-label="'+label+'">'+icon(k)+'</button>'}).join('')+btn('new',icon('plus')+t('记素材','Clip'),'clip','primary');
 const nav=$('nav'),left=nav.scrollLeft;
 nav.innerHTML=[0,1,2,3,7,8,4,9,5,6].map(i=>'<button data-op="tab" data-id="'+i+'" '+(i===tab?'class="on" aria-current="page"':'')+'>'+icon(icons[i])+'<span>'+titles[i]+'</span></button>').join('');nav.scrollLeft=left;
 const current=nav.querySelector('.on');if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=current.offsetLeft-nav.offsetLeft-(nav.clientWidth-current.offsetWidth)/2;
 $('#body').dataset.page=tab;
}
const scene='<svg class="scene" viewBox="0 0 430 268" fill="none" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#87cbd1"/><stop offset="1" stop-color="#ffdf9e"/></linearGradient><clipPath id="frame"><rect x="100" y="46" width="256" height="149" rx="10"/></clipPath></defs><circle cx="239" cy="132" r="122" fill="#e4f3d8"/><circle cx="239" cy="132" r="144" stroke="#fff" stroke-dasharray="3 8" stroke-width="2"/><g transform="rotate(-12 200 130)"><rect x="65" y="53" width="245" height="166" rx="17" fill="#468e79"/><rect x="73" y="61" width="229" height="150" rx="11" fill="#acd3ad"/></g><g transform="rotate(6 223 134)"><rect x="91" y="37" width="274" height="185" rx="18" fill="#fffef6"/><g clip-path="url(#frame)"><path d="M100 46h256v149H100z" fill="url(#sky)"/><circle cx="267" cy="96" r="30" fill="#fff2b6"/><path d="M100 105l47-25 66 45 34-12 56 13 54-33v107H100" fill="#77af98"/><path d="M100 138q45-36 102-5t154-8v77H100" fill="#448980"/><path d="M100 146h257v51H100" fill="#a3d2c4"/><path d="M220 153h62m-77 7h50m-42 8h82m-40 8h36" stroke="#fff7cf" stroke-width="2"/><path d="M100 128q56 7 115 67H100m256-50-81 50h81" fill="#18544a"/><path d="M147 84q7-3 11 2 2-6 10-7m14-11q4 0 7 3 1-4 6-5" stroke="#255c53" stroke-width="2"/></g><circle cx="228" cy="120" r="25" fill="#fff" fill-opacity=".94"/><path d="M222 109v22l17-11z" fill="#146451"/><path d="M110 208h233" stroke="#e2ebe2" stroke-width="4" stroke-linecap="round"/><path d="M110 208h98" stroke="#35856c" stroke-width="4" stroke-linecap="round"/><circle cx="207" cy="208" r="5" fill="#18614f"/></g><g transform="rotate(-7 96 164)"><rect x="38" y="141" width="111" height="61" rx="14" fill="#134f46"/><path d="M54 172h3m5-9v18m7-26v34m7-28v22m7-15v8m7-19v30m7-36v42m7-30v18m7-15v12m7-18v24m7-17v10m7-7v4" stroke="#cbefa8" stroke-width="3.4" stroke-linecap="round"/></g><g transform="rotate(12 354 71)"><rect x="326" y="43" width="56" height="56" rx="16" fill="#ffbf72"/><path d="M354 59v24m-12-12h24m-21-9 18 18m-18 0 18-18" stroke="#864321" stroke-width="4" stroke-linecap="round"/></g></svg>';
function onboarding(){
 const actionTile=(i,head,desc)=>btn('tab','<span class="stamp">'+icon(icons[i])+'</span><span><b>'+head+'</b><small>'+desc+'</small></span>'+icon('arrow'),i);
 $('#body').innerHTML='<section class="hero"><div><h2>'+t('添加你的第一个账号','Add your first account')+'</h2><p>'+t('导入作品报表，跟踪每次发布后的播放量和粉丝变化。','Import a report and track views and followers after each release.')+'</p><div class="inline">'+btn('new',icon('plus')+t('添加账号','Add account'),'account','primary')+btn('tab',t('连接平台','Connect')+icon('arrow'),6)+'</div></div>'+scene+'</section><h2 class="section-title">'+t('创作工具','Creator tools')+'</h2><section class="start">'+actionTile(2,t('发现灵感','Discover'),t('浏览热榜与平台搜索','Trends and search'))+actionTile(3,t('整理素材','Organize clips'),t('收藏链接，记录想法','Links and ideas'))+actionTile(4,t('安排发布','Plan posts'),t('查看草稿和排期','Drafts and schedule'))+'</section><div class="split recent">'+recent(3,'clip',t('最近素材','Recent clips'),t('从网页链接或一句想法开始。','Start with a link or an idea.'))+recent(4,'post',t('待发布','Upcoming'),t('添加账号后，就能为作品安排时间。','Add an account to schedule your posts.'))+'</div>'
}
function recent(i,kind,title,hint){const items=rows.filter(x=>x.kind===kind&&(kind==='clip'||x.status==='planned')).slice(0,4);return '<section class="box"><div class="row"><h2>'+title+'</h2>'+btn('tab',t('查看全部','See all')+icon('arrow'),i,'bare')+'</div>'+(items.length?items.map(x=>btn('edit',esc(x.title),x.id,'recent-item')).join(''):'<div class="blank">'+icon(i===3?'clip':'calendar')+'<p>'+hint+'</p></div>')+'</section>'}

const profileSites={小红书:'xiaohongshu.com xhslink.com',抖音:'douyin.com',Bilibili:'bilibili.com b23.tv',视频号:'channels.weixin.qq.com',YouTube:'youtube.com youtu.be',Instagram:'instagram.com',快手:'kuaishou.com',公众号:'mp.weixin.qq.com',微博:'weibo.com weibo.cn',知乎:'zhihu.com',Threads:'threads.com threads.net',TikTok:'tiktok.com',Facebook:'facebook.com',X:'x.com twitter.com',LinkedIn:'linkedin.com',Pinterest:'pinterest.com',Bluesky:'bsky.app'};
function parseProfile(raw){
 let value=raw.trim();if(!value)return null;
 if(!/^[a-z][\w+.-]*:/i.test(value))value='https://'+value;
 try{
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||/\s/.test(value))return null;
  const platform=Object.keys(profileSites).find(p=>profileSites[p].split(' ').some(d=>u.hostname===d||u.hostname.endsWith('.'+d)))||'';
  const path=u.pathname.split('/').filter(Boolean);
  let title='';
  if(['YouTube','TikTok','Threads'].includes(platform)&&path.length===1&&path[0].startsWith('@'))title=path[0];
  if(['Instagram','X'].includes(platform)&&path.length===1&&!/^(home|explore|accounts|reels|messages|search|settings|notifications|direct|i|login|stories)$/i.test(path[0]))title=path[0];
  if(platform==='Bluesky'&&path[0]==='profile'&&path.length===2)title=path[1];
  return {url:u.href,platform,title:decodeURIComponent(title)};
 }catch{return null}
}
function accountEditor(x,field){
 const platforms=Object.keys(profileSites),title=x.id?t('编辑账号','Edit account'):t('添加账号','Add account');
 dlg.innerHTML='<form class="profileForm"><div class="profileHead"><span>'+icon('people')+'</span><div><h2>'+title+'</h2><small>'+t('粘贴个人主页链接，或直接填写账号信息。','Paste a profile link or enter the details manually.')+'</small></div>'+btn('cancel','×','','dismiss')+'</div>'+
 '<section class="profileLink"><div class="row"><label for="profileUrl">'+t('个人主页','Profile link')+'</label><span id="visit"></span></div><div class="urlBox">'+icon('link')+'<input name="url" id="profileUrl" type="text" inputmode="url" autocomplete="off" placeholder="https://www.youtube.com/@name" value="'+esc(x.url)+'"><button type="button" id="pasteProfile">'+t('粘贴','Paste')+'</button></div><small id="hint" aria-live="polite"></small></section>'+
 '<div class="fields">'+field('platform',t('平台','Platform'))+'<datalist id="platforms">'+platforms.map(i=>'<option>'+i+'</option>').join('')+'</datalist>'+field('title',t('账号名','Account name'))+'</div>'+
 '<section class="quick"><small>'+t('打开平台，复制你的主页链接','Open a platform to copy your profile link')+'</small><div id="quickLinks"></div></section>'+
 '<details><summary>'+t('更多信息 · 粉丝、分组与备注','More details · Followers, tags and notes')+'</summary><div class="fields">'+field('followers',t('粉丝','Followers'),'number')+field('tags',t('分组 / 标签','Tags'))+field('note',t('备注','Notes'),'area',null,true)+'</div></details><div id="notice" role="alert"></div><footer>'+(x.id?btn('delete',t('删除','Delete'),x.id,'bad'):'')+'<div class="inline">'+btn('cancel',t('取消','Cancel'))+'<button class="primary">'+(x.id?t('保存修改','Save changes'):t('添加账号','Add account'))+'</button></div></footer></form>';
 const f=dlg.querySelector('form'),{url,platform,title:name}=f.elements,visit=f.querySelector('#visit'),hint=f.querySelector('#hint');
 f.querySelector('.dismiss').setAttribute('aria-label',t('关闭','Close'));
 platform.placeholder=t('自动识别或选择','Detect or choose');name.placeholder=t('昵称或用户名','Display name');
 const quick=f.querySelector('#quickLinks');
 function shortcuts(map){quick.innerHTML=platforms.slice(0,6).map((p,i)=>'<a rel="noopener noreferrer" href="https://'+esc(map[p]||profileSites[p].split(' ')[0])+'"><b aria-hidden="true">'+['小红书','♪','B站','◉','▶','◎'][i]+'</b>'+p+'<span>↗</span></a>').join('')}
 shortcuts(sites);rpc('portals').then(shortcuts).catch(()=>{});
 let autoName=!x.title,autoSite=!x.platform;
 name.oninput=()=>{autoName=!name.value};platform.oninput=()=>{autoSite=!platform.value};
 function refresh(){
  const info=parseProfile(url.value),bad=url.value.trim()&&!info;
  if(autoSite)platform.value=info?.platform||'';
  if(autoName)name.value=info?.title||'';
  url.setCustomValidity(bad?t('请填写有效的 HTTPS 主页链接','Enter a valid HTTPS profile URL'):'');
  visit.innerHTML=info?'<a rel="noopener noreferrer" href="'+esc(info.url)+'">'+t('打开主页 ↗','Open profile ↗')+'</a>':'';
  hint.className=bad?'bad':'';
  hint.textContent=bad?url.validationMessage:info?.platform?t('已识别 ','Detected ')+info.platform+(platform.value!==info.platform?t(' · 请核对所选平台',' · Check selected platform'):''):info?t('未识别平台，请手动填写。','Enter the platform manually.'):t('支持小红书、抖音、YouTube 等平台，仅保存链接，不会自动授权。','Optional. Saving a link does not authorize access.');
 }
 const pasteButton=f.querySelector('#pasteProfile');
 function insertProfile(text){
  if(!dlg.open||!f.isConnected)return;
  const raw=text.trim(),candidate=raw.match(/https:\/\/[^\s<>"“”【】]+/i)?.[0].replace(/[，。！、；）)]+$/,'')||raw;
  if(!parseProfile(candidate)){hint.className='bad';hint.textContent=t('没有找到有效的 HTTPS 链接。','No valid HTTPS link found.');return}
  url.value=candidate;refresh();url.focus();
 }
 f.addEventListener('paste',e=>{
  if(e.target!==url&&e.target.matches('input,textarea'))return;
  const text=e.clipboardData?.getData('text/plain');
  if(text&&(e.target!==url||/https:\/\//i.test(text)||!url.value)){e.preventDefault();insertProfile(text)}
 });
 const zone=f.querySelector('.profileLink');
 zone.ondragover=e=>e.preventDefault();zone.ondrop=e=>{e.preventDefault();insertProfile(e.dataTransfer.getData('text/uri-list').split('\n').find(l=>l&&!l.startsWith('#'))||e.dataTransfer.getData('text/plain'))};
 pasteButton.onclick=async()=>{
  url.focus();url.select();
  try{insertProfile(await navigator.clipboard.readText())}
  catch{if(f.isConnected&&dlg.open){hint.textContent=t('无法直接读取剪贴板。请按 ⌘V，或把浏览器地址栏的链接拖到这里。','Use ⌘V or drag a link here.');url.focus();url.select()}}
 };
 f.onkeydown=e=>{
  if(!e.target.matches('input,textarea')||!e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!navigator.platform.includes('Mac'))return;
  const k=e.key.toLowerCase();
  if(k==='a'){e.preventDefault();e.target.select()}
  if(k==='v'&&e.target===url){e.preventDefault();pasteButton.click()}
  if(k==='c'&&document.execCommand('copy'))e.preventDefault();
 };
 url.oninput=refresh;url.onblur=()=>{const info=parseProfile(url.value);if(info)url.value=info.url};
 f.onsubmit=()=>{url.value=parseProfile(url.value)?.url||''};refresh();dlg.showModal();if(!x.id)url.focus();
}
