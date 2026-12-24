(()=>{
'use strict';
const box=document.querySelector('#demo');
const ru=document.documentElement.lang==='ru', t=(a,b)=>ru?b:a;
const fmt=new Intl.NumberFormat(ru?'ru-RU':'en-US');
const pc=new Intl.NumberFormat(ru?'ru-RU':'en-US',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
const num=n=>fmt.format(n), rate=(a,b)=>b?pc.format(a/b):'—';
const months=t(['Jan','Feb','Mar','Apr','May','Jun'],['Янв','Фев','Мар','Апр','Май','Июн']);
const starts=[0,31,60,91,121,152,182], month=d=>starts.findIndex(n=>n>d)-1;
const day=d=>String(d-starts[month(d)]+1).padStart(2,'0')+'.'+String(month(d)+1).padStart(2,'0');
const source=['google',t('bing','yandex'),'newsletter','partner','social','direct','referral','video'];
const medium=['cpc','cpc','email','affiliate','paid_social','(none)','referral','display'];
const devices=t(['Phone','Computer','Tablet'],['Смартфон','Компьютер','Планшет']);
const pages=t(['Plans','Offers','Catalog','Homepage'],['Тарифы','Акции','Каталог','Главная']);
const fields=[
 ['UTM source',source],['UTM medium',[...new Set(medium)]],['UTM campaign',['plans','switch','travel','(none)']],
 [t('Device','Устройство'),devices],[t('Visitor','Посетитель'),t(['New','Returning'],['Новый','Вернувшийся'])],
 [t('Operating system','ОС'),['Android','iOS','Windows','macOS']], [t('Browser','Браузер'),['Chrome','Safari','Firefox','Edge']],
 [t('First cart source','Первый вход в корзину'),pages],[t('Last cart source','Последний вход в корзину'),pages],
 ['UTM content',['banner','text','native','(none)']],['UTM term',['brand','generic','(none)']]
];
const first=t('Visits','Визиты'),unique=t('Visits with a cart entry','Визиты с корзиной'),target=t('Visits with an order','Визиты с заказом');
const all=t('All','Все');
const opts=values=>values.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
const filters=fields.map(([name,values],i)=>'<label>'+name+'<select data-filter="'+i+'"><option value="">'+all+'</option>'+opts(values)+'</select></label>');
const period=t(['Last 14 days','Last 4 weeks','Last 3 months','All 6 months'],['Последние 14 дней','Последние 4 недели','Последние 3 месяца','Все 6 месяцев']);
const periods=[168,154,91,0], grain=t(['Day','Week','Month'],['День','Неделя','Месяц']);
const toggles=grain.map((g,i)=>'<button type="button" data-grain="'+i+'">'+g+'</button>').join('');
box.innerHTML='<div class="toolbar"><strong>'+t('Order funnel','Воронка заказов')+'</strong><span class="demo-badge">'+t('Demo data','Демоданные')+'</span><button type="button" id="reset">'+t('Reset','Сбросить')+'</button></div>'+
 '<div class="scope"><label>'+t('Period','Период')+'<select id="range">'+opts(period)+'</select></label><div class="toggle" role="group" aria-label="'+t('Group by','Группировка')+'">'+toggles+'</div><span id="dates"></span></div>'+
 '<div class="filters">'+filters.slice(0,5).join('')+'</div><details class="extra"><summary>'+t('More filters','Ещё фильтры')+' <span></span></summary><div class="filters">'+filters.slice(5).join('')+'</div></details>'+
 '<div id="results"></div><details class="calc"><summary>'+t('How the funnel is counted','Как считаются показатели')+'</summary><p>'+t('Cart entries count every opening, including repeat visits to the cart within a session. The funnel counts each session once per stage. A target visit contains a completed order. The demo allows one order per visit. Each total uses the selected visits across the whole period.','Входы — все открытия корзины, включая повторные. Визит с корзиной учитывается один раз, даже если корзину открывали трижды. Целевой визит — визит с оформленным заказом. В демо возможен один заказ за визит. Все конверсии в итогах рассчитаны из сумм за выбранный период.')+'</p></details>';
const $=s=>box.querySelector(s), selects=[...box.querySelectorAll('[data-filter]')], range=$('#range'), results=$('#results');
let grouping=1,dimension=0,rankBy=3;
range.value=2;
// Fictional sessions only. Day zero starts a Monday. No identifiers or network calls.
let seed=3049;
const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(random()*a.length)];
const events=[];
for(let d=0;d<182;d++){
 const count=Math.round((820+random()*240+110*Math.sin(d/9)+d*1.4)*(d%7>4?.73:1));
 for(let j=0;j<count;j++){
  const s=pick([0,0,0,0,1,1,1,2,2,3,4,4,5,5,6,7]), device=pick([0,0,0,0,1,1,2]), repeat=+(random()<.36);
  const os=device===1?pick([2,2,3]):pick([0,0,1]), browser=pick([[0,0,2],[0,1,1],[0,2,3],[0,1,2]][os]);
  const firstPage=pick([0,1,2,3]);
  const enter=random()<[.26,.21,.33,.24,.18,.28,.20,.15][s]+.05*repeat+.03*Math.sin(d/11);
  const entries=enter?pick([1,1,1,1,2,2,3]):0;
  const lastPage=entries>1?pick([0,1,2,3]):firstPage;
  const order=enter&&random()<(.14+.07*repeat+.06*(device===1)+.12*(s===2)+.06*(s===5)+.04*Math.cos(d/6));
  events.push([s,fields[1][1].indexOf(medium[s]),[5,6].includes(s)?3:pick([0,1,2]),device,repeat,os,browser,enter?firstPage:-1,enter?lastPage:-1,[5,6].includes(s)?3:pick([0,1,2]),s<2?pick([0,1]):2,d,entries,+order]);
 }
}
const zero=()=>[0,0,0,0];
function increment(a,e){a[0]++;a[1]+=e[12];a[2]+=+(e[12]>0);a[3]+=e[13]}
const metrics=a=>[...a.map(num),rate(a[2],a[0]),rate(a[3],a[2]),rate(a[3],a[0])];
const cols=[first,t('Cart<br>entries','Входы в<br>корзину'),t('Visits<br>with cart','Визиты с<br>корзиной'),t('Order<br>visits','Визиты с<br>заказом'),t('Visit<br>→ cart','Визит<br>→ корзина'),t('Cart<br>→ order','Корзина<br>→ заказ'),t('Visit<br>→ order','Визит<br>→ заказ')];
function table(label,rows,total){
 const line=([key,a])=>'<tr><th scope="row">'+key+'</th>'+metrics(a).map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 return '<div class="tablewrap" tabindex="0" aria-label="'+label+'"><table><thead><tr>'+[label,...cols].map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(line).join('')+'</tbody><tfoot>'+line([t('Total','Итого'),total])+'</tfoot></table></div>';
}
function bucket(d){return grouping===0?d:grouping===1?Math.floor(d/7)*7:starts[month(d)]}
function timeLabel(d,lo){
 if(grouping===2)return months[month(d)];
 if(grouping===0)return day(d);
 return day(Math.max(d,lo))+'–'+day(Math.min(d+6,181))
}
function funnel(rows){
 const max=Math.max(1,...rows.map(([,a])=>a[0]));
 const leg=[t('No cart','Без корзины'),t('Cart, no order','Корзина без заказа'),t('Order','С заказом')];
 const bars=rows.map(([d,a],k)=>{
 const parts=[a[0]-a[2],a[2]-a[3],a[3]];
 const title=[d,first+' '+num(a[0]),unique+' '+num(a[2]),target+' '+num(a[3])].join(' · ');
 return '<button type="button" class="day" data-day="'+k+'" aria-label="'+title+'">'+parts.map((n,i)=>'<i class="tone'+i+'" style="height:'+n/max*82+'%"></i>').reverse().join('')+'<span>'+d.split('–')[0]+'</span></button>'
 }).join('');
 return '<div class="key">'+leg.map((l,j)=>'<span class="c'+j+'">'+l+'</span>').join('')+'</div><div class="plotwrap"><div class="plot" style="min-width:'+Math.max(245,rows.length*31)+'px">'+bars+'</div></div><div class="readout" aria-live="polite"></div>';
}
function draw(){
 const from=periods[+range.value];
 const filters=selects.map(s=>s.value===''?-1:+s.value);
 $('#dates').textContent=day(from)+' – '+day(181);
 $('.extra summary span').textContent=filters.slice(5).filter(n=>n>=0).length||'';
 box.querySelectorAll('[data-grain]').forEach(b=>b.setAttribute('aria-pressed',String(grouping===+b.dataset.grain)));
 const dates=new Map(), tags=new Map(), total=zero();
 for(let d=from;d<182;d++)dates.set(bucket(d),zero());
 outer:for(const e of events){
  if(e[11]<from)continue;
  for(let k=0;k<filters.length;k++)if(filters[k]!==-1&&filters[k]!==e[k])continue outer;
  const key=fields[dimension][1][e[dimension]];
  if(!tags.has(key))tags.set(key,zero());
  increment(total,e);increment(dates.get(bucket(e[11])),e);increment(tags.get(key),e);
 }
 if(!total[0]){results.innerHTML='<p class="empty">'+t('No visits match this combination. Try different filters.','Нет визитов с таким сочетанием фильтров. Измени выбор или сбрось фильтры.')+'</p>';return}
 const series=[...dates].map(([d,a])=>[timeLabel(d,from),a]);
 const sorted=[...tags].sort((a,b)=>b[1][rankBy]-a[1][rankBy]||b[1][0]-a[1][0]);
 const top=sorted.slice(0,5), rows=top.slice();
 if(sorted.length>5)rows.push([t('Other','Остальные'),sorted.slice(5).reduce((sum,[,a])=>sum.map((v,j)=>v+a[j]),zero())]);
 const head=[[first,num(total[0])],[unique,num(total[2])],[target,num(total[3])],[t('Visit → cart','Визит → корзина'),rate(total[2],total[0])],[t('Cart → order','Корзина → заказ'),rate(total[3],total[2])],[t('Visit → order','Визит → заказ'),rate(total[3],total[0])]];
 const title=t(['Daily funnel','Weekly funnel','Monthly funnel'],['Воронка по дням','Воронка по неделям','Воронка по месяцам'])[grouping];
 const rankMax=Math.max(1,...top.map(([,a])=>a[rankBy])), maxRate=Math.max(.001,...top.map(([,a])=>a[3]/a[0]));
 const comparison=top.map(([name,a])=>'<div class="rank"><strong>'+name+'</strong><div><i style="width:'+a[rankBy]/rankMax*100+'%"></i></div><b>'+num(a[rankBy])+'</b><div><i style="width:'+a[3]/a[0]/maxRate*100+'%"></i></div><b>'+rate(a[3],a[0])+'</b></div>').join('');
 const rankSelect='<select id="rankBy" aria-label="'+t('Rank channels by','Сортировать по')+'"><option value="3">'+t('Visits with an order','По визитам с заказом')+'</option><option value="0">'+t('All visits','По всем визитам')+'</option></select>';
 const pickTag='<select id="bytag" aria-label="'+t('Group traffic by','Группировка трафика')+'">'+opts(fields.slice(0,3).map(x=>x[0]))+'</select>';
 results.innerHTML='<div class="kpis">'+head.map(([l,n])=>'<div>'+l+'<b>'+n+'</b></div>').join('')+'</div><h3>'+title+'</h3><div class="funnelpair"><div>'+funnel(series)+'</div>'+table(grain[grouping],series,total)+'</div><div class="utm-title"><h3>'+t('Traffic by ','Трафик по ')+pickTag+'</h3><p>'+rankSelect+'</p></div><div class="ranks"><div class="rank head"><b>'+(top.length===5?t('Top 5','Топ-5'):fields[dimension][0])+'</b><b>'+(rankBy===3?target:first)+'</b><b>'+head[5][0]+'</b></div>'+comparison+'</div>'+table(fields[dimension][0],rows,total);
 $('#rankBy').value=rankBy;
 $('#rankBy').onchange=e=>{rankBy=+e.target.value;draw();$('#rankBy').focus({preventScroll:true})};
 $('#bytag').value=dimension;
 $('#bytag').onchange=e=>{dimension=+e.target.value;draw();$('#bytag').focus({preventScroll:true})};
 const bars=results.querySelectorAll('[data-day]'),trs=results.querySelectorAll('.funnelpair tbody tr');
 function show(k,scroll){
  const [date,a]=series[k];
  $('.readout').innerHTML='<b>'+date+'</b> · '+first+' '+num(a[0])+' · '+unique+' '+num(a[2])+' · '+target+' '+num(a[3])+' · '+rate(a[3],a[0]);
  bars.forEach((b,j)=>{b.classList.toggle('chosen',j===k);trs[j].classList.toggle('chosen',j===k)});
  if(scroll){const table=$('.funnelpair .tablewrap');table.scrollTop=trs[k].offsetTop-table.clientHeight/2}
 }
 bars.forEach((b,k)=>{b.onpointerenter=()=>show(k,false);b.onclick=()=>show(k,true);b.onfocus=()=>show(k,true);trs[k].onpointerenter=()=>show(k,false)});
 show(0,false);
}
selects.forEach(s=>s.onchange=draw);
range.onchange=draw;
box.querySelectorAll('[data-grain]').forEach(b=>b.onclick=()=>{grouping=+b.dataset.grain;draw()});
$('#reset').onclick=()=>{range.value=2;grouping=1;dimension=0;rankBy=3;selects.forEach(s=>s.value='');draw()};
$('#reset').click();
})();
