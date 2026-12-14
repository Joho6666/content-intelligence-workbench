// Views over local observations. No chart requests a network refresh.
const insights=(()=>{
 const tones=['var(--jade)','var(--blue)','var(--gold)','var(--lilac)'];
 const fields=()=>[['likes',t('点赞','Likes')],['comments',t('评论','Comments')],['shares',t('分享','Shares')],['saves',t('收藏','Saves')]];
 const finite=Number.isFinite;
 const number=v=>finite(v)?fmt(v):'—';
 const signed=v=>finite(v)?(v>0?'+':'')+fmt(v):'—';
 const text=(v,k)=>number(v)+(finite(v)&&['completion','skip'].includes(k)?'%':'');
 const clamp=v=>Math.max(0,Math.min(100,v));
 const sum=(list,key)=>list.reduce((total,x)=>total+(finite(x[key])?x[key]:0),0);
 function panel(title,sub,body,tools=''){
  return `<section class="viz box"><div class="vhead"><div><h2>${esc(title)}</h2><small>${esc(sub)}</small></div>${tools}</div>${body}</section>`
 }
 function gauge(value,title,index){
  const name=title+' '+text(value,'skip');
  return `<div class="gauge"><svg viewBox="0 0 160 100" role="img" aria-label="${esc(name)}"><path d="M14 83a66 66 0 0 1 132 0" pathLength="100" stroke="var(--track)"/>${value>0?`<path d="M14 83a66 66 0 0 1 132 0" pathLength="100" stroke="${tones[index]}" stroke-dasharray="${clamp(value)} 100"/>`:''}<text x="80" y="81">${text(value,'skip')}</text></svg><span>${title}</span></div>`
 }
 function mix(data){
  const parts=fields().map(([k,l])=>[l,Math.max(0,data[k]||0)]),total=parts.reduce((s,v)=>s+v[1],0);let start=0;
  const arcs=parts.map(([label,v],i)=>{const length=total?100*v/total:0,offset=start;start+=length;return length?`<circle cx="60" cy="60" r="49" pathLength="100" fill="none" stroke-width="15" stroke="${tones[i]}" stroke-dasharray="${length} 100" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"><title>${label} ${number(v)}</title></circle>`:''}).join('');
  return `<div class="vMix"><div class="vDonut"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="49" stroke="var(--track)" stroke-width="15" fill="none"/>${arcs}</svg><div><b>${number(total)}</b><small>${t('总互动','Actions')}</small></div></div><div>${parts.map(([l,v],i)=>`<div class="vKey"><i style="background:${tones[i]}"></i>${l}<b>${number(v)}</b><small>${total?(100*v/total).toFixed(1)+'%':'—'}</small></div>`).join('')}</div></div>`
 }
 function signedBars(items){
  const max=Math.max(1,...items.map(([,v])=>Math.abs(v||0)));
  return '<div class="vSigned">'+items.map(([label,v])=>`<div><span>${label}</span><div class="vTrack"><i style="width:${50*Math.abs(v||0)/max}%;${v<0?'right:50%;background:var(--coral)':'left:50%;background:var(--jade)'}"></i></div><b>${number(v)}</b></div>`).join('')+'</div>'
 }
 function quality(d){return panel(t('观看质量','Viewer retention'),t('近 7 天 · 两项指标独立计算','7 days · Independent metrics'),`<div class="gauges">${gauge(d.completion,t('完播率','Completion'),0)}${gauge(d.skip,t('2 秒跳出率','2s skip rate'),2)}</div>`)}
 function dy(x,full){const d=x.douyin,p=d.latest;
  const overview=`<div class="vTiles">${[['views',t('7 天播放','7d views'),'play'],['visits',t('主页访问','Profile visits'),'home'],['followers',t('粉丝总数','Followers'),'people'],['totalLikes',t('累计获赞','Total likes'),'heart']].map(([k,label,g],i)=>`<div><small>${icon(g)}${label}</small><strong>${number(d[k])}</strong>${i===2?`<span>${t('7 天净增 ','7d net ')}${signed(d.net)}</span>`:''}</div>`).join('')}</div>`;
  const actions=panel(t('互动与增长','Engagement & growth'),t('近 7 天 · 左负右正，保留后台负值','7 days · Negative values shown on left'),signedBars([...fields().slice(0,3).map(([k,l])=>[l,d[k]]),[t('净增粉丝','Net followers'),d.net]]));
  const work=p?panel(t('最近公开作品','Latest public post'),p.date+' · '+t('累计数据','Lifetime'),`<div class="vStory"><b>${esc(p.title)}</b><div class="vStoryStats"><div><strong>${number(p.views)}</strong><small>${t('累计播放','Views')}</small></div><div><strong>${rate(count(p),p.views)}</strong><small>${t('互动率','Engagement')}</small></div></div>${finite(d.change)?`<small>${t('较上次播放变化 ','Views since last read ')}${signed(d.change)}</small>`:''}</div>`):'';
  const composition=p?panel(t('作品互动构成','Post engagement'),t('最近公开作品 · 累计占比','Latest public post · Lifetime'),mix(p)):'';
  const history=full?`<div class="vHistory" data-owner="${esc(x.id)}" aria-live="polite"><small>${t('正在读取本地记录…','Loading local history…')}</small></div>`:'';
  return `<section class="dy insights"><div class="vhead"><div><h2>${t('抖音','Douyin')} · ${esc(x.title)}</h2><small>${esc(d.from)} — ${esc(d.to)}　·　${t('发布 ','Posts ')}${number(d.published)}</small></div><div class="inline">${full?studioBtn('contrast',t('数据对比','Compare'),x.id,'primary'):btn('tab',t('查看详细分析','Analytics'),'5','primary')}${btn('dyHelp',t('如何刷新','How to refresh'),x.id)}${btn('timeline',t('粉丝变化','Followers'),x.id)}</div></div>${overview}<div class="vPair">${quality(d)}${full?actions:composition||actions}</div>${full?history+(p?`<div class="vPair">${work}${composition}</div>`:''):p?`<div class="briefPost"><span>${esc(p.title)}</span><b>${number(p.views)} ${t('累计播放','views')}</b></div>`:''}<small class="vFoot">${p?'':esc(d.postWarning)+' · '}${t('上次读取 ','Last read ')}${esc(new Date(x.last).toLocaleString())} · ${t('抖音按日更新统计，独立于本地作品筛选。','Daily stats, independent of local post filters.')}</small></section>`
 }
 const trendFields=()=>[['views',t('7 天播放','7d views')],['followers',t('粉丝总数','Followers')],['visits',t('主页访问','Visits')],['totalLikes',t('累计获赞','Total likes')],['net',t('净增粉丝','Net followers')],['completion',t('完播率','Completion')],['skip',t('2 秒跳出率','2s skip')]];
 function series(points,k,unit){
  if(points.length<2)return `<div class="vBaseline"><strong>${text(points[0]?.value,k)}</strong><span>${esc(points[0]?.label||'')} · ${t('仅有一条记录，第二次数据变化后显示趋势。','One observation. A trend needs two distinct readings.')}</span></div>`;
  const values=points.map(x=>x.value),min=Math.min(...values),max=Math.max(...values),delta=max-min||Math.max(Math.abs(max)*.1,1),floor=min===max?min-delta/2:min,ceil=floor+delta;
  const path=values.map((v,i)=>[1000*i/(values.length-1),12+146*(ceil-v)/delta]);
  const coords=path.map(p=>p.join(',')).join(' '),last=points.at(-1),idx=points.length-1;
  return `<div class="vSeries"><div class="vRead"><b>${esc(last.label)} · ${text(last.value,k)}</b><small>${unit}</small></div><div class="vLine"><svg role="img" aria-label="${esc(unit)}" viewBox="0 0 1000 170" preserveAspectRatio="none"><path d="M0 12H1000 M0 85H1000 M0 158H1000" stroke="var(--line)" fill="none" stroke-dasharray="5 6"/><polygon points="0,170 ${coords} 1000,170" fill="var(--wash)"/><polyline points="${coords}" vector-effect="non-scaling-stroke" stroke="var(--jade)" stroke-width="2.5" fill="none"/></svg>${path.map(([px,py],i)=>`<i style="left:${px/10}%;top:${py/1.7}%" class="${i===idx?'hot':''}"></i>`).join('')}<input type="range" aria-label="${t('逐条查看','Inspect point')}" min="0" max="${idx}" value="${idx}"></div><div class="row"><small>${esc(points[0].label)}</small><small>${esc(last.label)}</small></div><small>${t('最低','Min')} ${text(min,k)}　${t('最高','Max')} ${text(max,k)} · ${t('滑动查看每条记录','Slide to inspect')}</small></div>`
 }
 function wire(box,points,key){const el=box.querySelector('.vLine');if(!el)return;const input=el.querySelector('input');function show(i){const p=points[i];el.parentElement.querySelector('b').textContent=p.label+' · '+text(p.value,key);el.querySelector('.hot')?.classList.remove('hot');el.querySelectorAll('i')[i].classList.add('hot');input.value=i;input.setAttribute('aria-valuetext',p.label+' '+text(p.value,key))}
  input.oninput=()=>show(Number(input.value));el.onpointermove=e=>{if(e.pointerType==='mouse'){const r=el.getBoundingClientRect();show(Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*(points.length-1)))}};show(points.length-1)
 }
 async function loadHistory(el){
  try{const data=(await rpc('history',{id:el.dataset.owner})).filter(p=>p.source==='douyin').reverse();if(!el.isConnected)return;
   el.innerHTML=panel(t('历史趋势','History'),t('按读取顺序 · 近 90 条变化记录，滚动周期可能重叠','Up to 90 observations in order; periods may overlap'),'<div class="curve"></div>',`<select aria-label="${t('趋势指标','Metric')}">${options(trendFields(),'views')}</select>`);
   const select=el.querySelector('select'),box=el.querySelector('.curve');function draw(){const key=select.value,points=data.filter(p=>finite(p[key])).map(p=>({value:p[key],label:new Date(p.at).toLocaleString(zh?'zh-CN':'en',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}));box.innerHTML=points.length?series(points,key,t('读取时间','Read time')):empty(t('暂时没有可比较的快照','No snapshots'));wire(box,points,key)}select.onchange=draw;draw()
  }catch(e){el.textContent=e.message}
 }

 function local(posts){if(!posts.length)return '';
  const total=Object.fromEntries(fields().map(([k])=>[k,sum(posts,k)]));
  const weekdays=t(['一','二','三','四','五','六','日'],['Mo','Tu','We','Th','Fr','Sa','Su']);
  const groups=weekdays.map(()=>0);for(const p of posts)groups[(new Date(p.date+'T12:00:00').getDay()+6)%7]++;
  const rhythm=panel(t('发布分布','Publishing rhythm'),t('按星期统计 · 单位为篇','Posts by weekday'),'<div class="vColumns">'+groups.map((n,i)=>`<div><b>${fmt(n)}</b><i style="height:${n/Math.max(...groups)*98}px"></i><small>${weekdays[i]}</small></div>`).join('')+'</div>');
  const ranks=panel(t('作品排行','Post ranking'),t('前 8 篇 · 点击标题查看明细','Top 8 · Select a title for details'),'<div class="vRanks"></div>',`<select aria-label="${t('排序指标','Rank by')}" id="rankBy">${options([['views',t('播放 / 阅读','Views')],['actions',t('互动量','Actions')],...fields()],'views')}</select>`);
  return `<div class="insights localInsights"><div class="vPair">${rhythm}${panel(t('互动分布','Engagement mix'),t('所选本地作品 · 累计互动','Selected posts · Lifetime'),mix(total))}</div>${ranks}</div>`
 }
 function attach(){document.querySelectorAll('.vHistory').forEach(loadHistory);const sel=$('#rankBy');if(!sel)return;
  const draw=()=>{const score=p=>sel.value==='actions'?count(p):p[sel.value]||0,posts=published().sort((a,b)=>score(b)-score(a)).slice(0,8),max=score(posts[0])||1;
   $('.vRanks').innerHTML=posts.map((p,i)=>`<div class="vRank"><small>${i+1}</small><div>${btn('edit',esc(p.title),p.id,'bare')}<div class="bar"><div style="width:${100*score(p)/max}%"></div></div></div><b>${fmt(score(p))}</b></div>`).join('')};sel.onchange=draw;draw()
 }
 function published(){return rows.filter(x=>x.kind==='post'&&x.status==='published'&&(!filter||x.account===filter)&&x.date<=day()&&(!days||x.date>=day(1-days)))}
 function platforms(groups){const totals=new Map();let total=0;for(const [x,,views] of groups){total+=views;totals.set(x.platform,(totals.get(x.platform)||0)+views)}if(!total)return empty(t('暂无本地播放数据，请先导入作品报表','Import post data to see shares'));return [...totals].sort((a,b)=>b[1]-a[1]).map(([k,v],i)=>'<div class="line"><div class="row"><b>'+esc(k)+'</b><span>'+rate(v,total)+'</span></div><div class="bar"><div style="background:'+tones[i%4]+';width:'+100*v/total+'%"></div></div><small>'+fmt(v)+'</small></div>').join('')}
 return {dy,local,attach,published,platforms,series,wire}
})();
