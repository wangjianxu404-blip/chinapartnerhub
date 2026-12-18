const $=id=>document.getElementById(id), E=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const paths=['compare-supplier-quotes','landed-cost','rfq-generator','sourcing-agent-fee','direct-vs-agent'],names=['Compare quotes','Landed cost','Request quotes','Agent fees','Direct vs. agent'],titles=['Which supplier costs less at your warehouse?','What will each sellable unit cost?','Request comparable quotes','Estimate your sourcing fee','Should you manage the order yourself?'],subs=['Compare the same order, check missing charges and ask each supplier for details.','Separate cash outlay from net cost and test your budget.','Create a bilingual request and a reply sheet for one supplier at a time.','Choose one service per order. Review the agreed fee base before you commit.','Compare cash payments and the value of your team’s time.']
const icons=['M3 4h7v16H3zM14 4h7v16h-7zM6 8h1m10 0h1M6 12h1m10 0h1','M2 9l10-6 10 6v12H2zM6 21V11h12v10m-12-6h12m-12 3h12','M5 3h10l4 4v14H5zM9 9h3m-3 4h6m-6 4h5','M5 19L19 5M9 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M19 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0','M12 3v18M5 21h14M3 6h18M6 6l-4 9h8zm12 0-4 9h8z','M3 4v6h6M4 10a9 9 0 1 1 1 7M12 7v6l3 2','M2 5h8l2 3h10v12H2z','M12 3 2 8l10 5 10-5zM2 12l10 5 10-5M2 16l10 5 10-5','M9 8h12v13H9zM5 16H3V3h12v2']
const icon=i=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>`
$('hist').innerHTML=icon(5);$('filebtn').innerHTML=icon(6)+'Order file'
const costs=['Freight','Import taxes','Other charges','Pickup','Packaging','Tooling','Samples','Export clearance','Insurance','Port charges','Final delivery','Inspection'],cn=['干线运费','进口税费','其他费用','提货','包装','模具','样品','出口报关','保险','港杂费','末端派送','验货'],states=['Pending','Extra','Estimate','Included','N/A','Range'],currency=['USD','CNY'],letters='ABC',plans=['Direct','Production','Full sourcing'],rates=[0,.05,.08]
function supplier(){return {price:'',unit:'Unit',cur:'USD',term:'',spec:'',moq:'',date:'',paid:'',check:'Review',notes:'',qty:'',sold:'',ship:'',recover:'',target:'',life:'',base:'',service:'Direct',visit:'',test:'',extra:'',minimum:'',revision:'',source:'',day:'',cartons:'',save:'',c:costs.map((_,i)=>({s:'Pending',v:'',hi:'',repeat:[5,6].includes(i)?'Once':'Repeat',ref:''})),m:plans.map(()=>({g:'',o:'',h:'',r:''}))}}
function fresh(demo=false){
let x={demo,count:2,item:'',ver:'',qty:'',dest:'',material:'',size:'',pack:'',sample:'',deadline:'',accept:'',fx:'',fxdate:'',fxsrc:'',display:'USD',colors:[{name:'',qty:''}],q:[supplier(),supplier(),supplier()]}
if(demo){Object.assign(x,{item:'Canvas tote bag',ver:'TB-04 / V2',qty:'1000',dest:'Ontario, CA, USA',material:'12 oz cotton canvas',pack:'50 bags per carton, moisture protection',accept:'Match approved sample',fx:'7',fxsrc:'Illustrative rate',fxdate:'2026-12-17'})
x.q.slice(0,2).forEach((q,i)=>{Object.assign(q,{price:i?'3.80':'3.50',term:i?'FCA Ningbo hub':'EXW Ningbo',spec:x.ver,check:'Matches',cartons:'20',day:x.fxdate,source:'Example quote '+letters[i]});q.c.forEach((c,j)=>{c.s=j<3?'Extra':j===3&&!i?'Pending':[5,6,8].includes(j)?'N/A':'Included';c.v=String(([i?1080:1280,i?190:175,i?90:140])[j]??'')})})}
x.x=extension(demo);return x}
let d=null,page=0,k=0,draftLanguage=0,hist=[],future=[],timer,dirty=false
const qs=()=>d.q.slice(0,d.count),Q=()=>d.q[k],get=p=>p.split('.').reduce((a,b)=>a[b],d),pfx=()=> 'q.'+k+'.',n=v=>v===''?null:Number(v),num=v=>v==null||!isFinite(v)?'—':v.toLocaleString('en-US',{maximumFractionDigits:4}),money=(v,cur=d.display,digits=2)=>v==null||!isFinite(v)?'—':(cur==='USD'?'$':'¥')+v.toLocaleString('en-US',{maximumFractionDigits:digits,minimumFractionDigits:Number.isInteger(v)?0:Math.min(2,digits)}),M=v=>money(v,'USD'),U=v=>money(v,d.display,4),fx=(v,a,b=d.display)=>v==null?null:a===b?v:+d.fx>0?v*(a==='USD'?+d.fx:1/d.fx):null
const btn=(t,fn,c='')=>`<button class="${c}" onclick="${fn}">${t}</button>`,row=(a,b)=>`<div class="flex line"><span>${a}</span><b>${b}</b></div>`,box=(v,c='')=>`<section class="box stack ${c}">${v}</section>`,note=t=>t?`<div class="notice">${E(t)}</div>`:'',details=(s,v,o=false)=>`<details ${o?'open':''}><summary>${s}</summary>${v}</details>`,grid=v=>'<div class="grid">'+v+'</div>',flex=(...v)=>'<div class="flex">'+v.join('')+'</div>',actions=(...v)=>'<div class="row">'+v.join('')+'</div>',seg=(list,a,fn)=>'<div class="seg">'+list.map((t,i)=>btn(t,fn(i),i===a?'active':'')).join('')+'</div>'
function input(p,t='',typ='text',ph='',aria=t){let a=Array.isArray(typ),v=get(p),attrs=' data-p="'+p+'" aria-label="'+E(aria)+'"',s=a?'<select'+attrs+'>'+typ.map(x=>'<option '+(x===v?'selected':'')+'>'+E(x)+'</option>').join('')+'</select>':'<input'+attrs+' type="'+(['int','pos'].includes(typ)?'number':typ)+'" '+(typ==='int'?'min="1" step="1" inputmode="numeric"':typ==='pos'?'min="0.00000001" step="any" inputmode="decimal"':'min="0" step="any" '+(typ==='number'?'inputmode="decimal"':''))+' placeholder="'+E(ph)+'" value="'+E(v)+'">'
return t?'<label>'+E(t)+s+'</label>':s}
const field=(s,t,...a)=>input(pfx()+s,t,...a)
const hero=(label,title,sub,body='')=>`<div class="hero"><svg class="lines" width="190" height="140">${Array.from({length:22},(_,i)=>'<path fill="none" stroke="#78cbb4" d="M'+(5+i*6)+' 0 Q100 '+(i*3)+' 145 '+(50+i*5)+' T220 120"/>').join('')}</svg><div><div class="cap">${label}</div><h2>${E(title)}</h2><p>${E(sub)}</p>${body}</div></div>`

const stamp=()=>JSON.stringify([d.item,d.ver,d.qty,d.dest,d.material,d.size,d.pack,d.sample,d.deadline,d.accept,d.colors])
function variantGap(q){return d.colors.reduce((s,c)=>s+(+c.qty?Math.max(0,+q.minimum-c.qty):0),0)}
function fee(b,i){return !i?0:b>0?Math.max(100,b*rates[i]):null}
function calc(q,i){
let qty=+q.qty||+d.qty,g=+q.price&&(q.unit==='Total'||qty)?+q.price*(q.unit==='Total'?1:qty):null,missing=[],issues=[],est=[],extra=0,once=0,lo=0,hi=0
q.c.forEach((c,j)=>{
if(['Extra','Estimate'].includes(c.s)&&c.v!==''){extra+=+c.v;if(c.repeat==='Once')once+=+c.v;if(c.s==='Estimate')est.push(costs[j])}
else if(c.s==='Range'&&c.v!==''&&c.hi!==''&&+c.hi>=+c.v){lo+=+c.v;hi+=+c.hi;missing.push(j)}
else if(!['Included','N/A'].includes(c.s)){missing.push(j);hi=Infinity;if(c.s==='Range')issues.push('Check the range for '+costs[j])}})
let sold=+q.sold||+q.ship||qty,b=fx(n(q.base)??g,q.cur,'USD'),fi=plans.indexOf(q.service),f=fee(b,fi),add=+q.visit + +q.test + +q.extra,svc=fi?fx(f,'USD',q.cur):0
if(d.x&&stale(i))issues.push('Refresh transferred shipping or tax costs');if(q.revision&&q.revision!==stamp())issues.push('Order changed. Reconfirm the quote')
if(q.spec&&d.ver&&q.spec.trim()!==d.ver.trim())issues.push('Different spec version')
if(colorTotal()&&colorTotal()!==+d.qty)issues.push('Color quantities differ from demand')
if(q.check==='Mismatch')issues.push('Specification, timing or acceptance mismatch')
if(q.check==='Review')issues.push('Verify specifications and delivery')
if(+q.moq>qty)issues.push('Below MOQ by '+num(q.moq-qty))
if(variantGap(q))issues.push('Color MOQ shortfall of '+num(variantGap(q)))
if(+q.ship>qty||sold>(+q.ship||qty))issues.push('Check ordered, shipped and sellable quantities')
let tax=q.c[1],limit=tax.s==='Included'?Math.max(0,(g||0)+extra-q.save):['Extra','Estimate'].includes(tax.s)?+tax.v:0
let creditError=+q.recover>limit||+q.recover>Math.max(0,(g||0)+extra-q.save)
if(creditError)issues.push('Credit exceeds the recorded tax. Check the import tax amount and scope first.')
if(q.date&&q.date<today())issues.push('Quote expired')
if(qty!==+d.qty)issues.push('Order quantity differs from demand')
if(+q.save>extra)issues.push('Savings exceed additional charges')
if(+q.life&&+q.life<qty)issues.push('Tooling volume below order quantity')
let cv=v=>fx(v,q.cur),cash=g==null||svc==null?null:cv(g+extra+svc+(fi?add:0)),total=cash==null||+q.save>extra?null:roundCash(cash-cv(+q.save)),net=total==null||creditError?null:roundCash(total-cv(+q.recover))
return {i,q,g,goods:cv(g),qty,sold,missing,est,issues,extra,once,b,fi,f,add,svc,cash,total,net,unit:net!=null&&sold&&sold<=(+q.ship||qty)&&+q.ship<=qty?net/sold:null,repeat:total==null||total<cv(once)?null:roundCash(total-cv(once)),lo:cv(lo),hi:cv(hi),cv}}
function today(){let a=new Date();return new Date(+a-a.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const all=()=>qs().map(calc), aName=r=>letters[r.i],pend=r=>r.missing.map(j=>costs[j]).join(', '),isGoods=r=>r.missing.length===costs.length,issueList=rs=>rs.flatMap(r=>r.issues.map(s=>aName(r)+' · '+s))
function decision(rs){
let faults=issueList(rs),raw=rs.every(isGoods),sorted=[...rs].sort((a,b)=>a.total-b.total),[a,b]=sorted,A=aName(a),B=aName(b),gap=+(b.total-a.total).toFixed(8),diff=money(gap),sub='',title='',label='Warehouse comparison · '+d.display
if(rs.some(r=>r.q.check==='Mismatch'||r.issues.includes('Different spec version')))return ['Review required','Check the order requirements first.',faults.join(' · ')]
if(rs.some(r=>r.g==null))return ['Getting started','Enter each supplier’s price.', 'Add the quantity for unit quotes. Use the same specification and delivery point.']
if(rs.some(r=>r.issues.some(x=>/Credit exceeds|Savings exceed/.test(x))))return ['Review required','Check the cost inputs first.',faults.join(' · ')]
if(rs.some(r=>r.total==null))return ['Currency check','Enter a valid exchange rate.','Use the currency settings to convert all charges and fees.']
if(faults.length||!d.qty||!d.dest.trim()||!d.ver.trim()||rs.some(r=>!r.q.term.trim()||!r.q.spec.trim())){
if(raw&&!rs.some(r=>r.q.check==='Mismatch'||r.issues.some(x=>!x.startsWith('Verify'))))return ['Goods only','Goods price gap of '+money(Math.max(...rs.map(t=>t.goods))-Math.min(...rs.map(t=>t.goods)))+'.','Confirm the shared order, delivery terms and charges before choosing.']
return ['Review required','Check the order requirements first.',faults.join(' · ')||'Add quantity, destination, specification versions and named delivery terms.']}
if(raw)return ['Goods only','Goods price gap of '+money(Math.max(...rs.map(t=>t.goods))-Math.min(...rs.map(t=>t.goods)))+'.','Add the outstanding charges for a warehouse comparison.']
let open=rs.some(r=>r.missing.length),scenario=rs.some(r=>+r.q.save||r.est.length)
if(open||scenario)label=(scenario?'Scenario':'Known costs')+' · '+d.display
if(rs.length===2&&a.missing.length===1&&!b.missing.length&&gap>0){
let what=costs[a.missing[0]].toLowerCase()
title=A+' has '+diff+' left for '+what+' before '+B+' becomes cheaper.'
sub='Below '+diff+', '+A+' costs less. At '+diff+' they tie. Above it, '+B+' costs less.'
}else if(open){
title=gap?A+' is '+diff+' lower on known costs.':'Known costs are equal.'
sub=a.missing.length?'If '+A+' pays '+diff+' more in outstanding charges than '+B+', they tie.':'Additional charges for '+B+' can only increase its total.'
if(rs.length===3)sub+=' Check all three quotes before deciding.'
}else{
title=gap?A+' costs '+diff+' less than '+B+'.':'Suppliers '+A+' and '+B+' are tied.'
sub=scenario?'This includes estimates or assumed savings. Confirm the inputs before ordering.':'Based on first-order cash outlay at the same warehouse.'
}
if(open&&gap===0&&a.missing.length+b.missing.length===1){let u=a.missing.length?a:b;sub='Any additional charge for '+aName(u)+' breaks the tie in favor of '+aName(u===a?b:a)+'.'}
if(rs.some(r=>r.q.c.some(c=>c.s==='Range'))){let overlap=sorted.some((x,i)=>i&&a.total+a.hi>=x.total+x.lo&&x.total+x.hi>=a.total+a.lo);sub+=overlap?' Cost ranges overlap. Ask for a firm price.':' See the cost bounds below.'}
if(rs.every(r=>r.unit!=null)&&!open){let [u,v]=[...rs].sort((x,y)=>x.unit-y.unit);sub+=' Per sellable unit, '+aName(u)+' '+U(u.unit)+' vs. '+aName(v)+' '+U(v.unit)+'.';if(u!==a&&U(u.unit)!==U(v.unit)&&u.unit<v.unit)title=aName(u)+' costs less per sellable unit.'}
if(rs.length===2&&open&&rs.every(t=>t.hi!=null&&Number.isFinite(t.hi))){
let lower=rs.find((v,i)=>v.total+v.hi<rs[1-i].total+rs[1-i].lo)
title=lower?aName(lower)+' costs less across the entered ranges.':'The cost ranges overlap.'
sub=rs.map(v=>aName(v)+' '+money(v.total+v.lo)+(v.lo===v.hi?'':'–'+money(v.total+v.hi))).join(' · ')+(lower?'. Verify the limits in writing.':'. Ask for a firm price.')
}
if(rs.some(r=>r.q.cur!==d.display)&&rs.some(r=>r.missing.length))sub+=' Thresholds are in '+d.display+'. Enter charges in each quote’s currency.'
return [label,title,sub]}
function sheet(label,fn,len=d.count){return '<div class="sheet" style="--n:'+len+'"><div>'+label+'</div>'+Array.from({length:len},(_,i)=>'<div>'+fn(i)+'</div>').join('')+'</div>'}
function head(){return sheet('',i=>'<span class="letter l'+i+'">'+letters[i]+'</span>Supplier '+letters[i]).replace('sheet','sheet head')}
const cols=(t,key,ty='text',ph='')=>sheet(t,i=>input('q.'+i+'.'+key,'',ty,ph,t+' '+letters[i]))
function charge(j,single=false){
let render=i=>{let p='q.'+i+'.c.'+j+'.',c=get(p.slice(0,-1)),ask=['Pending','Included','N/A'].includes(c.s),title=costs[j]+' '+letters[i]
return '<div class="pair">'+input(p+'s','',states,'',title+' status').replace('<select','<select class="'+(ask?'only ':'')+(c.s==='Pending'?'pending':'')+'"')+(ask?'':input(p+'v','','number',c.s==='Range'?'Min':'Amount',title))+'</div>'+(c.s==='Range'?input(p+'hi','','number','Max',title+' high'):'')+(single&&!ask?'<div class="pair">'+input(p+'repeat','',['Repeat','Once'],'',title+' frequency')+input(p+'ref','','text','Source / payer',title+' source')+'</div>':'')}
return sheet(costs[j],i=>render(single?k:i),single?1:d.count)}
const choose=()=>seg(qs().map((_,i)=>'Supplier '+letters[i]),k,i=>'selectQ('+i+')')
function selectQ(i){k=i;draw()}
function review(i){let q=d.q[i];q.revision=stamp();q.check='Matches';q.spec=d.ver}
function compareLeft(){
return box(flex('<h2>Supplier quotes</h2>',d.count===2?btn('+ Add supplier C','change(()=>d.count=3)','plain'):btn('Hide C','change(()=>{d.count=2;k=Math.min(k,1)})','plain'))+'<div>'+head()+sheet('Goods price',i=>'<div class="pair">'+input('q.'+i+'.unit','',['Unit','Total'],'','Price basis '+letters[i])+input('q.'+i+'.price','','pos','Price','Price '+letters[i])+'</div>')+cols('Quote currency','cur',currency)+cols('Terms & place','term','text','e.g. FOB Ningbo')+[0,1,2,3].map(j=>charge(j)).join('')+'</div>'+details('Other charges · packaging, tooling, delivery & more',costs.slice(4).map((_,j)=>charge(j+4)).join(''))+details('Specifications, MOQ & delivery checks',cols('Quoted version','spec')+cols('Order fit','check',['Review','Matches','Mismatch'])+cols('Minimum order','moq','int')+cols('MOQ per color','minimum','int')+cols('Payment terms','paid')+cols('Valid through','date','date')+cols('Quote date','day','date')+cols('Source','source')+cols('Evidence / gaps','notes')+sheet('After verification',i=>btn('Confirm match','change(()=>review('+i+'))')),qs().some(q=>q.check!=='Matches'||q.revision&&q.revision!==stamp()))+details('What if packaging or yield changes?',cols('Net savings','save','number','Quote currency')+cols('Sellable units','sold','int','All ordered')+'<p class="hint">Net savings = freight saved less repacking costs. Keep protection unchanged. The original outlay stays visible.</p>',qs().some(q=>+q.save>0))+'<small>Enter order-level charges in the supplier’s currency. Included items count only once. Use Landed cost for service fees, one-time costs and tax credits.</small>',d.count===3?'three':'')}
function question(r,zh=false){
let q=r.q,items=r.missing.filter(j=>j!==3).map(j=>zh?cn[j]:costs[j].toLowerCase()),cart=q.cartons?(zh?q.cartons+' 箱':q.cartons+' cartons'):(zh?'整批货物':'the entire order')
return (zh?[r.missing.includes(3)?'请确认将'+cart+'装车并送到指定集货仓的总费用。如已包含，请在更新的报价单上单列注明。请一并确认外箱尺寸、单箱毛重和最早可提货日。':'',items.length?'请列明以下费用，已含或不适用的项目请标注。'+items.join('、')+'。':'',r.issues.length?'请核对规格版本、每色起订量、验收要求和交期，列出差异及小单加价。':'','请确认报价有效期和付款条件。']:[r.missing.includes(3)?'What would you charge to load and deliver '+cart+' to the consolidation warehouse? If already included, please mark it on the revised quote. Please confirm the carton dimensions, gross weight per carton and earliest pickup date.':'',items.length?'Please itemize '+items.join(', ')+'. Mark anything included or inapplicable.':'',r.issues.length?'Please confirm the spec revision, MOQ per color, acceptance criteria and lead time. Flag differences and any small-run surcharge.':'','Please confirm quote validity and payment terms.']).filter(Boolean).join(zh?'':' ')}
function follow(){return box(flex('<h2>Ask supplier '+letters[k]+'</h2>',seg(['EN','中文'],draftLanguage,i=>'draftLanguage='+i+';draw()'))+seg(qs().map((_,i)=>letters[i]),k,i=>'selectQ('+i+')')+'<div class="quote">'+E(question(calc(Q(),k),draftLanguage))+'</div>'+actions(btn(icon(8)+' Copy question','copyText(question(calc(Q(),k),draftLanguage))','primary'),btn('Full RFQ →','go(2)','plain'))+'<small>Supplier copy · No competing prices or budget limits.</small>')}
function demoBtns(){let q=d.q[0],idx=q.c[3].s==='Pending'?0:q.c[3].s==='Extra'&&+q.c[3].v===90?(+q.save===40?(+q.sold===990?3:2):1):-1
return d.demo&&q.cur==='USD'&&d.display==='USD'?'<hr><div class="cap">Try the example · Supplier A</div><div class="steps">'+['Original','Pickup $90','Repack −$40','990 sellable'].map((t,i)=>btn(t,'trial('+i+')',idx===i?'picked':'')).join('')+'</div>'+(idx>=2?'<small>Assumes $80 less freight, $40 repacking and unchanged protection.</small>':''):''}
function trial(i){change(()=>{let q=d.q[0];Object.assign(q.c[3],{s:i?'Extra':'Pending',v:i?'90':''});q.save=i>=2?'40':'';q.sold=i===3?'990':'';k=0})}
function compareRight(){
let rs=all(),[label,title,sub]=decision(rs),max=Math.max(...rs.map(r=>r.total||0),1)
return hero(label,title,sub,'<hr>'+rs.map(r=>flex('<b>Supplier '+aName(r)+'</b>','<b>'+money(r.total)+'</b>')+'<div class="bar"><i style="width:'+100*Math.min(r.goods,r.total)/max+'%"></i><i style="width:'+100*Math.max(0,r.total-r.goods)/max+'%"></i></div>').join('')+'<small><span style="color:#8addbc">●</span> Goods　<span style="color:#eac384">●</span> Added costs　'+(rs.some(r=>r.missing.length)?'Known subtotal':'First order')+'</small>'+demoBtns())+follow()+box('<h2>Cost breakdown · '+d.display+'</h2>'+rs.map(r=>'<div><h3>Supplier '+aName(r)+'</h3>'+row('Original cash outlay',money(r.cash))+row('After assumed savings',money(r.total))+row('Repeat order¹',money(r.repeat))+row('Net per sellable unit',U(r.unit))+(r.missing.length?'<p class="hint">Pending · '+pend(r)+'</p>':'')+(r.total!=null&&r.q.c.some(c=>c.s==='Range')?row('Range',money(r.total+r.lo)+' – '+(isFinite(r.hi)?money(r.total+r.hi):'open')):'')+(r.fi?row(plans[r.fi]+' fee',M(r.f)):'')+btn('Review '+aName(r)+' in landed cost →','k='+r.i+';go(1)','plain')+'</div>').join('')+'<small>¹ Same terms and savings, less one-time charges. Recheck fees and freight for each order.</small>')}

const intro=()=>box(choose()+grid(field('price','Goods price','pos')+field('unit','Price basis',['Unit','Total'])+field('cur','Quote currency',currency)+field('term','Terms & named place','text','EXW Ningbo')))
function landedLeft(){return intro()+box('<h2>Charges · '+Q().cur+'</h2><small>Enter separate payments once, for the entire order. Record the source and who pays. Use “Once” for nonrecurring expenses.</small><div>'+costs.map((_,i)=>charge(i,true)).join('')+'</div>'+grid(field('service','CPH service',plans)+field('recover','Confirmed tax credit','number','Included in outlay'))+btn('Review service fee →','go(3)','plain'))+box('<h2>Quantities & budget</h2>'+grid(field('qty','Ordered units','int',d.qty||'Use demand')+field('ship','Shipped units','int','Use ordered')+field('sold','Sellable units','int','Use shipped')+field('cartons','Cartons','int')+field('life','Lifetime tooling units','int')+field('target','Target per sellable unit · '+d.display,'pos')+field('save','Assumed net savings · '+Q().cur,'number')))}
function landedRight(){let r=calc(Q(),k),q=r.q,t=q.c[5],tool=['Extra','Estimate'].includes(t.s)?r.cv(+t.v):null
return hero('Supplier '+letters[k]+' · '+d.display+' · '+(r.missing.length?'Known subtotal':'Cash outlay'),money(r.total),r.issues.some(x=>/Credit exceeds|Savings exceed/.test(x))?'Check the highlighted cost inputs below.':r.total==null?'Enter a goods value, quantity and any required exchange rate.':r.missing.length?'Still pending · '+pend(r):r.est.length||+q.save?'Includes estimates or assumed savings.':'All charge categories accounted for.','<hr>'+flex('Net per sellable unit','<b class="big">'+U(r.unit)+'</b>'))+box('<h2>From invoice to warehouse</h2>'+note(r.issues.join(' · '))+'<div>'+row('Goods',money(r.goods))+row('Separate payments',money(r.cv(r.extra)))+row('Service & related extras',r.fi?money(r.svc==null?null:r.cv(r.svc+r.add)):'None')+row('Original cash outlay',money(r.cash))+row('Less assumed savings',money(r.cv(+q.save)))+row('Less recoverable tax',money(r.cv(+q.recover)))+row('Net cost',money(r.net))+row('Sellable units',num(r.sold||null))+row('Repeat cash outlay',money(r.repeat))+(q.life&&tool!=null?row('Tooling per lifetime unit',U(tool/q.life)):'')+(q.target&&r.unit!=null?row('Remaining budget',money(+q.target*r.sold-r.net)):'')+'</div><small>Sellable units default to shipped units, then ordered units. Tax credits reduce cost only after you confirm recovery. Enter a target to see the budget left for open items.</small>'+actions(btn('Compare quotes →','go(0)','primary'),btn('Direct vs. agent','go(4)')))+follow()}
const specFields=[['item','Product / use','品名或用途'],['ver','Revision','版本'],['qty','Quantity','数量'],['material','Material & process','材料及工艺'],['size','Dimensions & tolerance','尺寸与公差'],['pack','Packaging','包装'],['sample','Sample requirements','样品要求'],['accept','Acceptance criteria','验收要求'],['deadline','Required delivery','要求到货日'],['dest','Destination','目的地']]
function rfq(zh=false){
return [zh?'您好，请按以下要求报价，逐条注明差异。':'Subject: Quote request — '+(d.item||'Product specifications')+' / '+(d.ver||'Initial inquiry')+'\n\nHello,\nPlease quote the following order and flag any deviations by line number.',...specFields.map(([key,en,ch],i)=>String(i+1).padStart(2,'0')+'  '+(zh?ch:en)+' — '+(d[key]||(zh?'请提议':'Please propose'))),...d.colors.map((c,i)=>c.name||c.qty?'11.'+(i+1)+'  '+(c.name||'Color '+(i+1))+' × '+(c.qty||'?')+(zh?' 件，请注明此色起订量和小单加价。':' units — MOQ and small-run surcharge for this color?'):''),zh?'请列明币种、单价、贸易术语及地点、包装、模具、样品费、运费、交期、付款条件和有效期。谢谢！':'Please list currency, unit price, trade terms and named place, packing, tooling, sample fees, freight, lead time, payment terms and quote validity.\n\nThank you.'].filter(Boolean).join('\n')}
const colorTotal=()=>d.colors.reduce((s,c)=>s+ +c.qty,0)
function rfqLeft(){return box('<h2>Product requirements</h2>'+grid(specFields.slice(3,9).map(([p,t])=>input(p,t,p==='deadline'?'date':'text','Ask supplier to propose')).join(''))+'<small>Use supplier-safe wording. Your text is kept in its original language.</small>')+box(flex('<h2>Color breakdown</h2>',btn('+ Color',"change(()=>d.colors.push({name:'',qty:''}))"))+d.colors.map((c,i)=>'<div class="pair">'+input('colors.'+i+'.name','','text','Color '+(i+1),'Color '+i)+input('colors.'+i+'.qty','','int','Units','Units '+i)+(d.colors.length>1?btn('×','change(()=>d.colors.splice('+i+',1))'):'')+'</div>').join('')+flex('<b id="colorSum">'+num(colorTotal())+' units</b>',btn('Use total as demand',"if(colorTotal())change(()=>d.qty=String(colorTotal()))",'plain'))+(d.demo?btn('Try 3 colors × 200 · MOQ 500','colorsExample()'):'')+choose()+field('minimum','Quoted minimum per color','int')+'<div id="gap"></div>')+box('<h2>Record the supplier’s reply</h2>'+choose()+grid(field('price','Price','pos')+field('unit','Basis',['Unit','Total'])+field('cur','Currency',currency)+field('term','Terms & place')+field('spec','Quoted revision')+field('moq','Overall MOQ','int')+field('check','Order fit',['Review','Matches','Mismatch'])+field('notes','Private notes'))+btn('Compare replies →','go(0)','primary'))}
function colorsExample(){change(()=>{d.colors=['Navy','Sand','Olive'].map(name=>({name,qty:'200'}));d.qty='600';Q().minimum='500'})}
function gapText(){let g=variantGap(Q());return (colorTotal()&&colorTotal()!==+d.qty?'Color quantities do not match demand. ':'')+(g?num(g)+' units short of the combined color minimums. Ask for a small-run surcharge before buying extra inventory.':'')}
function rfqRight(){return box(flex('<h2>Supplier draft</h2>',seg(['English','中文'],draftLanguage,i=>'draftLanguage='+i+';draw()'))+note(gapText())+'<pre>'+E(rfq(draftLanguage))+'</pre>'+actions(btn('Copy draft','copyText(rfq(draftLanguage))','primary'),btn('Bilingual TXT',`download('RFQ.txt',rfq()+'\\n\\n'+rfq(true))`),btn('Reply sheet ↓','reply()'))+'<small>Review the shared product details before sending. No supplier prices, private notes or target costs are included.</small>')+follow()}
function feesLeft(){return box(choose()+'<h2>Agreed order value</h2>'+grid(field('base','Fee base','pos',num(calc(Q(),k).g)+' · goods')+field('cur','Quote & fee currency',currency))+'<small>Blank uses the selected quote’s goods value. Changing currency changes the unit of the input. Fees are calculated in USD.</small>'+field('service','Include in landed cost',plans)+'<div class="tint"><b>Production management · 5%</b><p>Keep your factory. Coordinate samples, production milestones, inspection arrangements and shipment readiness.</p></div><div class="tint"><b>Full sourcing · 8%</b><p>Find suppliers, compare written offers and coordinate samples through production and shipment.</p></div>')+box('<h2>Additional expenses · '+Q().cur+'</h2>'+grid(field('visit','Travel','number')+field('test','Third-party checks','number')+field('extra','Samples or other','number'))+'<small>Only enter costs absent from your landed-cost sheet. These expenses apply to managed options. Confirm scope separately. Coordination does not guarantee quality.</small>')}
function feesRight(){let r=calc(Q(),k)
return hero('Service estimate · USD',r.fi?M(r.f):'Direct purchase',r.b==null?'Enter a positive order value and any required exchange rate.':r.fi?'One service, with a $100 minimum per order.':'No service fee is added to landed cost.', '<hr>'+flex('Fee base','<b>'+M(r.b)+'</b>'))+box('<h2>Choose one service</h2>'+[1,2].map(i=>{let f=fee(r.b,i);return '<div>'+row(plans[i],M(f))+'<p>'+rates[i]*100+'% of order value'+(f?' · '+num(f/r.b*100)+'% effective':'')+'</p>'+btn(r.fi===i?'✓ Included':'Use '+plans[i],"change(()=>Q().service=plans["+i+"])","plain")+'</div>'}).join('')+row('Entered expenses',M(fx(r.add,r.q.cur,'USD')))+row('Selected service + expenses',r.fi&&r.f!=null?M(r.f+fx(r.add,r.q.cur,'USD')):r.fi?'—':'$0')+actions(btn('View landed cost','go(1)','primary'),btn('Direct vs. agent →','go(4)'))+'<small>CPH service schedule · chinapartnerhub.com/services.html · Confirm the fee base and scope in writing.</small>')}
function models(){
let r=calc(Q(),k),usd=v=>fx(v,r.q.cur,'USD')
return Q().m.map((v,i)=>{let g=n(v.g)??usd(r.g),o=n(v.o)??(usd(r.extra+(i?r.add:0)-r.q.save)),b=v.g===''?r.b:g,f=fee(b,i),cash=g>0&&o!=null&&o>=0&&f!=null?roundCash(g+o+f):null,time=v.h==='0'||v.r==='0'?0:v.h&&v.r?+v.h*v.r:null
return {g,o,f,cash,time,total:cash!=null&&time!=null?cash+time:null,custom:i&&v.g===''&&!!Q().base}})}
function directLeft(){let ms=models();return box(choose()+'<h2>Compare purchase routes · USD</h2><small>Blank goods and expenses follow the selected quote. Enter full replacement totals to test an alternative. A goods override also sets the fee base for that route.</small><div>'+sheet('Route',i=>'<b>'+plans[i]+'</b>',3)+[['Goods','g'],['Other cash','o'],['Internal hours','h'],['Hourly cost','r']].map(([t,key])=>sheet(t,i=>field('m.'+i+'.'+key,'',key==='g'?'pos':'number',ms[i][key]==null?'Optional':num(ms[i][key]),plans[i]+' '+t),3)).join('')+'</div>'+actions(btn('Same costs across routes','sameCosts()'),btn('Try $20,000 order','example14()'),btn('Use linked values','change(()=>Q().m=supplier().m)','plain'))+'<small>Production keeps your factory. Full sourcing includes supplier search. Enter hours and a rate for each route to compare economic cost. Include taxes and freight in other cash.</small>','three')+box('<h2>Fee assumptions</h2><p>Production management costs 5% and full sourcing costs 8%, each with a $100 minimum. No savings or quality gains are assumed.</p>'+btn('Check service scope →','go(3)'))}
function sameCosts(){change(()=>{let m=models()[0];Q().m.forEach(v=>{v.g=String(m.g??'');v.o=String(m.o??'')})})}
function example14(){change(()=>{Q().m=supplier().m.map((v,i)=>({...v,g:i===2?'17500':'20000',o:i===2?'3100':'3500'}))})}
function directRight(){let ms=models(),ok=ms.every(m=>m.cash!=null),best=ms.reduce((a,b)=>a.cash<=b.cash?a:b),diff=ok?ms[0].cash-best.cash:0,r=calc(Q(),k),linked=Q().m.some(v=>!v.o),second=[...ms].sort((a,b)=>a.cash-b.cash)[1]
let economic='',incomplete=linked&&r.missing.length>0
if(ms.every(m=>m.total!=null)&&!(incomplete&&r.missing.length===costs.length)){
 let minimum=Math.min(...ms.map(m=>Math.round(100*m.total))),winners=plans.filter((_,i)=>Math.round(100*ms[i].total)===minimum)
 economic='<hr><div class="cap">Including internal time</div><p><strong>'+winners.join(' and ')+(winners.length>1?' tie at ':' costs the least at ')+M(minimum/100)+'.</strong> '+(Math.round(100*ms[0].total)>minimum?M((Math.round(100*ms[0].total)-minimum)/100)+' less than direct purchase.':'')+'</p>'
}
return hero((incomplete?'Known cash only':'Cash comparison')+' · USD',!ok?'Enter the order value.':incomplete&&r.missing.length===costs.length?'Add the non-goods costs.':diff>0&&second.cash===best.cash?'Both managed routes save '+M(diff)+' vs. direct.':diff>0?plans[ms.indexOf(best)]+' saves '+M(diff)+' vs. direct.':second.cash===best.cash?'Cash costs are tied at the low end.':'Direct purchase costs less.',!ok?'Check the exchange rate and nonnegative expenses.':incomplete?'Pending · '+pend(r)+'. Enter other cash totals for each route or complete Landed cost.':linked&&r.issues.length?'Check the selected quote and order requirements before using these figures.':'Based on your cash inputs. Internal time is shown separately.',economic)+box('<h2>Route totals</h2>'+ms.map((m,i)=>{let room=ms[0].cash-m.o,cap=room>100?Math.min(room-100,room/(1+rates[i])):null
return '<div><h3>'+plans[i]+'</h3>'+row('Service fee'+(m.custom?' · agreed base':''),M(m.f))+row('External cash',M(m.cash))+row('Cash + time',M(m.total))+(i&&ok?'<p class="hint">'+(m.cash>ms[0].cash?'Avoid '+M(m.cash-ms[0].cash)+' in losses to break even. ':'')+(cap?'Break-even goods price '+M(cap)+(cap<ms[0].g?' ('+((1-cap/ms[0].g)*100).toFixed(2)+'% below direct)':'')+'.':'No positive break-even goods price.')+'</p>':'')+'</div>'}).join('')+'<small>Break-even assumes a fee on the revised goods value, holding other cash costs fixed. Recalculate freight and taxes if they change.</small>')}

const left=[compareLeft,landedLeft,rfqLeft,feesLeft,directLeft],right=[compareRight,landedRight,rfqRight,feesRight,directRight]
const pages=[{"url":"/tools/compare-supplier-quotes.html","title":"Supplier Quote Comparison | China Partner Hub","desc":"Compare two or three quotes for the same order. Find the missing charge that could change which supplier costs less.","context":"<h2>Supplier Quote Comparison<\/h2><p>Compare two or three quotes for the same order. Find the missing charge that could change which supplier costs less.<\/p><p><strong>Example<\/strong> · If A has $5,095 in known costs and B is at $5,160, a $65 pickup fee makes them equal. Check product specifications before choosing.<\/p><p><a href=\"/insights/compare-chinese-supplier-quotations.html\">How to Compare Chinese Supplier Quotes When the Terms Don’t Match<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/landed-cost.html","title":"Landed Cost Calculator | China Partner Hub","desc":"Add freight, taxes, tooling and other charges once. Compare the cash you pay with the cost per sellable unit.","context":"<h2>Landed Cost Calculator<\/h2><p>Add freight, taxes, tooling and other charges once. Compare the cash you pay with the cost per sellable unit.<\/p><p><strong>Example<\/strong> · Divide net cost by units you can sell. A $5,375 order with 980 sellable items costs about $5.48 each. Check outstanding items before treating this as a final figure.<\/p><p><a href=\"/insights/calculate-landed-cost-china-import.html\">How to Calculate Landed Cost for a China Order<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/rfq-generator.html","title":"RFQ Generator for Chinese Suppliers | China Partner Hub","desc":"Write a bilingual request for quotation and download a reply sheet for your suppliers. Include materials, colours and order quantities.","context":"<h2>RFQ Generator for Chinese Suppliers<\/h2><p>Write a bilingual request for quotation and download a reply sheet for your suppliers. Include materials, colours and order quantities.<\/p><p><strong>Example<\/strong> · Three colours at 200 each meet a 600-piece total. A minimum of 500 per colour would require another 900 units. Ask for the small-run surcharge as well.<\/p><p><a href=\"/insights/factory-moq-per-color-first-order.html\">The Factory Says 500 Pieces. Can You Order 200 in Each Color?<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/sourcing-agent-fee.html","title":"China Sourcing Agent Fee Calculator | China Partner Hub","desc":"Estimate the cost of full sourcing or production management. See how the minimum fee changes the effective rate.","context":"<h2>China Sourcing Agent Fee Calculator<\/h2><p>Estimate the cost of full sourcing or production management. See how the minimum fee changes the effective rate.<\/p><p><strong>Example<\/strong> · On a $5,000 order, full sourcing costs $400 at 8% or production management costs $250 at 5%. Choose one service. Each has a $100 minimum. Confirm separate expenses in advance.<\/p><p><a href=\"/insights/china-sourcing-agent-fees-worth-it.html\">Is a China Sourcing Agent Worth the Fee?<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/direct-vs-agent.html","title":"Direct Buying vs. Sourcing Agent Calculator | China Partner Hub","desc":"Compare the cash and internal time needed to buy directly, manage an existing factory or commission full sourcing.","context":"<h2>Direct Buying vs. Sourcing Agent Calculator<\/h2><p>Compare the cash and internal time needed to buy directly, manage an existing factory or commission full sourcing.<\/p><p><strong>Example<\/strong> · With other costs equal, a $10,000 direct price matches a full sourcing goods price of about $9,259.26 plus 8%. Use your own prices to see which option costs less.<\/p><p><a href=\"/insights/buy-direct-or-hire-china-sourcing-agent.html\">Direct Buying or a China Sourcing Agent? Price the Work Twice<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/cbm.html","title":"CBM Calculator for Shipping | China Partner Hub","desc":"Calculate cubic metres and gross weight for multiple carton sizes or pallets. Carry the dimensions into a freight comparison.","context":"<h2>CBM Calculator for Shipping<\/h2><p>Calculate cubic metres and gross weight for multiple carton sizes or pallets. Carry the dimensions into a freight comparison.<\/p><p><strong>Example<\/strong> · Use packed outside dimensions. Twenty cartons measuring 60 × 40 × 40 cm take up 1.92 m³. At 15 kg each, total gross weight is 300 kg.<\/p><p><a href=\"/insights/calculate-landed-cost-china-import.html\">How to Calculate Landed Cost for a China Order<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/volumetric-weight.html","title":"Volumetric Weight Calculator | China Partner Hub","desc":"Compare actual and dimensional weight, test a smaller carton and choose the divisor and rounding rules on your carrier’s quote.","context":"<h2>Volumetric Weight Calculator<\/h2><p>Compare actual and dimensional weight, test a smaller carton and choose the divisor and rounding rules on your carrier’s quote.<\/p><p><strong>Example<\/strong> · A 60 × 40 × 40 cm carton has a dimensional weight of 16 kg at a divisor of 6,000, or 19.2 kg at 5,000. Check how the carrier rounds each piece.<\/p><p><a href=\"/insights/calculate-landed-cost-china-import.html\">How to Calculate Landed Cost for a China Order<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/shipping-cost.html","title":"International Shipping Cost Calculator | China Partner Hub","desc":"Compare freight quotes, check what each route includes and estimate whether consolidation or repacking saves money.","context":"<h2>International Shipping Cost Calculator<\/h2><p>Compare freight quotes, check what each route includes and estimate whether consolidation or repacking saves money.<\/p><p><strong>Example<\/strong> · If consolidation saves $120 before storage and storage is $15 per day, eight days erase the saving. Use current quotes from your forwarder. This calculator does not fetch live rates.<\/p><p><a href=\"/insights/do-you-need-china-sourcing-agent.html\">Do You Need a China Sourcing Agent or a Freight Forwarder?<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/import-duty.html","title":"Import Duty and Tax Calculator | China Partner Hub","desc":"Estimate duty and other import charges using tax bases and rates you supply. Separate recoverable tax from cash paid.","context":"<h2>Import Duty and Tax Calculator<\/h2><p>Estimate duty and other import charges using tax bases and rates you supply. Separate recoverable tax from cash paid.<\/p><p><strong>Example<\/strong> · An illustrative 5% duty on a $3,500 customs value is $175. Confirm origin, classification and date with the relevant customs authority. This tool does not assign codes or retrieve current rates.<\/p><p><a href=\"/insights/calculate-landed-cost-china-import.html\">How to Calculate Landed Cost for a China Order<\/a> · <a href=\"https://hts.usitc.gov/\">US tariff schedule<\/a> · <a href=\"https://trade.ec.europa.eu/access-to-markets/en/home\">EU Access2Markets<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/production-timeline.html","title":"Production Timeline Planner | China Partner Hub","desc":"Plan samples, manufacturing and shipment forward or backward from delivery. Account for factory closures and overlapping work.","context":"<h2>Production Timeline Planner<\/h2><p>Plan samples, manufacturing and shipment forward or backward from delivery. Account for factory closures and overlapping work.<\/p><p><strong>Example<\/strong> · With no closures or overlap, 5 days for sampling, 15 for production and 10 for transport require 30 elapsed days. Add a second sample round if approval is uncertain.<\/p><p><a href=\"/insights/evaluate-china-factory-production-plan.html\">How to Evaluate a Chinese Factory Before You Book Production<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/purchase-order.html","title":"Purchase Order Generator | China Partner Hub","desc":"Create a buyer’s purchase order with SKU quantities, approved specifications, delivery requirements and payment terms.","context":"<h2>Purchase Order Generator<\/h2><p>Create a buyer’s purchase order with SKU quantities, approved specifications, delivery requirements and payment terms.<\/p><p><strong>Example<\/strong> · Check the revision on the approved sample before issuing a PO. Two lines of 600 units at $3 and 400 at $4 total $3,400 before additional charges.<\/p><p><a href=\"/insights/supplier-quality-acceptance-criteria.html\">Would You Accept 70 Scratched Frames Out of 96?<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/proforma-invoice.html","title":"Proforma Invoice Generator | China Partner Hub","desc":"Prepare a proforma invoice draft, compare it with a purchase order and calculate the deposit and balance for supplier review.","context":"<h2>Proforma Invoice Generator<\/h2><p>Prepare a proforma invoice draft, compare it with a purchase order and calculate the deposit and balance for supplier review.<\/p><p><strong>Example<\/strong> · On an agreed $3,500 invoice total, a 30% deposit is $1,050. Confirm the remaining $2,450 and payment terms with the seller before approval.<\/p><p><a href=\"/insights/compare-chinese-supplier-quotations.html\">How to Compare Chinese Supplier Quotes When the Terms Don’t Match<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/packing-list.html","title":"Export Packing List Generator | China Partner Hub","desc":"Prepare an itemised packing list with carton numbers, quantities, weights and dimensions for a single shipment.","context":"<h2>Export Packing List Generator<\/h2><p>Prepare an itemised packing list with carton numbers, quantities, weights and dimensions for a single shipment.<\/p><p><strong>Example<\/strong> · Nineteen cartons of 50 plus a final carton of 30 give 980 shipped units. Reconcile the remaining 20 against a 1,000-unit order.<\/p><p><a href=\"/insights/cost-of-returns-damage-delays.html\">What Does a Damaged Delivery Really Cost You?<\/a> · <a href=\"/insights/buyer-pre-shipment-review.html\">Pre-shipment worksheet<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/commercial-invoice.html","title":"Commercial Invoice Generator | China Partner Hub","desc":"Draft a commercial invoice from the actual shipment. Check SKU quantities against the packing list and purchase order.","context":"<h2>Commercial Invoice Generator<\/h2><p>Draft a commercial invoice from the actual shipment. Check SKU quantities against the packing list and purchase order.<\/p><p><strong>Example<\/strong> · For 980 units shipped at $3.50 each, the goods line totals $3,430. The seller should confirm the transaction details, origin and applicable requirements before issue.<\/p><p><a href=\"/insights/calculate-landed-cost-china-import.html\">How to Calculate Landed Cost for a China Order<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/china-office-cost.html","title":"China Buying Office Cost Calculator | China Partner Hub","desc":"Compare annual costs for an in-house China team, remote management and project-based sourcing. Include hiring and oversight.","context":"<h2>China Buying Office Cost Calculator<\/h2><p>Compare annual costs for an in-house China team, remote management and project-based sourcing. Include hiring and oversight.<\/p><p><strong>Example<\/strong> · Minimum fees apply per order. Twelve $1,000 orders with a $100 minimum cost $1,200 in service fees. Include any separate project expenses and compare equivalent work.<\/p><p><a href=\"/insights/china-buying-office-or-project-support.html\">Do You Need a Buying Office in China?<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"},{"url":"/tools/container-loading.html","title":"3D Container Loading Calculator | China Partner Hub","desc":"Test carton placement, door clearance, payload and stacking limits. View a proposed layout and understand why some cargo may not fit.","context":"<h2>3D Container Loading Calculator<\/h2><p>Test carton placement, door clearance, payload and stacking limits. View a proposed layout and understand why some cargo may not fit.<\/p><p><strong>Example<\/strong> · An upright carton 2,300 mm high cannot pass straight through a 2,292 mm opening. Confirm equipment dimensions, loading access, balance and securing with your loading team before booking.<\/p><p><a href=\"/insights/what-china-sourcing-agent-does.html\">What Does a China Sourcing Agent Actually Do on a Live Order?<\/a><\/p><a href=\"/tools/\">All 16 tools<\/a>　<a href=\"/insights/china-sourcing-decisions.html\">Buying guides<\/a>　<a href=\"/services.html\">Services and fees<\/a>"}]
function go(i){if(!pages[i])return;if(window.location.pathname!==pages[i].url)window.history.pushState(null,'',pages[i].url);route()}
function route(){let i=pages.findIndex(p=>p.url===location.pathname);page=Math.max(0,i);let info=pages[page];document.title=info.title;document.querySelector('link[rel=canonical]').href=info.url;document.querySelector('meta[name=description]').content=info.desc;$('toolContext').innerHTML=info.context;draw();window.scrollTo(0,0)}
window.addEventListener('popstate',route)
$('tabs').addEventListener('click',ev=>{const a=ev.target.closest('a');if(!a||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;const idx=pages.findIndex(r=>r.url===a.pathname);if(idx>=0){ev.preventDefault();go(idx)}})

const methods=['First order = goods + separate charges + selected service and extras − assumed savings. The gap between known totals is the extra amount the lower quote can absorb. At $5,095 vs. $5,160, $65 ties the quotes. Verify written specifications before choosing.','Net per sellable unit = (cash outlay − confirmed recoverable tax) ÷ sellable units. $5,375 ÷ 980 = $5.4847. A missing charge keeps this a subtotal.','One line per requirement. For 3 colors × 200 units with a minimum of 500 each, the combined shortfall is 900. Ask for a surcharge before raising quantities.','Fee = the greater of $100 or the agreed base × one service rate. On $5,000, production is $250 or full sourcing is $400. No fee is calculated for an empty order.','Economic cost = external cash + hours × hourly cost. With equal other costs, a $1,000 direct order breaks even at $900 in goods plus the $100 minimum.']
function draw(){
navigation()
$('app').innerHTML='<div class="title flex"><div><h1>'+titles[page]+'</h1><p>'+subs[page]+'</p></div>'+actions(d.demo?'<span class="tag">Example order</span>':btn('Load example','resetOrder(true)'),btn('Start fresh','resetOrder(false)'))+'</div><section class="box order"><div class="cap">'+icon(7)+' Order</div>'+input('item','Product','text','Name or use')+input('ver','Spec revision','text','e.g. V1')+input('qty','Units needed','int','Quantity')+input('dest','Warehouse','text','City, country')+btn(([3,4,14].includes(page)?'USD':d.display)+' ⇄','currencyBox()')+'</section><div id="alerts"></div><div class="layout"><div class="stack" id="left">'+left[page]()+'</div><div class="stack" id="right">'+right[page]()+'</div></div><div class="sp">'+box((page>=5?extraActions():flex(actions(btn('Internal report ↓','report()','primary'),btn('Comparison CSV ↓','comparisonCSV()'),btn('Print / PDF','printIt()')),btn('Save order file','files()','plain')))+details('How this works',E(methods[page])+'<p>Order inputs are private to this tab. Export a file to resume later. Example data is fictional. Exchange rates, taxes and freight are buyer inputs. Method version · Dec 2026.</p>'))+'</div>'
alerts()}
function alerts(){
let errors=all().filter(r=>r.q.revision&&r.q.revision!==stamp()).map(r=>aName(r)).join(', '),msg=errors?'Order changed. Reconfirm '+errors+' in Compare quotes before relying on these figures. ':''
if(d.q.slice(0,d.count).some(q=>q.cur!==d.display||q.cur==='CNY'&&(page>=3||q.service!=='Direct')))msg+=d.fx?'FX · 1 USD = '+d.fx+' CNY · '+(d.fxsrc||'Source needed')+' · '+(d.fxdate||'Date needed'):'Set the USD / CNY rate to convert currencies.'
$('alerts').innerHTML=msg?'<div class="sp">'+note(msg)+'</div>':''
extraAlerts();refineView();localStatus();if($('colorSum'))$('colorSum').textContent=num(colorTotal())+' units'
if($('gap'))$('gap').innerHTML=note(gapText())
if(page===4)models().forEach((v,i)=>['g','o'].forEach(key=>{let el=document.querySelector('[data-p="q.'+k+'.m.'+i+'.'+key+'"]');if(el)el.placeholder=num(v[key])}))}
function snapshot(){return JSON.stringify(d)}
function saveStep(){hist.push(snapshot());if(hist.length>60)hist.shift();future=[];dirty=true}
function change(fn){saveStep();let prev=reviewMap();fn();compareDocs(prev);draw()}
let editing=null
document.addEventListener('focusin',e=>{if(e.target.dataset.p)editing=null})
document.addEventListener('click',e=>{let bad=document.querySelector('dialog[open] input:invalid,main input:invalid');if(bad&&e.target.closest('button,a,select')&&!['Start fresh','Close','Undo'].includes(e.target.textContent)){e.preventDefault();e.stopPropagation();bad.reportValidity()}},true)
function keyHint(el){return el.min==='0.00000001'?'Enter a positive value. Zero cannot be used here.':el.min==='1'?'Enter a positive whole number.':'Enter a valid nonnegative amount.'}
function edit(e){
let el=e.target,p=el.dataset.p;if(!p||e.type==='input'&&el.tagName==='SELECT'||e.type==='change'&&el.tagName!=='SELECT')return
if(!el.validity.valid){$('quickValue').textContent='Check your inputs';el.reportValidity();$('right').innerHTML=note(keyHint(el));return}
let parts=p.split('.'),key=parts.pop(),obj=parts.reduce((a,b)=>a[b],d)
if(editing!==p){saveStep();editing=p}
if(['item','ver','dest','qty','material','size','pack','sample','deadline','accept','colors'].includes(p.split('.')[0]))d.q.forEach(q=>{if(q.price&&!q.revision)q.revision=stamp()})
if(key==='display'&&obj.display!==el.value&&d.q.some(q=>q.target)){
if(!+d.fx){el.value=obj.display;alert('Enter the exchange rate first to preserve your target cost.');return}
d.q.forEach(q=>{if(q.target)q.target=String(fx(+q.target,obj.display,el.value))})}
obj[key]=el.value
let manual=p.match(/^q[.]([012])[.]c[.]([01])[.](v|s)$/);if(manual)X().refs[2*Number(manual[1])+Number(manual[2])]=''
if(!p.startsWith('x.')&&key==='price'&&obj.price&&!obj.revision)obj.revision=stamp()
if(!p.startsWith('x.')&&key==='check'&&el.value==='Matches')obj.revision=stamp()
if(p.startsWith('x.'))onExtraEdit(p);else if(['ver','accept','pack','deadline','qty','item','dest'].includes(p))touchDoc(p);if(el.closest('dialog')){$('right').innerHTML=right[page]();alerts();return}
if(el.tagName==='SELECT'){
let open=[...document.querySelectorAll('main details')].map(a=>a.open),y=scrollY;draw();document.querySelectorAll('main details').forEach((a,i)=>{if(open[i])a.open=true});window.scrollTo(0,y)
}else{$('right').innerHTML=right[page]();alerts()}
}
document.addEventListener('input',edit);document.addEventListener('change',edit)
function pop(t,body){$('modal').innerHTML=flex('<h2>'+t+'</h2>',btn('Close',"$('modal').close()"))+'<div class="stack sp">'+body+'</div>';$('modal').showModal()}
function closePop(){$('modal').close();draw()}
function currencyBox(){pop('Currency settings',grid(input('display','Comparison & landed cost',currency)+input('fx','1 USD in CNY','pos','Enter rate')+input('fxsrc','Rate source')+input('fxdate','Rate date','date'))+'<small>Quote amounts stay in their original currency. Agent fees and route comparisons use USD. Targets are entered in the display currency.</small>'+btn('Done','closePop()','primary'))}
function historyBox(){pop('Order history',actions(btn('Undo ('+hist.length+')','undo(false)'),btn('Redo ('+future.length+')','undo(true)'))+'<small>Up to 60 changes in this tab. Starting fresh clears history. Export a separate file to keep a permanent snapshot.</small>'+hist.slice().reverse().map((s,i)=>{let old=JSON.parse(s),cur=d;d=old;let t=page<5?decision(all())[1]:names[page]+' · '+old.x.packs.length+' box types';d=cur;return btn(E((i+1)+' step(s) back · '+old.item+' · '+old.qty+' units · '+t),'backSteps('+(i+1)+')')}).join(''))}
function backSteps(n){while(n--)undo(false)}
function undo(redo){let a=redo?future:hist,b=redo?hist:future;if(!a.length)return;b.push(snapshot());d=JSON.parse(a.pop());k=Math.min(k,d.count-1);closePop()}
function resetOrder(demo){if(dirty&&!confirm('Replace the current order and clear its history? Export a file first if you need it later.'))return;replace(fresh(demo))}
function replace(next){batchIndex=0;logo='';$('print').textContent='';$('modal').innerHTML='';d=next;k=draftLanguage=0;hist=[];future=[];dirty=false;closePop();scrollTo(0,0)}
function files(){pop('Order file', '<p>Everything stays in this tab until you download it. The unencrypted project file contains all supplier quotes, hidden columns, notes and budgets. Keep it private on shared computers.</p>'+btn('Export current order · JSON','exportOrder()','primary')+btn('Restore from file',"$('upload').click()")+btn('Download internal report','report()')+btn('Clear order and history','resetOrder(false)','plain'))}
function download(name,s){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:name.endsWith('.xlsx')?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'text/plain;charset=utf-8'}));a.download='CPH-'+name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function exportOrder(){download('Order-v2.json',JSON.stringify({version:2,order:d},null,2));dirty=false;localStatus()}
function valid(x,t,key=''){
if(key==='x')return checkExtra(x,t);if(typeof t==='string'){
if(typeof x!=='string'||x.length>5000)return false
let opts={cur:currency,display:currency,service:plans,unit:['Unit','Total'],check:['Review','Matches','Mismatch'],repeat:['Repeat','Once'],s:states}
if(Object.hasOwn(opts,key))return opts[key].includes(x)
if(x&&['qty','ship','sold','life','cartons','minimum','moq','price','fx','target','base','g','o','v','hi','h','r','recover','visit','test','extra','save'].includes(key))return isFinite(+x)&&+x>=0&&(!['qty','ship','sold','life','cartons','minimum','moq'].includes(key)||Number.isSafeInteger(+x)&&+x>0)&&(!['price','fx','target','base','g'].includes(key)||+x>0)
return true}
if(Array.isArray(t))return Array.isArray(x)&&(key==='colors'?x.length>0&&x.length<=200:x.length===t.length)&&x.every((v,i)=>valid(v,t[i]??t[0]))
if(typeof t==='object')return x&&typeof x==='object'&&Object.keys(x).length===Object.keys(t).length&&Object.keys(t).every(a=>Object.hasOwn(x,a)&&valid(x[a],t[a],a))
return key==='count'?[2,3].includes(x):typeof x===typeof t}
$('upload').onchange=async e=>{let f=e.target.files[0];if(!f)return;e.target.value='';try{if(f.size>20000000)throw Error();let x=JSON.parse(await f.text());if(x.version===1)x.order.x=extension(false);if(![1,2].includes(x.version)||!valid(x.order,fresh()))throw Error();if(!dirty||confirm('Replace this order and its history?'))replace(x.order)}catch{alert('Choose a valid CPH order file (version 1 or 2). Your current order is unchanged.')}}
async function copyText(s){try{await navigator.clipboard.writeText(s);if($('modal').open)$('modal').close();$('toast').textContent='Copied · Nothing sent';clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2300)}catch{if($('modal').open)$('modal').close();pop('Select and copy','<pre>'+E(s)+'</pre>')}}
function reply(){let rows=[['Line','Requirement / 要求','Buyer input / 需求','Supplier reply / 工厂回复'],...specFields.map(([p,t,z],i)=>[i+1,t+' / '+z,d[p]||'Please propose','']),...d.colors.flatMap((c,i)=>c.name.trim()||c.qty?[['11.'+(i+1),'Color MOQ & surcharge / 每色起订量及加价',[c.name.trim(),c.qty].filter(Boolean).join(' × '),'']]:[]),...['Currency / 币种','Unit price / 单价','MOQ / 起订量','Terms & place / 贸易条款和地点','Lead time / 交期','Payment / 付款','Validity / 有效期',...costs.map((c,i)=>c+' / '+cn[i])].map((t,i)=>[12+i,t,'',''])]
download('Supplier-reply.csv','\ufeff'+rows.map(a=>a.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'))}
function brief(){buyerBrief()}

function reportText(){if(isDoc()){let r=docResult();return [r.title,...r.meta.map(a=>a.join(' · ')),r.columns.join(' | '),...r.data.map(a=>a.join(' | ')),...r.totals.map(a=>a.join(' · ')),r.notes].join('\n')}if(page>=5)return extraReport();
let rs=all()
return ['INTERNAL ONLY · '+today()+(d.demo?' · EXAMPLE':''),...specFields.map(([p,t])=>t+' — '+(d[p]||'—')),d.colors.map(c=>[c.name.trim(),c.qty].filter(Boolean).join(' × ')).filter(Boolean).join(', '),'1 USD = '+(d.fx||'?')+' CNY · '+d.fxsrc+' '+d.fxdate,...decision(rs),...rs.map(r=>{let q=r.q;return ['\nSUPPLIER '+aName(r)+' · '+q.source+' '+q.day,q.spec+' · '+q.term+' · '+q.check+' · '+q.paid+' · Valid through '+q.date,q.notes,...r.issues,'Goods '+money(r.g,q.cur)+' · Ordered '+r.qty+' · Sellable '+r.sold,...q.c.map((c,j)=>costs[j]+' — '+c.s+(['Extra','Estimate','Range'].includes(c.s)?' '+(c.v===''?'pending':c.v)+(c.s==='Range'?' to '+c.hi:'')+' '+q.cur+' · '+c.repeat+' '+c.ref:'')),q.service+' · Fee '+M(r.f)+' · Managed extras '+money(r.fi?r.add:0,q.cur),'Known cash '+money(r.cash)+' · Assumed savings '+money(r.cv(+q.save))+' · Adjusted '+money(r.total)+' · Repeat '+money(r.repeat),'Tax credit '+money(r.cv(+q.recover))+' · Net '+money(r.net)+' · Per sellable unit '+U(r.unit),'Follow-up · '+question(r),question(r,true)].join('\n')}),'\nSERVICE OPTIONS · '+letters[k]+' · USD','Production '+M(fee(rs[k].b,1))+' or full sourcing '+M(fee(rs[k].b,2)),...models().map((m,i)=>plans[i]+' · Goods '+M(m.g)+' · Other '+M(m.o)+' · Fee '+M(m.f)+' · Cash '+M(m.cash)+' · With time '+M(m.total)),methods[page]].join('\n')}
function comparisonCSV(){
let rs=all(),rows=[['INTERNAL ONLY',...rs.map(r=>'Supplier '+aName(r))]]
function line(t,fn){rows.push([t,...rs.map(fn)])}
line('Product',()=>d.item);line('Specification',r=>r.q.spec);line('Delivery point',()=>d.dest);line('Terms',r=>r.q.term);line('Source',r=>r.q.source);line('Quote date',r=>r.q.day);line('Valid until',r=>r.q.date);line('Quantity',r=>r.qty);line('Quote currency',r=>r.q.cur);line('Goods',r=>r.g)
costs.forEach((t,j)=>{line(t+' status',r=>r.q.c[j].s);line(t,r=>{let c=r.q.c[j];return c.s==='Range'?c.v+' to '+c.hi:['Extra','Estimate'].includes(c.s)?c.v:''})})
line('Service',r=>r.q.service);line('Service fee USD',r=>r.f);line('Service extras in quote currency',r=>r.fi?r.add:0)
line('CNY per USD',()=>d.fx);line('Known cash / '+d.display,r=>r.cash);line('Scenario / '+d.display,r=>r.total);line('Repeat / '+d.display,r=>r.repeat);line('Sellable units',r=>r.sold);line('Net per sellable / '+d.display,r=>r.unit);line('Pending',pend);line('Review',r=>r.issues.join(', '));line('Supplier question',r=>question(r));rows.push(['Assessment',...decision(rs)])
download('Internal-comparison.csv','\ufeff'+rows.map(a=>a.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'))}
function report(){download('Internal.txt',reportText())}
function printIt(){document.getElementById('pageRule')?.remove();$('print').textContent=reportText();window.print()}
const sections=['Sourcing','Logistics','Documents','Planning'],starts=[0,5,10,14,16],codes=['08','01','12','13','14','02','10','06','07','16','11','03','04','05','15','09']
const little=['Compare','Landed','RFQ','Fees','vs. Agent','Volume','Weight','Freight','Duties','Timeline','PO','Proforma','Packing','Invoice','Office','Loading']
const ext=[
['cbm','Carton volume','How much space will your order take?','Use packed dimensions. Enter one row per carton type or loaded pallet.','Multiply the external dimensions in meters by the number of packages. Gross weight includes packaging.'],
['volumetric-weight','Billable weight','What weight will the carrier charge for?','Compare your current cartons with a smaller packing option.','Volumetric kg = volume in cm³ divided by the carrier divisor. Round up at the selected billing level.'],
['shipping-cost','Freight quotes','Which shipping option costs less?','Use your forwarder’s prices and check the delivery scope.','LCL uses the greater of cubic meters and metric tons. Weight-based quotes use the billing rules in Billable weight.'],
['import-duty','Import charges','Estimate taxes at import','Use amounts or rates confirmed for your goods and destination.','Each percentage applies to its own entered base. This worksheet does not classify products or retrieve rates.'],
['production-timeline','Timeline','When should production start?','Work back from delivery or plan forward from a start date.','Durations use elapsed calendar days. Parallel tasks start together. Excluded days do not count toward work time.'],
['purchase-order','Purchase order','Create a purchase order','Specify what you expect the supplier to deliver.','Buyer draft. Confirm product revisions, quantity, payment and acceptance in writing.'],
['proforma-invoice','Proforma invoice','Review the proforma invoice','Check the seller’s terms against your purchase order.','Net total = line values less discount plus freight, insurance and other charges. Deposit applies to this total.'],
['packing-list','Packing list','Record what actually shipped','Keep one batch per dispatch. Use one carton range for a mixed box.','Each SKU quantity applies to every carton in the range. The packing list excludes prices.'],
['commercial-invoice','Commercial invoice','Invoice this shipment','Use actual transaction values and reconcile each SKU with the packing list.','The seller must verify the description, classification, origin, value and quantities. No automatic signature.'],
['china-office-cost','China office','What would a China team cost?','Compare year one and recurring costs across three operating models.','Service fees are calculated for each order separately. The comparison excludes product costs common to all routes.'],
['container-loading','Container loading','Will the load fit through the doors?','Check clearance, payload and stacking limits before booking.','This is a conservative rectangular packing estimate using uniform stacks per footprint. It does not certify safe loading, balance, securing or handling.']]
for(let [slug,name,title,sub,method] of ext){paths.push(slug);names.push(name);titles.push(title);subs.push(sub);methods.push(method)}
left.push(packLeft,weightLeft,freightLeft,dutyLeft,timeLeft,docLeft,docLeft,docLeft,docLeft,officeLeft,loadLeft)
right.push(packRight,weightRight,freightRight,dutyRight,timeRight,docRight,docRight,docRight,docRight,officeRight,loadRight)
function navigation(){
let g=starts.findIndex(x=>x>page)-1
$('groups').innerHTML=sections.map((name,i)=>btn(name,'go('+starts[i]+')',g===i?'sel':'')).join('')+btn('All 16 tools','directory()','allBtn')
$('tabs').innerHTML=names.map((t,i)=>'<a '+(i<starts[g]||i>=starts[g+1]?'hidden ':'')+'href="/tools/'+paths[i]+'.html" class="'+(i===page?'on':'')+'">'+(i<5?icon(i):'<span class="idx">'+codes[i]+'</span>')+'<span class="wide">'+t+'</span><span class="mobile">'+little[i]+'</span></a>').join('')
$('tabs').style.setProperty('--cols',starts[g+1]-starts[g])}
function oldDirectory(){pop('All sourcing tools','<input placeholder="Find a tool" oninput="filterTools(this.value)" aria-label="Find a tool">'+sections.map((s,j)=>'<div><div class="cap">'+s+'</div><div class="grid sp">'+names.map((name,i)=>i>=starts[j]&&i<starts[j+1]?btn(codes[i]+'　'+name,"$('modal').close();go("+i+")",'jump'):'').join('')+'</div></div>').join(''))}
function filterTools(s){document.querySelectorAll('.jump').forEach(el=>el.hidden=!el.textContent.toLowerCase().includes(s.toLowerCase()))}
const X=()=>d.x,I=(p,t,ty='number',ph='')=>input('x.'+p,t,ty,ph),T=(p,t,ph)=>I(p,t,'text',ph),H=t=>'<h2>'+E(t)+'</h2>',small=t=>'<small>'+E(t)+'</small>',next=i=>btn(names[i]+' →','go('+i+')','primary'),unitText=(v,u)=>v==null?'—':num(v)+' '+u,join=a=>a.join(''),sum=(a,f=x=>x)=>a.reduce((s,v,i)=>s+f(v,i),0),clone=v=>JSON.parse(JSON.stringify(v)),tint=s=>'<div class="tint">'+E(s)+'</div>',money2=(v,c='USD')=>v==null?'—':v.toLocaleString('en-US',{style:'currency',currency:c})
function list(p,make){return get('x.'+p).map((v,i)=>make(p+'.'+i+'.',v,i)).join('')}
function removeBtn(p,i){return get('x.'+p).length>1?btn('Remove',"change(()=>get('x."+p+"').splice("+i+",1))",'plain'):''}
function addBtn(p,t,type){return btn('+ '+t,"change(()=>get('x."+p+"').push("+type+"))")}
function extension(demo){
let x={packs:[pack()],bill:{divisor:'',basis:'Shipment',rounding:'',floor:'',repack:'',kgRate:''},origin:'',ready:'',cargo:'',routes:[routeRow(),routeRow()],split:'',storage:'',wait:'',limit:'',allocation:'Volume',taxes:[taxRow()],taxCur:'USD',made:'',hs:'',refs:['','','','','',''],time:timeData(demo),docs:docData(demo),office:officeData(demo),load:loadData(demo)}
if(demo){Object.assign(x,{origin:'Ningbo, China',cargo:'Canvas bags',split:'392',storage:'15',wait:'0',limit:'4',made:'China'})
Object.assign(x.packs[0],{sku:'TB-04',plant:'A',length:'60',width:'40',height:'40',alt:'35',boxes:'20',weight:'15',netKg:'14',pieces:'50'})
Object.assign(x.bill,{divisor:'6000',kgRate:'4',repack:'40'})
Object.assign(x.routes[0],{mode:'LCL',rate:'100',fixed:'80',days:'28',scope:'Complete',source:'Example LCL'})
Object.assign(x.routes[1],{mode:'Air / courier',rate:'4',days:'7',scope:'Complete',source:'Example air'})
x.taxes=[{...taxRow(),taxName:'Duty',basis:'3500',percent:'5',evidence:'Example only'},{...taxRow(),taxName:'Local tax',basis:'3675',percent:'10',evidence:'Example only'}]}
return x}
function checkExtra(v,t,key=''){
if(typeof t==='string'){
if(typeof v!=='string'||v.length>250000)return false
if(!v)return true
if(key==='cur'||key==='taxCur')return currency.includes(v)
if(key==='measure')return Object.hasOwn(scales,v)
if(key==='mode')return ['Flat','FCL','LCL','Air / courier'].includes(v)
if(['boxes','first','last','units','per','pieces','rounds','orders','layers','containers'].includes(key))return Number.isSafeInteger(+v)&&+v>0
if('width height length alt netKg weight share worth divisor rounding floor repack kgRate rate fixed days pick last packCost split storage wait limit basis percent amount credit value staff rent trips hours hourly setup insideL insideW insideH doorW doorH payload gap deposit balance freight insurance other discount each net gross cmL cmW cmH'.split(' ').includes(key))return (key==='basis'&&['Shipment','Per package'].includes(v))||Number.isFinite(+v)&&+v>=0
return true}
if(key==='versions'){try{if(!Array.isArray(v)||!v.length||v.length>100)return false;return v.every(s=>{if(s==='')return v.length===1;let a=JSON.parse(s).v;return typeof a.title==='string'&&Array.isArray(a.meta)&&Array.isArray(a.columns)&&Array.isArray(a.data)&&a.totals.every(t=>typeof t[1]==='number')})}catch{return false}}
if(Array.isArray(t))return Array.isArray(v)&&v.length>0&&v.length<=2000&&(!['routes','refs','steps','teams'].includes(key)||v.length===t.length)&&v.every((a,i)=>checkExtra(a,t[i]??t[0]))
return !!v&&typeof v==='object'&&Object.keys(t).length===Object.keys(v).length&&Object.keys(t).every(p=>Object.hasOwn(v,p)&&checkExtra(v[p],t[p],p))}
function docSignature(){let a=D();return JSON.stringify([a.po,a.pi,a.batches,d.ver,d.accept,d.pack,d.deadline,d.qty,d.item,d.dest])}
function onExtraEdit(p){if(p.startsWith('x.docs.')&&p!=='x.docs.format')touchDoc(p)}

function extraAlerts(){
if(!d?.x)return
if(page===15)paint()
if(page<5&&qs().some((q,i)=>stale(i)))$('alerts').innerHTML+=note('Shipping or duty inputs changed. Review the transferred charges and apply again before relying on totals.')
}
function extraActions(){return isDoc()?docButtons():actions(btn('Download summary ↓','report()','primary'),btn('Print / PDF','printIt()'),btn('Order file','files()'))}
function extraReport(){let summary=$('right').cloneNode(true);summary.querySelectorAll('.coach,button,.seg').forEach(v=>v.remove());summary.querySelectorAll('h2,h3,div,p,small,b,span').forEach(el=>el.append(document.createTextNode(el.matches('span,b')?'  ':'\n')));return [names[page],d.demo?'FICTIONAL EXAMPLE':'PRIVATE WORKSHEET',today(),d.item,d.ver,d.dest,summary.textContent.replace(/\\n{3,}/g,'\\n\\n').trim(),...Array.from($('left').querySelectorAll('label')).map(l=>l.firstChild.textContent+' — '+(l.querySelector('input,select')?.value||'—'))].join('\n')}
function signature(j,i){let x=X();return JSON.stringify([d.dest,d.qty,d.ver,d.item,d.fx,d.display,d.q[i].cur,j?[x.taxes,x.made,x.taxCur,x.hs]:[x.packs,x.bill,x.routes,x.origin,x.ready,x.storage,x.wait]])}
function stale(i){return [0,1].some(j=>X().refs[2*i+j]&&X().refs[2*i+j]!==signature(j,i))}
function transfer(j,amount,cur,recover=0,source=''){
let q=Q(),v=fx(amount,cur,q.cur),credit=fx(recover,cur,q.cur)
if(v==null||v<0||credit==null)return alert('Set the USD / CNY exchange rate first.')
if(!confirm('Replace '+costs[j]+' for supplier '+letters[k]+' with '+money2(v,q.cur)+(j?' and replace the recoverable amount with '+money2(credit,q.cur):'')+'? Check for duplicate charges.'))return
change(()=>{Object.assign(q.c[j],{s:'Estimate',v:v.toFixed(2),ref:source,repeat:'Repeat'});if(j)q.recover=credit.toFixed(2);X().refs[k*2+j]=signature(j,k)});go(1)}


const scales={cm:.01,mm:.001,m:1,in:.0254}
function pack(){return {sku:'',plant:'',length:'',width:'',height:'',boxes:'',weight:'',netKg:'',pieces:'',alt:'',measure:'cm',turn:'Upright',layers:'',share:'',worth:'',kind:'Carton'}}
function dims(b,alt=false){return [b.length,b.width,alt&&b.alt?b.alt:b.height].map(v=>v*scales[b.measure])}
function cargo(alt=false){
let a=X().packs,ok=a.every(b=>[...dims(b,alt),+b.boxes].every(v=>v>0)),has=a.every(b=>+b.weight&&+b.boxes),rows=a.map(b=>{let [l,w,h]=dims(b,alt);return {vol:l*w*h,kg:+b.weight,count:+b.boxes}})
return {rows,volume:ok?sum(rows,b=>b.vol*b.count):null,kg:has?sum(rows,b=>b.kg*b.count):null,count:sum(rows,b=>b.count)}}
function packLeft(){return list('packs',(p,b,i)=>box(flex(H('Package '+(i+1)),removeBtn('packs',i))+grid(T(p+'sku','SKU / description')+T(p+'plant','Supplier code')+I(p+'kind','Handling unit',['Carton','Loaded pallet'])+I(p+'measure','Dimensions in',Object.keys(scales))+['length','width','height','boxes','weight','netKg','pieces','alt'].map((key,j)=>I(p+key,['Length','Width','Height','Packages','Gross kg each','Net kg each','Units per package','Alternative height'][j],[3,6].includes(j)?'int':'pos',j>3?'Optional':'')).join(''))+small('For pallets, use the outside dimensions and weight of the loaded pallet.')))+addBtn('packs','Package type','pack()')}
function packRight(){let c=cargo();return hero('Shipment volume',unitText(c.volume,'m³'),c.volume?num(c.volume*35.3146667)+' ft³ · '+num(c.count)+' packages':'Enter all dimensions and counts.')+box(H('Package details')+row('Gross weight',unitText(c.kg,'kg'))+list('packs',(p,b,i)=>row(E(b.sku||'Type '+(i+1)),unitText(c.rows[i].vol*c.rows[i].count||null,'m³'))+(+b.netKg>+b.weight&&b.weight?note('Net weight exceeds gross weight.'):''))+actions(next(6),next(7),next(15))+small('Shared with shipping and container loading. Import into a packing list only after verifying actual quantities.'))}
function billed(alt=false){
let c=cargo(alt),b=X().bill,div=+b.divisor,r=+b.rounding,round=v=>r?Math.ceil(v/r-1e-9)*r:v,vol=c.volume&&div?c.volume*1e6/div:null
return {...c,vol,bill:vol&&c.kg?Math.max(+b.floor,b.basis==='Shipment'?round(Math.max(vol,c.kg)):sum(c.rows,x=>x.count*round(Math.max(x.kg,x.vol*1e6/div)))):null}}
function weightLeft(){return box(H('Carrier rules')+grid(I('bill.divisor','Divisor · cm³/kg','pos','e.g. 6000')+I('bill.basis','Billing level',['Shipment','Per package'])+I('bill.rounding','Round up to kg','number','Exact')+I('bill.floor','Shipment minimum · kg')+I('bill.kgRate','Rate · USD/kg')+I('bill.repack','Repacking total · USD'))+small('Enter a second height below to test a smaller carton. Actual weight stays constant.'))+packLeft()}
function weightRight(){
let c=billed(),a=billed(true),b=X().bill,s=c.bill&&a.bill&&b.kgRate!==''?(c.bill-a.bill)*b.kgRate:null
return hero('Chargeable weight',unitText(c.bill,'kg'),c.bill?'Actual '+num(c.kg)+' kg · Volumetric '+num(c.vol)+' kg':'Enter dimensions, count, gross weight and a divisor.')+box(H('Alternative packaging')+row('New volume',unitText(a.volume,'m³'))+row('New chargeable weight',unitText(a.bill,'kg'))+row('Freight saved',M(s))+row('Net savings',M(s==null||b.repack===''?null:s-b.repack))+small('Enter a rate and repacking cost, even if zero. Confirm protection and weight before using this scenario.')+next(7))}
function routeRow(){return {mode:'Flat',cur:'USD',rate:'',fixed:'',floor:'',containers:'',scope:'Delivery pending',days:'',expires:'',source:'',pick:'',last:'',packCost:'',version:'Original',terms:''}}
function freightLeft(){return box(H('Shipment')+grid(T('origin','From')+T('cargo','Cargo & restrictions')+I('ready','Ready date','date')+I('allocation','Allocate by',['Volume','Weight','Value','Custom %']))+list('packs',(p,b,i)=>['Value','Custom %'].includes(X().allocation)?I(p+(X().allocation==='Value'?'worth':'share'),(b.sku||'Group '+(i+1))+' · '+X().allocation):'')+actions(next(5),next(6)))+list('routes',(p,b,i)=>box(H('Freight option '+(i+1))+grid(I(p+'mode','Charge basis',['Flat','Air / courier','LCL','FCL'])+I(p+'cur','Currency',currency)+I(p+'rate',({Flat:'Whole shipment','Air / courier':'Rate per billed kg',LCL:'Rate per m³ or tonne',FCL:'Rate per container'})[b.mode])+(b.mode==='FCL'?I(p+'containers','Verified containers','int'):'')+I(p+'floor','Minimum freight')+I(p+'fixed','Other surcharges')+I(p+'pick','Pickup')+I(p+'last','Final delivery')+I(p+'packCost','Repacking')+I(p+'scope','Cost scope',['Delivery pending','Complete','Other fees pending'])+I(p+'version','Packaging',['Original','Alternative'])+I(p+'days','Transit days')+I(p+'expires','Valid through','date')+T(p+'terms','Terms & named place')+T(p+'source','Forwarder / source'))+small('Mark complete only after confirming all charges to the same destination. Unused add-ons are excluded.')))+box(H('Consolidate suppliers')+grid(I('split','Separate shipments · '+d.display)+I('storage','Daily storage · '+d.display)+I('wait','Days waiting')+I('limit','Maximum delay · days'))+small('Option 1 is the combined shipment. Storage is added to option 1 only.'))}
function freight(i){
let x=X(),b=x.routes[i],c=billed(b.version==='Alternative'),mult=({Flat:1,'Air / courier':c.bill,LCL:c.volume&&c.kg?Math.max(c.volume,c.kg/1000):null,FCL:+b.containers||null})[b.mode],v=mult&&b.rate!==''?Math.max(+b.floor,mult*b.rate)+ +b.fixed+ +b.pick+ +b.last+ +b.packCost:null,pre=fx(v,b.cur),storage=i?0:x.wait*x.storage,total=pre==null?null:pre+storage
let why=[b.version==='Alternative'&&x.packs.some(b=>+b.alt&&+b.alt!==+b.height)&&b.packCost===''?'Enter the repacking charge, even if zero':'',!d.dest.trim()||!x.origin.trim()?'Enter both endpoints':'',b.scope!=='Complete'?b.scope:'',b.expires&&b.expires<today()?'Expired':'',!mult?'Missing package data or billing rules':'',!i&&+x.wait>0&&!x.storage?'Enter storage rate':'',!i&&x.limit!==''&&+x.wait>+x.limit?'Delay exceeds limit':'',v!=null&&pre==null?'Missing FX rate':'',b.rate===''?'Missing rate':''].filter(Boolean)
return {total,pre,why,ok:!why.length&&total!=null}}
function allocate(total){let x=X(),c=cargo(),vals=x.packs.map((b,i)=>({Volume:c.rows[i].vol*b.boxes,Weight:b.weight*b.boxes,Value:+b.worth,'Custom %':+b.share})[x.allocation]),den=sum(vals)
if(!den||vals.some(v=>!v)||x.allocation==='Custom %'&&Math.abs(den-100)>.00001)return small('Enter all allocation inputs. Custom shares must total 100%.')
let cents=Math.round(total*100),used=0
return vals.map((v,i)=>{let z=i===vals.length-1?cents-used:Math.round(cents*sum(vals.slice(0,i+1))/den)-used;used+=z;return row(E(x.packs[i].sku||'Group '+(i+1)),money2(z/100,d.display))}).join('')}
function freightRequest(){let x=X(),c=cargo();return 'Please quote delivery from '+(x.origin||'[origin]')+' to '+(d.dest||'[destination]')+' for '+(x.cargo||d.item||'[goods]')+'. Ready '+(x.ready||'[date]')+'. '+num(c.count)+' packages, '+unitText(c.volume,'m³')+', '+unitText(c.kg,'kg')+'. Please itemize pickup, export, line haul, destination charges and final delivery. Confirm billing rules, exclusions, transit time and validity.'}
function duplicateExtras(i){
let b=X().routes[i]
return [[3,b.pick],[10,b.last],[4,b.packCost]].filter(([j,v])=>+v&&['Extra','Estimate'].includes(Q().c[j].s)&&+Q().c[j].v).map(([j])=>costs[j])}
function sendFreight(i){if(Q().c[0].s==='Included')return alert('Freight is included. Update the goods price and mark freight separately before applying.');let a=freight(i),b=X().routes[i],duplicates=[[3,b.pick],[10,b.last],[4,b.packCost]].filter(([j,v])=>+v&&['Extra','Estimate'].includes(Q().c[j].s)&&+Q().c[j].v)
if(duplicates.length)return alert('Remove duplicated charges from one worksheet first: '+duplicates.map(([j])=>costs[j]).join(', '))
if(a.ok)transfer(0,a.total,d.display,0,X().routes[i].source||'Freight option '+(i+1))}
function freightCombined(v,i){
if(!v.ok)return ''
let r=calc(Q(),k),charge=Q().c[0],old=['Extra','Estimate'].includes(charge.s)?r.cv(+charge.v):0
if(duplicateExtras(i).length)return note('Already listed separately in Landed cost · '+duplicateExtras(i).join(', ')+'. Remove duplicate amounts before transferring.')
if(r.cash==null)return small('Enter a goods price to see the warehouse subtotal.')
if(['Included'].includes(charge.s))return note('Freight is already included in the selected quote. Verify the price excluding freight first.')
let remaining=r.missing.filter(j=>j!==0)
return row('Known warehouse subtotal',money(r.cash-old+v.total))+small('Replaces previous freight. Excludes assumed savings.'+(remaining.length?' Pending · '+remaining.map(j=>costs[j]).join(', '):''))}
function freightRight(){let a=freight(0),b=freight(1),x=X(),s=x.split&&a.pre!=null?x.split-a.pre:null
return hero('Warehouse delivery · '+d.display,a.ok&&b.ok?(a.total===b.total?'Same delivery cost':'Option '+(a.total<b.total?1:2)+' saves '+money(Math.abs(a.total-b.total))):'Check delivery scope',unitText(cargo().volume,'m³')+' · '+unitText(cargo().kg,'kg')+' · '+(d.dest||'Set warehouse'))+box(H('Transfer to landed cost')+choose()+[a,b].map((v,i)=>'<div>'+row('Option '+(i+1)+' · '+(x.routes[i].days||'—')+' days',money(v.total))+(i===0&&v.pre!=null&&+x.wait?small('Before storage '+money(v.pre)+' · Storage '+money(x.wait*x.storage)):'')+note(v.why.join(' · '))+freightCombined(v,i)+(v.ok?details('Allocation by package',allocate(v.total)+small('Rounding reconciles on the final line.'))+btn('Apply option '+(i+1),'sendFreight('+i+')','primary'):'')+'</div>').join('')+small('Replaces freight only. Check separate pickup and delivery rows to avoid duplicates.'))+box(H('Combined vs. separate')+row('Before storage',money(s))+row('Break-even wait',s!=null&&s>=0&&+x.storage?unitText(s/x.storage,'days'):'—')+row('Maximum economical wait',s!=null&&s>=0&&+x.storage?unitText(Math.min(Math.floor(s/x.storage),x.limit===''?Infinity:+x.limit),'days'):'—')+row('Net saving',money(s!=null&&a.ok?x.split-a.total:null)))+box(H('Ask your forwarder')+'<div class="quote">'+E(freightRequest())+'</div>'+btn('Copy request','copyText(freightRequest())'))}
function taxRow(){return {taxName:'',basis:'',percent:'',amount:'',rule:'Percentage',credit:'',evidence:'',asof:'',sku:''}}
function dutyLeft(){return box(choose()+grid(T('made','Origin')+T('hs','Commodity code')+I('taxCur','Tax currency',currency))+small('Destination follows the shared warehouse. Record the source for each rate. No rates are supplied.'))+list('taxes',(p,b,i)=>box(flex(H('Charge '+(i+1)),removeBtn('taxes',i))+grid(T(p+'taxName','Tax or duty')+T(p+'sku','SKU / goods')+I(p+'rule','Calculation',['Percentage','Confirmed amount'])+(b.rule==='Percentage'?I(p+'basis','Taxable value')+I(p+'percent','Rate %'):I(p+'amount','Amount'))+I(p+'credit','Confirmed recoverable')+T(p+'evidence','Source')+I(p+'asof','Effective date','date'))))+addBtn('taxes','Tax line','taxRow()')}
function taxes(){let x=X(),vals=x.taxes.map(b=>b.rule==='Percentage'?b.percent!==''&&b.basis!==''?b.percent*b.basis/100:null:n(b.amount)),total=sum(vals,v=>v??0),credit=sum(x.taxes,b=>+b.credit),bad=vals.some((v,i)=>v==null||+x.taxes[i].credit>v)
return {vals,total,credit,bad}}
function sendTax(){if(Q().c[1].s==='Included')return alert('Import taxes are included in the quote. Verify the breakdown before applying.');let a=taxes();if(!a.bad)transfer(1,a.total,X().taxCur,a.credit,X().hs+' · '+X().taxes.map(t=>t.evidence).join(', '))}
function dutyRight(){let a=taxes(),x=X(),m=v=>money(v,x.taxCur)
return hero(a.bad?'Known subtotal':'Estimated cash due',m(a.total),a.bad?'Enter all charges and check each credit. Unknown amounts are excluded.':'Net after confirmed recovery · '+m(a.total-a.credit))+box(H('Tax breakdown')+list('taxes',(p,b,i)=>row(E(b.taxName||'Charge '+(i+1)),m(a.vals[i])))+row('Recoverable',m(a.credit))+note(!x.made||!x.hs||!d.dest||x.taxes.some(b=>!b.asof||!b.evidence)?'Verify origin, destination, classification, sources and dates before relying on these figures.':'')+(a.bad?'':btn('Apply to supplier '+letters[k],'sendTax()','primary'))+next(1))}


const isDoc=()=>page>=10&&page<=13,docKeys=['po','pi','pl','ci'],docNames=['Purchase order','Proforma invoice','Packing list','Commercial invoice']
let batchIndex=0,logo=''
function lineData(){return {sku:'',desc:'',units:'',each:'',code:'',origin:''}}
function cartonData(){return {first:'',last:'',contents:[{sku:'',per:''}],net:'',gross:'',cmL:'',cmW:'',cmH:'',marks:''}}
function paper(){return {number:'',issued:'',cur:'USD',until:'',terms:'',payment:'',deposit:'',balance:'',freight:'',insurance:'',other:'',discount:'',reason:'',notes:'',sampleId:'',approved:'Draft',lines:[lineData()],cartonRows:[cartonData()]}}
function shipment(){return {batch:'',pl:paper(),ci:paper()}}
function docData(demo){
let a={buyer:'',seller:'',recipient:'',po:paper(),pi:paper(),batches:[shipment()],format:'A4',versions:['']}
if(demo){
Object.assign(a,{buyer:'Example Imports · CA, USA',seller:'Example Factory · Ningbo, China',recipient:'Example Warehouse · Ontario, CA',format:'A4'})
let b=a.batches[0];b.batch='Shipment 1'
for(let [i,u] of [a.po,a.pi,b.pl,b.ci].entries()){Object.assign(u,{number:docKeys[i].toUpperCase()+'-001',issued:'2026-12-17',terms:'EXW Ningbo',payment:'30% deposit, balance before shipment',lines:[{...lineData(),sku:'TB-04',desc:'Canvas tote bag',units:i===3?'980':'1000',each:'3.50',origin:'China'}]})}
Object.assign(a.pi,{deposit:'30',balance:'70',freight:'100'})
b.pl.cartonRows=[0,1].map(i=>({...cartonData(),first:i?'20':'1',last:i?'20':'19',contents:[{sku:'TB-04',per:i?'30':'50'}],net:i?'8':'14',gross:i?'9':'15',cmL:'60',cmW:'40',cmH:'40'}))}
return a}
const D=()=>X().docs,B=()=>D().batches[batchIndex=Math.min(batchIndex,D().batches.length-1)],docIdx=()=>page-10,doc=()=>page<12?D()[docKeys[docIdx()]]:B()[docKeys[docIdx()]],docPath=()=>{B();return 'docs.'+(page<12?'':'batches.'+batchIndex+'.')+docKeys[docIdx()]+'.'}
function reviewMap(){
let a=D(),m=new Map,shared=[a.buyer,a.seller,a.recipient,d.ver]
m.set(a.po,JSON.stringify([shared,a.po,d.qty,d.accept,d.pack,d.deadline]))
m.set(a.pi,JSON.stringify([shared,a.pi,a.po.number,a.po.lines,a.po.cur,a.po.payment]))
a.batches.forEach(b=>{let vars=[shared,b.batch,a.po.number,a.po.lines,a.pi.number,d.qty]
m.set(b.pl,JSON.stringify([vars,b.pl]));m.set(b.ci,JSON.stringify([vars,b.ci,b.pl.number,b.pl.cartonRows]))})
return m}
function compareDocs(prev){for(let [u,t] of reviewMap())if(prev.has(u)&&t!==prev.get(u))u.approved='Draft'}
function touchDoc(path){
if(path.endsWith('.approved'))return
let a=D(),reset=u=>u.approved='Draft',common=['ver','docs.buyer','docs.seller','docs.recipient'].includes(path)
if(common||['qty','accept','pack','deadline','item','dest'].includes(path)||path.startsWith('docs.po.'))reset(a.po)
if(common||path.startsWith('docs.pi.')||/^docs[.]po[.](lines|payment|cur|number)/.test(path))reset(a.pi)
a.batches.forEach((b,i)=>{let key='docs.batches.'+i+'.',both=common||path==='qty'||path===key+'batch'||/^docs[.](pi[.]number|po[.](lines|number))/.test(path)
if(both||path.startsWith(key+'pl.'))reset(b.pl)
if(both||path.startsWith(key+'ci.')||path.startsWith(key+'pl.cartonRows')||path===key+'pl.number')reset(b.ci)})
if(isDoc()){let el=document.querySelector('[data-p="x.'+docPath()+'approved"]');if(el)el.value=doc().approved}}
function docChange(fn){change(fn)}
function batchSwitch(el){batchIndex=+el.value;draw()}
function addShipment(){docChange(()=>{let b=shipment();b.batch='Shipment '+(D().batches.length+1);D().batches.push(b);batchIndex=D().batches.length-1})}
function docLeft(){
let u=doc(),p=docPath(),pl=page===12,pi=page===11,ci=page===13
return (page>=12?box(flex('<label>Dispatch<select onchange="batchSwitch(this)">'+D().batches.map((b,i)=>'<option value="'+i+'" '+(i===batchIndex?'selected':'')+'>'+E(b.batch||'Batch '+(i+1))+'</option>').join('')+'</select></label>',btn('+ New shipment','addShipment()'))+T('docs.batches.'+batchIndex+'.batch','Batch reference')):'')+
box(H('Document details')+grid(T(p+'number','Document no.')+I(p+'issued','Issue date','date')+T('docs.buyer','Buyer & address')+T('docs.seller','Seller & address')+T('docs.recipient','Consignee & address')+T(p+'terms','Delivery terms & place')+(!pl?I(p+'cur','Currency',currency)+T(p+'payment','Payment terms'):'')+(pi?I(p+'until','Valid until','date'):'')+(page===10?T(p+'sampleId','Approved sample ID')+input('accept','Acceptance criteria')+input('pack','Packing requirements')+input('deadline','Delivery date','date'):'')+I('docs.format','Paper',['A4','Letter']))+actions(btn('Add logo','pickLogo()'),logo?btn('Remove logo',"logo='';draw()"):'',small('Logo stays in this session only.')))+
(pl?box(H('Carton ranges')+btn('Import measured package rows','fromPacks()')+small('Check all counts and weights. For mixed cartons add a SKU inside the same range.'))+list(p+'cartonRows',(path,b,i)=>box(flex(H('Range '+(i+1)),removeBtn(p+'cartonRows',i))+grid(I(path+'first','First carton','int')+I(path+'last','Last carton','int')+I(path+'net','Net kg each','pos')+I(path+'gross','Gross kg each','pos')+I(path+'cmL','Length cm','pos')+I(path+'cmW','Width cm','pos')+I(path+'cmH','Height cm','pos')+T(path+'marks','Shipping marks'))+list(path+'contents',(l,v,j)=>grid(T(l+'sku','SKU')+I(l+'per','Units per carton','int')+removeBtn(path+'contents',j)))+addBtn(path+'contents','SKU in range',"{sku:'',per:''}")))+addBtn(p+'cartonRows','Carton range','cartonData()'):
box(H('Line items')+(pi?btn('Copy PO lines & currency','copyPO()'):ci?btn('Use this packing list','fromPL()','primary'):choose()+btn('Use selected quote','fromQuote()'))+list(p+'lines',(l,b,i)=>'<div class="line">'+flex('<b>Line '+(i+1)+'</b>',removeBtn(p+'lines',i))+grid(T(l+'sku','SKU')+T(l+'desc','Description')+I(l+'units','Units','int')+I(l+'each','Unit price')+(ci?T(l+'origin','Country of origin')+T(l+'code','Commodity code') :''))+'</div>')+addBtn(p+'lines','Line item','lineData()'))+
(!pl&&page!==10?box(H('Adjustments')+grid(I(p+'discount','Discount amount')+I(p+'freight','Freight')+I(p+'insurance','Insurance')+I(p+'other','Other charges')+(pi?I(p+'deposit','Deposit %')+I(p+'balance','Balance %') :''))):''))+
box(H('Review & revision')+grid(T(p+'notes','Notes for recipient')+T(p+'reason','Internal reason for changes')+I(p+'approved','Issuer review',['Draft','Confirmed']))+small('Confirm only after the responsible issuer has checked these details. A blocked document exports as a draft. No signature is added.')+btn('Save version','saveVersion()')+btn('View saved versions','versions()'))}
function fromQuote(){let r=calc(Q(),k);if(!r.g||!r.qty)return alert('Add a price and quantity first.');if(confirm('Replace PO lines with the selected quote?'))docChange(()=>Object.assign(D().po,{cur:Q().cur,terms:Q().term,payment:Q().paid,lines:[{...lineData(),sku:d.ver,desc:d.item,units:String(r.qty),each:String(r.g/r.qty)}]}))}
function copyPO(){if(confirm('Replace proforma lines and currency with the PO?'))docChange(()=>{D().pi.lines=clone(D().po.lines);D().pi.cur=D().po.cur})}
function fromPacks(){
if(!confirm('Replace the current packing ranges with the shared package rows? Verify these are actual measurements.'))return
let first=1;docChange(()=>B().pl.cartonRows=X().packs.map(b=>{let [l,w,h]=dims(b).map(v=>v?String(+(100*v).toFixed(5)):''),start=first;first+=+b.boxes;return {...cartonData(),first:String(start),last:b.boxes?String(first-1):'',net:b.netKg,gross:b.weight,cmL:l,cmW:w,cmH:h,contents:[{sku:b.sku,per:b.pieces}]}}))}
function totalsBySku(lines){let m=new Map;for(let v of lines)if(v.sku.trim())m.set(v.sku.trim(),(m.get(v.sku.trim())||0)+ +v.units);return m}
function packed(pl){
let ranges=[],errors=[],lines=[],count=0,net=0,gross=0,volume=0
for(let b of pl.cartonRows){
let a=+b.first,z=+b.last,n=z-a+1
if(!a||z<a){errors.push('Enter a valid carton range.');continue}
if(ranges.some(([l,r])=>l<=z&&r>=a))errors.push('Duplicate carton numbers.')
ranges.push([a,z])
if(+b.net>+b.gross)errors.push('Net weight exceeds gross weight.')
if(![b.net,b.gross,b.cmL,b.cmW,b.cmH].every(v=>+v))errors.push('Complete the carton measurements.')
for(let c of b.contents){if(!c.sku.trim()||!c.per)errors.push('Enter SKU and units per carton.');lines.push({sku:c.sku,units:n*c.per})}
count+=n;net+=n*b.net;gross+=n*b.gross;volume+=n*b.cmL*b.cmW*b.cmH/1e6}
return {errors,lines,count,net,gross,volume,map:totalsBySku(lines),qty:sum(lines,l=>+l.units)}}
function fromPL(){let p=packed(B().pl);if([...p.map.keys()].some(sku=>new Set(D().po.lines.filter(l=>l.sku.trim()===sku).map(l=>+l.each)).size>1))return alert('Multiple PO prices for the same SKU. Enter the actual invoice lines manually.');if(p.errors.length)return alert(p.errors[0]);if(!confirm('Replace invoice lines from this batch? Verify all transaction values.'))return
docChange(()=>{B().ci.cur=D().po.cur;B().ci.lines=Array.from(p.map,([sku,n])=>{let line=D().po.lines.find(v=>v.sku===sku);return {...lineData(),...line,sku,units:String(n),code:X().hs,origin:X().made}})})}
function lineTotal(v){return Math.round((v.units*v.each+Number.EPSILON)*100)/100}
function docResult(){
let u=doc(),a=D(),b=B(),pl=page===12,ci=page===13,pi=page===11,errs=[],warnings=[],rows=[],m=v=>money2(v,u.cur),total=sum(u.lines,lineTotal)+ +u.freight+ +u.insurance+ +u.other-u.discount,credit=Math.round(total*u.deposit)/100,pk=packed(b.pl)
if(!u.number.trim()||!u.issued||!a.buyer||!a.seller)errs.push('Complete the document number, date and parties.')
if(page===10&&(!d.ver||!u.terms||!u.payment||!d.accept))errs.push('Complete the revision, terms, payment and acceptance criteria.')
if(pi&&(!u.until||!u.payment||!u.terms))errs.push('Complete validity, delivery and payment terms.')
if(page>=12&&(!b.batch.trim()||a.batches.some(other=>other!==b&&other.batch.trim()===b.batch.trim())))errs.push('Use a unique batch reference.')
if(page>=12&&!a.recipient)errs.push('Add a consignee.')
if(page>=12&&a.batches.some(v=>v!==b&&v[docKeys[docIdx()]].number===u.number&&u.number))errs.push('Document number already used for another shipment.')
if(pl)errs.push(...pk.errors)
else if(u.lines.some(v=>!v.sku.trim()||!v.units||v.each===''||!v.desc.trim()))errs.push('Complete SKU, description, units and price.')
if(total<0)errs.push('Discount exceeds the amount due.')
if(pi){
if(+u.deposit+ +u.balance>100)errs.push('Payment percentages exceed 100%.')
else if((u.deposit||u.balance)&&+u.deposit+ +u.balance!==100)errs.push('Payment percentages must total 100%.')
if(u.until&&u.until<u.issued)errs.push('Validity ends before issue date.')}
let ordered=totalsBySku(a.po.lines),current=pl?pk.map:totalsBySku(u.lines)
if((page===10||pi)&&u.lines.some((v,i)=>v.sku.trim()&&u.lines.slice(0,i).some(l=>l.sku.trim()===v.sku.trim()&&+l.each!==+v.each)))warnings.push('One SKU has multiple prices. Use distinct SKU codes for variants.')
if(page===10&&d.qty&&sum(u.lines,v=>+v.units)!==+d.qty)warnings.push('PO quantity differs from demand.')
if(pi&&ordered.size){
if(a.po.cur!==u.cur)warnings.push('Currency differs from PO.')
if(a.po.payment!==u.payment)warnings.push('Payment terms differ from PO.')
for(let sku of new Set([...ordered.keys(),...current.keys()])){
if(current.get(sku)!==ordered.get(sku))warnings.push(sku+' quantity differs from PO.')
if(Number(u.lines.find(v=>v.sku.trim()===sku)?.each)!==Number(a.po.lines.find(v=>v.sku.trim()===sku)?.each))warnings.push(sku+' price differs from PO.')}}
if(ci){
if(pk.errors.length)errs.push('Verify packing list first. '+pk.errors[0])
if(u.lines.some(v=>!v.origin||!v.code))errs.push('Add origin and commodity code.')
for(let sku of new Set([...current.keys(),...pk.map.keys()])){
let delta=(current.get(sku)||0)-(pk.map.get(sku)||0);if(delta)errs.push(sku+' differs from packing list by '+num(Math.abs(delta))+' units.')}
if(ordered.size&&a.po.cur!==u.cur)warnings.push('Currency differs from PO.')
for(let v of u.lines){let old=a.po.lines.find(l=>l.sku===v.sku);if(old&&+old.each!==+v.each)warnings.push(v.sku+' price differs from PO.')}}
if(page>=12){
let used=totalsBySku(a.batches.flatMap(v=>pl?packed(v.pl).lines:v.ci.lines))
for(let sku of new Set([...ordered.keys(),...used.keys()])){
if(ordered.size&&!ordered.has(sku))errs.push('SKU absent from PO: '+sku)
if(ordered.has(sku)){let rest=ordered.get(sku)-(used.get(sku)||0);if(rest<0)errs.push(sku+' exceeds the PO by '+num(-rest)+' units.');rows.push([sku+' remaining across batches',num(rest)])}}
if(!ordered.size&&d.qty){let rest=d.qty-sum([...used.values()]);rows.push(['Remaining vs. demand',num(rest)]);if(rest<0)errs.push('Combined quantity exceeds demand.')}}
if(warnings.length&&!u.reason)errs.push('Explain differences in the revision reason.')
let confirmed=!errs.length&&u.approved==='Confirmed',title=(confirmed?'':'DRAFT · ')+docNames[docIdx()]+(d.demo?' · EXAMPLE':'')
let meta=[['Number',u.number],['Issued',u.issued],['Buyer',a.buyer],['Seller',a.seller],['Consignee',a.recipient],['Delivery terms',u.terms],['Revision',d.ver],...(page>10?[['PO',a.po.number]]:[]),...(page>=12?[['Batch',b.batch],['Proforma',a.pi.number]]:[]),...(ci?[['Packing list',b.pl.number]]:[]),...(pi?[['Valid through',u.until]]:[]),...(!pl?[['Payment',u.payment],['Currency',u.cur]]:[]),...(page===10?[['Acceptance',d.accept],['Packaging',d.pack],['Sample',u.sampleId],['Due',d.deadline]]:[])].filter(v=>v[1])
let columns=pl?['Cartons','Marks','SKU × units each','cm each','Net kg each','Gross kg each']:['SKU','Description',...(ci?['Origin','HS code']:[]),'Units','Unit price','Amount']
let data=pl?u.cartonRows.map(v=>[v.first+'–'+v.last,v.marks,v.contents.map(c=>c.sku+' × '+c.per).join(', '),[v.cmL,v.cmW,v.cmH].join(' × '),+v.net,+v.gross]):u.lines.map(v=>[v.sku,v.desc,...(ci?[v.origin,v.code]:[]),+v.units,+v.each,lineTotal(v)])
let totals=pl?[['Packages',pk.count],['Units',pk.qty],...[...pk.map].map(([s,n])=>['Units · '+s,n]),['Net kg',pk.net],['Gross kg',pk.gross],['Volume m³',pk.volume]]:[['Goods',sum(u.lines,lineTotal)],...['discount','freight','insurance','other'].filter(key=>u[key]).map(key=>[key[0].toUpperCase()+key.slice(1),+u[key]]),['Total '+u.cur,+total.toFixed(2)],...(pi?[['Deposit '+(u.deposit||0)+'%',credit],['Balance',+(total-credit).toFixed(2)]]:[])]
return {title,meta,columns,data,totals,notes:u.notes,errs:[...new Set(errs)],warnings,rows,headline:pl?num(pk.qty)+' units':m(total),confirmed,format:a.format}}
function ledger(){
if(page<12)return ''
return box(H('Shipment register')+D().batches.map((b,i)=>{let p=packed(b.pl),qty=sum(b.ci.lines,v=>+v.units)
return '<div>'+flex('<b>'+E(b.batch||'Batch '+(i+1))+'</b>',i===batchIndex?small('Current'):btn('Open','batchIndex='+i+';draw()','plain'))+row('Packed / invoiced',num(p.qty)+' / '+num(qty))+'</div>'}).join('')+small('Totals include drafts. A shipment has one packing list and one invoice.'))}
function docRight(){let v=docResult()
return hero(E(v.title),v.headline,v.confirmed?'Reviewed by issuer in this worksheet.':'Review and confirm before issuing.')+box(H('Document checks')+note(v.errs.concat(v.warnings).join(' '))+v.rows.map(([a,b])=>row(E(a),E(b))).join('')+v.totals.map(([a,b])=>row(E(a),num(b))).join('')+docButtons()+small('PDF uses your browser’s print dialog. Internal checks and change reasons are excluded from both exports.'))+ledger()+box(H('Next document')+actions(next(page===13?12:page+1),btn('Saved versions','versions()')))}
function archiveExport(v){
let t=D().versions
if(t.length>=100||t.some(s=>s&&JSON.stringify(JSON.parse(s).v)===JSON.stringify(v)))return
if(!t[0])t.shift();t.push(JSON.stringify({v,date:new Date().toLocaleString(),reason:doc().reason}));dirty=true}
let printingCurrent=false
function docButtons(){return actions(btn('Preview / PDF','previewDoc()','primary'),btn('Excel ↓','excelDoc()'),btn('Save version','saveVersion()'))}
function saveVersion(){let v=docResult(),t=D().versions;if(t.length>=100)return alert('Export the project before starting a new one. Version limit reached.')
change(()=>{if(!t[0])t.shift();t.push(JSON.stringify({v,date:new Date().toLocaleString(),reason:doc().reason}))})}
function versions(){pop('Document history',D().versions[0]?D().versions.map((s,i)=>{let a=JSON.parse(s);return '<div>'+E((i+1)+' · '+a.v.title+' · '+a.date+' · '+a.reason)+actions(btn('Preview','previewDoc('+i+')'),btn('Excel ↓','excelDoc('+i+')'))+'</div>'}).reverse().join(''):small('Save a version to preserve a read-only snapshot. Export your order file to keep it after closing this tab.'))}
function getVersion(i){return i==null?docResult():JSON.parse(D().versions[i]).v}
function pickLogo(){let f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg';f.onchange=()=>{let v=f.files[0];if(!v||!['image/png','image/jpeg'].includes(v.type)||v.size>1000000)return alert('Choose a PNG or JPEG up to 1 MB.');let r=new FileReader;r.onload=()=>{logo=r.result;draw()};r.readAsDataURL(v)};f.click()}

function documentHTML(v,mark){
let cells=(data,tag)=>data.map(t=>'<'+tag+'>'+E(typeof t==='number'?num(t):t)+'</'+tag+'>').join('')
return '<article class="paper">'+(mark?'<img src="'+logo+'" alt="Issuer logo">':'')+'<h2>'+E(v.title)+'</h2><div class="metadata">'+v.meta.map(([k,t])=>'<div><b>'+E(k)+'</b> '+E(t)+'</div>').join('')+'</div><table><thead><tr>'+cells(v.columns,'th')+'</tr></thead><tbody>'+v.data.map(a=>'<tr>'+cells(a,'td')+'</tr>').join('')+'</tbody></table><div class="sums">'+v.totals.map(([a,b])=>row(E(a),num(b))).join('')+'</div><p>'+E(v.notes)+'</p></article>'}
function previewDoc(i){printingCurrent=i==null;let v=getVersion(i),html=documentHTML(v,i==null&&logo)
if($('modal').open)$('modal').close()
pop(v.format+' preview',actions(btn('Print / Save PDF','paperPrint()','primary'),small('Disable browser headers and footers for a clean PDF.'))+'<div id="proof" class="'+(v.format==='Letter'?'letterPaper':'a4Paper')+'">'+html+'</div>')
$('modal').classList.add('proof');$('modal').onclose=()=>{$('modal').classList.remove('proof');$('modal').onclose=null}}
function paperPrint(){if(printingCurrent)archiveExport(docResult());document.getElementById('pageRule')?.remove();
$('print').innerHTML=$('proof').innerHTML;let rule=document.createElement('style')
rule.textContent='@page {size:'+($('proof').classList.contains('letterPaper')?'Letter':'A4')+'; margin:15mm; @bottom-right { content: counter(page) " / " counter(pages); font: 9pt Arial; }}'
rule.id='pageRule';document.head.append(rule);$('modal').close();window.print()}
async function excelDoc(i){
try{
let v=getVersion(i),book=new ExcelJS.Workbook(),sheet=book.addWorksheet('Document',{pageSetup:{paperSize:v.format==='Letter'?1:9,fitToPage:true,fitToWidth:1,fitToHeight:0}}),len=v.columns.length
sheet.headerFooter.oddFooter='&R&P / &N'
function style(r,color){r.height=25;r.eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:color}}})}
function span(label,value){let r=sheet.addRow([label,value]);sheet.mergeCells(r.number,2,r.number,len);r.getCell(1).font={bold:true};r.height=18*Math.max(1,Math.ceil(String(value).length/48),Math.ceil(String(label).length/16));return r}
if(i==null&&logo){let id=book.addImage({base64:logo,extension:logo.includes('png')?'png':'jpeg'});sheet.addImage(id,{tl:{col:0,row:0},ext:{width:110,height:44}});sheet.addRow([]).height=40}
let r=sheet.addRow([v.title]);sheet.mergeCells(r.number,1,r.number,len);style(r,'FF123E35')
v.meta.forEach(a=>span(...a));let hdr=sheet.addRow(v.columns);style(hdr,'FF176757');sheet.pageSetup.printTitlesRow=hdr.number+':'+hdr.number
v.data.forEach(a=>{let r=sheet.addRow(a);if(v.columns.at(-1)==='Amount'){let rowNo=r.number;r.getCell(len).value={formula:'ROUND('+String.fromCharCode(64+len-2)+rowNo+'*'+String.fromCharCode(64+len-1)+rowNo+',2)',result:a[len-1]};r.getCell(len).numFmt='#,##0.00'}r.height=Math.max(24,...a.map((t,i)=>16*Math.ceil(String(t).length/(i===1?24:12))))})
let references={},first=hdr.number+1,last=hdr.number+v.data.length,col=String.fromCharCode(64+len)
v.totals.forEach(a=>{let r=span(...a),key=a[0],formula=''
if(key==='Goods')formula='SUM('+col+first+':'+col+last+')'
if(key.startsWith('Total '))formula='ROUND('+references.Goods+['Discount','Freight','Insurance','Other'].filter(s=>references[s]).map(s=>(s==='Discount'?'-':'+')+references[s]).join('')+',2)'
if(key.startsWith('Deposit '))formula='ROUND('+references.Total+'*'+parseFloat(key.slice(8))+'/100,2)'
if(key==='Balance')formula=references.Total+'-'+references.Deposit
if(formula){r.getCell(2).value={formula,result:a[1]};r.getCell(2).numFmt='#,##0.00'}references[key.split(' ')[0]]='B'+r.number});if(v.notes)span('Notes',v.notes)
sheet.columns.forEach((c,j)=>{c.width=j===1?32:j===0?22:17;c.alignment={wrapText:true,vertical:'middle'}})
sheet.views=[{state:'frozen',ySplit:hdr.number}]
let bytes=await book.xlsx.writeBuffer();download(v.title.replace(/[^a-zA-Z0-9]+/g,'-')+'.xlsx',bytes);if(i==null)archiveExport(v)
}catch(err){alert('Could not create workbook. Check the document inputs. '+err.message)}}


const stages=['Sampling','Approval','Materials','Production','Inspection','Recheck','Booking','Transport','Clearance','Buffer']
function timeData(demo){return {direction:'Backward',date:demo?'2027-07-31':'',rounds:'1',closed:'',readyDates:'',steps:stages.map((t,i)=>({days:demo?String([5,0,0,15,0,0,0,10,0,0][i]):'',owner:'',parallel:'After previous'}))}}
function timeLeft(){return box(H('Schedule')+grid(I('time.direction','Plan',['Backward','Forward'])+I('time.date',X().time.direction==='Backward'?'Warehouse deadline':'Start date','date')+I('time.rounds','Sample rounds','int')+T('time.closed','Excluded dates','YYYY-MM-DD, …')+T('time.readyDates','Factory ready dates','YYYY-MM-DD, …'))+small('Separate dates with commas. Readiness is checked before transport. Blank durations count as zero.'))+box(H('Milestones')+list('time.steps',(p,b,i)=>'<div class="milestone"><b>'+stages[i]+'</b>'+I(p+'days','Days')+T(p+'owner','Owner')+(i&&i!==7?I(p+'parallel','Dependency',['After previous','Parallel']):'<small>Sequential</small>')+'</div>')+btn('Use RFQ delivery date',"if(d.deadline)change(()=>X().time.date=d.deadline);else alert('Set a delivery date in Request quotes first.')"))}
const iso=t=>new Date(t*86400000).toISOString().slice(0,10),dayNo=t=>Date.parse(t+'T00:00:00Z')/86400000
function timing(){
let t=X().time,back=t.direction==='Backward',split=s=>s.split(/[,，\s]+/).filter(Boolean),off=new Set(split(t.closed)),ready=split(t.readyDates)
if(!t.date||[t.date,...off,...ready].some(v=>!Number.isFinite(dayNo(v))||iso(dayNo(v))!==v))return {error:'Enter a valid anchor date and use YYYY-MM-DD for exclusions and factory dates.'}
let groups=[],latest=Math.max(...ready.map(dayNo)),a=dayNo(t.date),late=false
for(let [i,s] of t.steps.entries()){let days=+s.days*(i?1:+t.rounds)
if(!Number.isInteger(days)||days>3650||days<0||!t.rounds)return {error:'Use whole days up to 3,650 per stage and enter sample rounds.'}
if(!i||i===7||s.parallel!=='Parallel')groups.push([])
groups.at(-1).push({i,days})}
function shift(start,n){let v=start;for(let h=0;h<Math.abs(n);){v+=Math.sign(n);if(!off.has(iso(n<0?v:v-1)))h++}return v}
let out=[]
for(let g of (back?[...groups].reverse():groups)){
let span=Math.max(...g.map(s=>s.days))
if(!back&&g[0].i===7)a=Math.max(a,latest)
let start=back?shift(a,-span):a
if(back&&g[0].i===7&&latest>start)late=true
for(let s of g)out[s.i]={from:iso(start),to:iso(shift(start,s.days))}
a=back?start:shift(a,span)}
return {out,date:iso(a),late}}
function timeRight(){let v=timing(),t=X().time
if(v.error)return hero('Production timeline','Check the schedule',v.error)
return hero(v.late?'Schedule conflict':t.direction==='Backward'?'Latest start':'Warehouse arrival',v.late?'Cargo will miss departure.':v.date,'Approval by '+v.out[1].to+' · Transport starts '+v.out[7].from)+box(H('Milestone dates')+note(v.late?'A factory will be ready too late for the scheduled departure.':'')+v.out.map((s,i)=>row(stages[i]+'<br><small>'+E(t.steps[i].owner||'Unassigned')+'</small>',s.from+' → '+s.to)).join('')+(v.late?btn('Review freight alternatives','go(7)'):btn('Use transport start for freight',"change(()=>X().ready=timing().out[7].from);go(7)",'primary')))}
function annualRow(){return {orders:'',value:'',plan:'Full sourcing'}}
function officeData(demo){return {annual:[demo?{orders:'12',value:'1000',plan:'Full sourcing'}:annualRow()],teams:[0,1,2].map(i=>({staff:demo?['2400','900','0'][i]:'',rent:demo&&!i?'600':'',trips:'',hours:'',hourly:'',setup:demo&&!i?'6000':'',tasks:'',people:''}))}}
const teamNames=['China office','Remote team','Per-order service']
function officeLeft(){return box(H('Annual order mix · USD')+list('office.annual',(p,b,i)=>grid(I(p+'orders','Orders','int')+I(p+'value','Value per order','pos')+I(p+'plan','Service',plans.slice(1))+removeBtn('office.annual',i)))+addBtn('office.annual','Order group','annualRow()')+choose()+btn('Use selected order value',"if(calc(Q(),k).b)change(()=>X().office.annual[0].value=String(calc(Q(),k).b));else alert('Enter an order value first.')"))+list('office.teams',(p,b,i)=>box(H(teamNames[i])+grid(T(p+'people','Staffing')+I(p+'staff','Monthly employer cost')+I(p+'rent','Monthly space & overhead')+I(p+'trips','Annual travel & extras')+I(p+'hours','Annual management hours')+I(p+'hourly','Management USD/hour')+I(p+'setup','One-time setup')+T(p+'tasks','Coverage / gaps'))+small('Unused expense fields count as zero. Enter 0 for monthly employer cost if no staff are needed.')))}
function officeRight(){let a=X().office,validMix=a.annual.every(v=>+v.value&&+v.orders),fees=validMix?sum(a.annual,v=>+v.orders*fee(+v.value,plans.indexOf(v.plan))):null
return hero('Annual service fees',M(fees),validMix?num(sum(a.annual,v=>+v.orders))+' orders · '+M(sum(a.annual,v=>v.orders*v.value))+' in purchases':'Enter order count and value for every group.')+box(H('Annual cost comparison')+list('office.teams',(p,b,i)=>{let v=b.staff===''||(+b.hours&&!b.hourly)||i===2&&!validMix?null:12*(+b.staff+ +b.rent)+ +b.trips+b.hours*b.hourly+(i===2?fees:0)
return '<div><h3>'+teamNames[i]+'</h3>'+row('Year one',M(v==null?null:v+ +b.setup))+row('Recurring year',M(v))+small(b.tasks||'Scope not specified')+'</div>'})+small('Compare supplier search, site visits, samples, rework and shipment follow-up on equal terms.'))}
function loadData(demo){return {insideL:demo?'5898':'',insideW:demo?'2352':'',insideH:demo?'2393':'',doorW:demo?'2340':'',doorH:demo?'2292':'',payload:demo?'28000':'',gap:'',sort:'Row order'}}
function loadLeft(){return box(H('Equipment limits · mm')+grid(['insideL','insideW','insideH','doorW','doorH','payload','gap'].map((key,i)=>I('load.'+key,['Inside length','Inside width','Inside height','Door width','Door height','Payload · kg','Gap between units · mm'][i],i===6?'number':'pos')).join('')+I('load.sort','Loading priority',['Row order','Largest first']))+small('Use measured equipment limits. Dimensions are illustrative in the example.'))+list('packs',(p,b,i)=>box(H('Handling unit '+(i+1))+grid(T(p+'sku','SKU')+I(p+'kind','Type',['Carton','Loaded pallet'])+I(p+'measure','Unit',Object.keys(scales))+I(p+'length','Length','pos')+I(p+'width','Width','pos')+I(p+'height','Height','pos')+I(p+'boxes','Count','int')+I(p+'weight','Gross kg','pos')+I(p+'turn','Orientation',['Upright','Fixed','Any'])+I(p+'layers','Max layers','int','1 = unstackable'))))+addBtn('packs','Handling unit','pack()')}
const hues=['#39a688','#628ad0','#e8a54b','#995bb4','#bf7372']
function packing(){
let u=X().load,L=+u.insideL,W=+u.insideW,H=+u.insideH,g=+u.gap,remaining=+u.payload,items=[],report=[],free=[[0,0,L,W]],order=X().packs.map((b,i)=>({b,i,dims:dims(b).map(a=>Math.round(a*1e6)/1000)}))
if(![L,W,H,+u.doorH,+u.doorW,remaining].every(a=>a>0)||order.some(o=>!o.dims.every(a=>a>0)||!+o.b.boxes||!+o.b.weight))return null
if(u.sort==='Largest first')order.sort((a,b)=>b.dims.reduce((x,y)=>x*y)-a.dims.reduce((x,y)=>x*y))
for(let {b,i,dims:[a,c,h]} of order){
let orientations=[[a,c,h],[c,a,h],[a,h,c],[h,a,c],[c,h,a],[h,c,a]].slice(0,b.turn==='Fixed'?1:b.turn==='Upright'?2:6).filter(([l,w,z])=>w<=u.doorW&&z<=u.doorH),left=+b.boxes
while(left&&items.length<2500&&remaining>=+b.weight){
let best=null
for(let j=0;j<free.length;j++){
let [x,y,A,B]=free[j]
for(let [l,w,z] of orientations){
let layers=Math.min(+b.layers||Infinity,Math.floor((H+g)/(z+g))),score=Math.floor((A+g)/(l+g))*Math.floor((B+g)/(w+g))*layers
if(score>0&&(!best||best.score<score))best={j,l,w,z,layers,score}}
if(best)break}
if(!best)break
let {j,l,w,z,layers}=best,[x,y,A,B]=free.splice(j,1)[0]
for(let m=0;m<layers&&left&&remaining>=+b.weight&&items.length<2500;m++){items.push({x,y,z:m*(z+g),l,w,h:z,i,m});left--;remaining-=+b.weight}
if(A>l+g)free.push([x+l+g,y,A-l-g,B])
if(B>w+g)free.push([x,y+w+g,l,B-w-g])
free.sort((a,b)=>a[0]-b[0]||a[1]-b[1])}
let reason=!orientations.length?'Door clearance':remaining<+b.weight?'Payload limit':items.length>=2500?'Preview limit':'Space or layer limit'
report.push({i,left,reason,loaded:b.boxes-left})}
return {items,report,L,W,H,kg:u.payload-remaining,fill:100*sum(items,b=>b.l*b.w*b.h)/(L*W*H)}}
let layout3=null,angle=.68,level=-1
function loadRight(){let r=layout3=packing();if(!r)return hero('Container estimate','Enter all limits','Add handling dimensions, count, gross weight, door dimensions and payload.')
level=-1
return hero('Proposed layout',num(r.items.length)+' of '+num(cargo().count)+' loaded',num(r.kg)+' kg · '+num(r.fill)+'% of internal volume')+box(H('Load preview')+'<canvas id="scene" width="840" height="560" aria-label="Rotatable container view"></canvas><label>Rotate view<input type="range" min="0" max="360" value="'+Math.round(angle*180/Math.PI)+'" oninput="angle=this.value*Math.PI/180;paint()"></label><label>View<select onchange="level=+this.value;paint()"><option value="-1">3D overview</option>'+Array.from({length:Math.max(-1,...r.items.map(x=>x.m))+1},(_,i)=>'<option value="'+i+'">Layer '+(i+1)+' · top view</option>').join('')+'</select></label>'+r.report.map(a=>row('<span style="color:'+hues[a.i%5]+'">●</span> '+E(X().packs[a.i].sku||'Type '+(a.i+1)),a.loaded+' loaded · '+a.left+' left'+(a.left?' · '+a.reason:''))).join('')+btn('Loading sequence ↓','loadCsv()')+small('Heuristic only. Loads from closed end to doors, bottom up. Each column uses one footprint. Limit 2,500 units. Verify door approach, support, axle loads and securing on site.'))}
function loadCsv(){download('Load-order.csv','Step,Type row,X mm,Y mm,Z mm,L mm,W mm,H mm\r\n'+layout3.items.map((u,i)=>[i+1,u.i+1,u.x,u.y,u.z,u.l,u.w,u.h].join(',')).join('\r\n'))}
function paint(){
let el=$('scene'),r=layout3;if(!el||!r)return
let c=el.getContext('2d'),{L,W,H}=r,top=level>=0,C=top?1:Math.cos(angle),S=top?0:Math.sin(angle),scale=Math.min(765/(Math.abs(C)*L+Math.abs(S)*W),480/(top?W:(Math.abs(S)*L+Math.abs(C)*W)*.48+H*.88))
function point(x,y,z){x-=L/2;y-=W/2;return [420+(C*x-S*y)*scale,280+scale*(top?y:(x*S+y*C)*.48-(z-H/2)*.88)]}
function face(arr,color,line='#ffffff'){c.beginPath();arr.forEach(p=>c.lineTo(...p));c.closePath();if(color){c.fillStyle=color;c.fill()}c.strokeStyle=line;c.stroke()}
function cube(x,y,z,l,w,h){return [[0,0],[l,0],[l,w],[0,w]].flatMap(([a,b])=>[point(x+a,y+b,z),point(x+a,y+b,z+h)])}
c.clearRect(0,0,840,560);let outer=cube(0,0,0,L,W,H)
face([0,2,4,6].map(j=>outer[j]),'#e0ebe6','#518977')
let depth=b=>(b.x+b.l/2)*S+(b.y+b.w/2)*C+b.z*.55
for(let b of r.items.filter(v=>!top||v.m===level).sort((a,b)=>depth(a)-depth(b))){
let a=cube(b.x,b.y,b.z,b.l,b.w,b.h),color=hues[b.i%5]
if(!top)for(let edge of [C>=0?[4,6,7,5]:[0,2,3,1],S>=0?[2,4,5,3]:[6,0,1,7]]){face(edge.map(i=>a[i]),color);face(edge.map(i=>a[i]),'#10342e42')}
face([1,3,5,7].map(i=>a[i]),color)}
if(!top){face([1,3,5,7].map(i=>outer[i]),null,'#376659');for(let j of [0,2,4,6])face([outer[j],outer[j+1]],null,'#376659')}
c.fillStyle='#183e34';c.font='bold 21px Segoe UI';c.fillText('DOORS',...point(L,W/2,0))}


function roundCash(v){return Math.round((v+Number.EPSILON)*100)/100};const journeys=[
['Check written quotes','Ask each factory to confirm outstanding charges and the named handover point before paying a deposit.','A side-by-side scope check, written supplier replies and a list of unresolved terms.','Please confirm quote scope with the factories and identify charges that could change the choice.',1,'Review landed cost','quote supplier price comparison'],
['Verify delivery costs','Confirm who pays each leg of the shipment. Add recoverable taxes only with supporting evidence.','An itemized cost sheet showing the payer, source and unconfirmed items.','Please reconcile the factory and forwarder quotes up to my warehouse.',7,'Check freight options','landed duty warehouse import'],
['Source to one specification','Ask for a price at your target quantity and the surcharge for a short run.','A supplier shortlist and written offers against the same numbered requirements.','Please identify suppliers and obtain comparable offers for this specification.',0,'Enter supplier replies','request quotes rfq sourcing bilingual chinese moq'],
['Define the service scope','Keep your supplier if you only need production support. Compare the fee against work your team would take on.','A proposed task list, agreed fee base and separate third-party expenses.','Please quote the work required and separate the service fee from third-party costs.',4,'Compare with self-management','fees commission agent'],
['Decide who manages production','Compare cash, team hours and the risks your staff can handle directly.','A responsibility list for samples, production checks, corrective work and dispatch.','Please identify which production tasks your team could handle and price them separately.',3,'Review fee assumptions','direct agent management outsourcing'],
['Verify carton measurements','Ask for a photograph showing the closed carton against a tape measure and scale.','A carton-by-carton measurement record with photos and a discrepancy list.','Please verify packed dimensions, carton count and gross weight before booking.',6,'Check chargeable weight','carton volume cbm cubic meter pallet'],
['Review a packing change','Confirm the carrier divisor and rounding rules in writing before changing the carton.','A comparison of the two pack sizes, protection requirements and the repacking charge.','Please check whether the smaller pack preserves protection and lowers the chargeable weight.',7,'Compare shipping costs','dimensional volumetric billable weight'],
['Coordinate freight quotes','Send the same route, cargo details and delivery scope to each forwarder.','Comparable written offers with pickup, consolidation, delivery and exclusions identified.','Please obtain comparable forwarder quotes to the same delivery point.',1,'Review landed charges','shipping forwarder logistics freight consolidation'],
['Collect import documents','Confirm classification and tax treatment with your customs broker before relying on the total.','Supplier descriptions, material specifications and origin records for your broker to review.','Please collect product and origin documentation from the supplier for my broker.',1,'Review tax and cash outlay','vat tariffs tax customs import duty hs code'],
['Check the production schedule','Get written capacity and ready dates from each factory before fixing the departure.','A milestone log with factory confirmations, owners and escalation dates.','Please verify production slots and identify which milestones put delivery at risk.',10,'Prepare a purchase order','timeline schedule lead time production'],
['Confirm the factory commitment','Resolve changes in writing and attach the approved sample or revision reference.','A supplier acknowledgment and an exception list for specifications, price and delivery.','Please check that the factory can meet the purchase order and record any exceptions.',11,'Review the proforma','purchase order po buyer'],
['Reconcile the seller’s offer','Check that price, quantity and payment terms match the agreed order before paying.','An itemized PO-to-proforma variance list and requests for written corrections.','Please reconcile the seller’s proforma with the agreed order before payment.',10,'Check the PO','proforma invoice pi deposit'],
['Verify the packed shipment','Check actual counts, carton marks and the final partial box before dispatch.','A count sheet by SKU and carton range, with photographs of marks and discrepancies.','Please verify packed quantities and carton markings against the order.',13,'Check the shipment invoice','packing list carton shipment pl'],
['Reconcile shipping documents','Compare billed quantities against this batch and have the seller verify the final document.','A cross-check of packing quantities, invoice lines and outstanding order balances.','Please reconcile the invoice with this shipment and request corrections from the seller.',12,'Review the packing list','commercial invoice ci export'],
['Assess local coverage','List tasks that require someone on site and compare year-one costs with recurring costs.','A proposed division of responsibilities and an order-by-order service estimate.','Please propose local coverage for my annual buying plan and identify work that stays with my team.',4,'Check a single order','china office staffing annual team'],
['Check loading feasibility','Verify door clearance, stacking strength and loading access with the warehouse before booking.','A warehouse check of door clearance, handling restrictions and loading sequence.','Please check the proposed loading sequence and handling constraints with the warehouse.',5,'Verify package sizes','container 3d loading stacking pallet']
]
function nextAdvice(){
let j=journeys[page],r=calc(Q(),k),x=X(),a=all()
if(page===0){
 if(a.some(u=>u.g==null))return 'Have a product but no prices yet? Use the RFQ to request offers against one specification.'
 if(a.some(u=>u.issues.length))return 'Resolve the order checks before ranking suppliers. Confirm the exact revision and delivery date in writing.'
 let u=a.find(v=>v.missing.length===1)
 if(u)return 'Ask supplier '+aName(u)+' for '+costs[u.missing[0]].toLowerCase()+' in writing first. The supplier message leaves out your budget and competing quotes.'
 if(!a.some(u=>u.missing.length)&&a.every(u=>u.total!=null)){let delta=Math.max(...a.map(t=>t.total))-Math.min(...a.map(t=>t.total))
 if(d.display==='USD'&&delta<100)return 'The cash spread is below the $100 service minimum. Resolve price questions directly first. Consider local support only if execution risks justify it.'}
}
if(page===1&&r.missing.length)return 'Still missing '+r.missing.length+' cost '+(r.missing.length===1?'item':'items')+'. Confirm the payer for each one before using the unit cost as a budget.'
if(page===2&&variantGap(Q()))return 'Ask for the small-run surcharge before ordering '+num(variantGap(Q()))+' extra units to meet the color minimums.'
if(page===4&&models().every(m=>m.cash!=null)&&models().slice(1).every(m=>m.cash>models()[0].cash))return 'Direct purchase uses less cash. Review the time and follow-up work you would keep before adding a service.'
if(page===6){let b=billed(),c=billed(true);if(b.bill&&b.bill===c.bill)return 'Both packages have the same billable weight. Repacking alone does not reduce the weight charge.'}
if(page===7&&+x.wait>+x.limit&&x.limit!=='')return 'The consolidation wait exceeds your delivery limit. Ask for an earlier pickup or split shipment.'
if(page===8&&taxes().bad)return 'Keep this as a subtotal. Request the missing tax bases and confirmed credits from your broker.'
if(page===9&&timing().late)return 'At least one supplier will miss the planned departure. Request an earlier ready date or check a split shipment.'
if(isDoc()&&docResult().errs.length)return 'Keep this as a draft. Resolve the document checks before asking the issuer to confirm.'
if(page===15&&!layout3)return 'Enter the actual inside dimensions, door opening, payload and packed unit details. Ask the warehouse for missing measurements.'
if(page===15&&layout3?.report.some(a=>a.left))return 'Some units remain outside the plan. Check the constraints listed above with the warehouse before booking.'
return j[1]}
function coach(){
let j=journeys[page],idx=page===0&&all().some(u=>u.g==null)?2:j[4],cta=idx===2?'Create an RFQ':j[5]
return '<section class="coach"><div class="cap">Next step</div><div class="advice">'+E(nextAdvice())+'</div>'+actions(btn(cta+' →','go('+idx+')','primary'))+'<div class="assist"><b>'+j[0]+' with CPH</b><p>'+j[2]+'</p>'+btn('Prepare a private brief →','brief()','plain')+'</div></section>'}
function findMissing(){let u=all().find(r=>r.missing.length===1);if(!u)return
let el=document.querySelector('[data-p="q.'+u.i+'.c.'+u.missing[0]+'.s"]')
if(el){let a=el.closest('details');if(a)a.open=true;el.focus({preventScroll:true});el.scrollIntoView({block:'center'})}}
function shareOptions(){
let x=X(),r=calc(Q(),k),c=cargo(),b=billed(),t=timing(),a=all(),q=Q(),opts=[['Product',d.item],['Order quantity',d.qty],['Destination',d.dest],['Revision',d.ver]]
let put=(key,value)=>{if(value!==''&&value!=null&&value!=='—')opts.push([key,value])}
if(page===0||page===1){for(let u of page===0?a:[r]){put('Supplier '+aName(u)+' · open items',pend(u));put('Supplier '+aName(u)+' · terms',u.q.term)}}
if(page===2){put('Materials',d.material);put('Target delivery',d.deadline);put('Color breakdown',d.colors.filter(v=>v.qty).map(v=>(v.name||'Color')+' × '+v.qty).join(', '));put('Sample requirements',d.sample)}
if(page===3||page===4){put('Proposed approach',q.service);put('Scope to discuss','Samples, production milestones and readiness for shipment')}
if([5,6,7,15].includes(page)){
 put('Package count',c.count||'');put('Volume',unitText(c.volume,'m³'));put('Gross weight',unitText(c.kg,'kg'))
 put('Handling units',x.packs.filter(v=>+v.boxes&&+v.length&&+v.width&&+v.height).map(v=>v.boxes+' × '+[v.length,v.width,v.height].join(' × ')+' '+v.measure+' ('+v.kind+')').join('; '))
 if(page===6){put('Billing level',x.bill.basis);put('Divisor',x.bill.divisor);put('Billable weight',unitText(b.bill,'kg'))}
 if(page===7){put('From',x.origin);put('Ready date',x.ready);put('Cargo description',x.cargo)}
 if(page===15){let u=x.load;if(u.doorW&&u.doorH)put('Door width × height',u.doorW+' × '+u.doorH+' mm');if(u.payload)put('Payload',u.payload+' kg');if(layout3)put('Unplaced units',sum(layout3.report,v=>v.left))}}
if(page===8){put('Origin',x.made);put('Proposed product code',x.hs);put('Material',d.material)}
if(page===9&&!t.error){put('Start',t.out[0].from);put('Transport starts',t.out[7].from);put('Arrival',t.out.at(-1).to);put('Factory dates',x.time.readyDates)}
if(isDoc()){put('Document type',docNames[docIdx()]);put('Shipping terms',doc().terms);if(page>=12){put('Batch reference',B().batch);put('Packed units',packed(B().pl).qty||'');put('Invoiced units',sum(B().ci.lines,l=>+l.units)||'')}}
if(page===14){opts=opts.filter(([t])=>!['Revision','Order quantity'].includes(t));put('Annual orders',sum(x.office.annual,v=>+v.orders)||'');put('Local staffing plan',x.office.teams[0].people);put('Coverage gaps',x.office.teams[0].tasks)}
return opts.filter(([key,v])=>v!==''&&v!=null)}
function buyerBrief(){
let j=journeys[page],opts=shareOptions()
pop('Prepare a CPH brief','<div class="cap">'+j[0]+'</div>'+small('Proposed work · '+j[2]+' Scope and any fee require separate agreement.')+(d.demo?note('Example only. Start fresh before preparing a real request.'):'')+([0,1,2,3,4,9,10,11,12,13].includes(page)?small('For ongoing support, production management is 5% or full sourcing is 8% of the agreed order value, with a $100 minimum per order. Separate checks and expenses need a quote.'):'')+'<label>Your request<textarea id="ask" rows="3" maxlength="1500" oninput="previewBrief()">'+E(j[3])+'</textarea></label><details open><summary>Choose what to include · nothing selected</summary><div class="picklist">'+(opts.length?opts.map(([t,v])=>'<label><input type="checkbox" class="share" value="'+E(t+' — '+v)+'" onchange="previewBrief()"><span><b>'+E(t)+'</b> '+E(v)+'</span></label>').join(''):small('Add order details in the tool, or describe the situation above.'))+'</div></details><label>Decision deadline or other context (optional)<textarea id="context" rows="2" maxlength="1000" oninput="previewBrief()" placeholder="e.g. We need to approve the sample this Friday."></textarea></label><div class="cap">Exact text to copy or save</div><pre class="tint" id="preview"></pre><small>Prices and private notes are excluded by default. Copy this text into your message to China Partner Hub. Open the <a href="/start-project.html" target="_blank" rel="noopener noreferrer">project form ↗</a> in another tab and paste your brief. No details are sent automatically.</small>'+actions(btn('Copy brief','copyText($(\'preview\').textContent)','primary'),btn('Download TXT','download(\'Brief.txt\',$(\'preview\').textContent)')))
previewBrief()}
function previewBrief(){
let chosen=[...document.querySelectorAll('#modal .share:checked')],question=$('ask').value.trim()
document.querySelector('#modal summary').textContent='Choose what to include · '+chosen.length+' selected'
$('preview').textContent=[d.demo?'FICTIONAL EXAMPLE · NOT A LIVE REQUEST':'','Hello China Partner Hub,',question,...chosen.map(v=>v.value),$('context').value.trim(),'Please confirm what you can verify, the timing and the fee before starting.'].filter(Boolean).join('\n')
document.querySelectorAll('#modal .row button').forEach(v=>v.disabled=!question)}


function refineView(){
let rightCol=$('right'),main=rightCol.firstElementChild
if(!main)return
let qPanel=$('orderStatus')
if(!qPanel){qPanel=document.createElement('div');qPanel.id='orderStatus';main.insertAdjacentElement('afterend',qPanel)}
if(qPanel){
let action=page===0&&all().some(u=>u.missing.length===1&&u.g!=null)?btn('Find missing charge','findMissing()','plain'):btn('See next step',"jumpTo('guide')",'plain')
qPanel.innerHTML=action+btn('Review with CPH','brief()','plain')
}
let card=rightCol.querySelector('.coach')
if(card)card.remove()
let anchor=page===2?qPanel:rightCol.children[2]||qPanel
;(anchor||main).insertAdjacentHTML('afterend',coach())
if(page===2){
let conflict=colorTotal()>0&&+d.qty!==colorTotal()
if(conflict){
main.querySelectorAll('button').forEach(b=>{if(['Copy draft','Bilingual TXT','Reply sheet ↓'].includes(b.textContent.trim()))b.disabled=true})
main.querySelector('.notice')?.insertAdjacentHTML('afterend',btn('Update order to '+num(colorTotal())+' units',"change(()=>d.qty=String(colorTotal()))"))}}
let status=$('quickValue')
status.textContent=rightCol.querySelector('.hero h2')?.textContent|| (gapText()?'Review color quantities':'Supplier draft ready')
$('dock').querySelector('.quickTitle').textContent=names[page]+(d.demo?' · Example':'')
showDock()
document.querySelectorAll('#tabs a').forEach(el=>{if(el.classList.contains('on'))el.setAttribute('aria-current','page')})
}
function showDock(){let dock=$('dock');if(!dock)return
dock.hidden=window.scrollY<260||document.body.scrollHeight-innerHeight-window.scrollY<40}
function jumpTo(view){let target=view==='form'?document.querySelector('#left > :first-child'):view==='guide'?document.querySelector('#right .coach'):document.querySelector('#right > :first-child')
target?.scrollIntoView({block:'start'});target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true})}
window.addEventListener('scroll',showDock,{passive:true})
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&$('modal').open)$('modal').close()})
function searchTools(text){
let terms=text.toLowerCase().trim().split(/\s+/)
document.querySelectorAll('.jump').forEach((el,i)=>{
let q=[el.textContent,journeys[i][6],paths[i],little[i],codes[i]].join(' ').toLowerCase()
let exact={po:10,pi:11,pl:12,ci:13,rfq:2,moq:2,cbm:5,vat:8,duty:8,hs:8,'3d':15,lcl:7,fcl:7,exw:0,fob:0,ddp:1,air:7}
el.hidden=terms.some(t=>Object.hasOwn(exact,t)?exact[t]!==i:!q.includes(t))
el.parentElement.parentElement.hidden=![...el.parentElement.children].some(v=>!v.hidden)})
$('noTool').hidden=!!document.querySelector('.jump:not([hidden])')}
function directory(){
pop('All sourcing tools','<input placeholder="Search by task, e.g. CBM, duty, PO…" oninput="searchTools(this.value)" aria-label="Find a tool"><small hidden id="noTool">No matches. Try a shorter search or clear the field.</small>'+sections.map((s,j)=>'<div><div class="cap">'+s+'</div><div class="grid sp">'+names.map((name,i)=>i>=starts[j]&&i<starts[j+1]?btn('<span class="idx">'+codes[i]+'</span><span>'+E(name)+'</span>',"$(\'modal\').close();go("+i+")",'jump'+(i===page?' here':'')):'').join('')+'</div></div>').join(''))
$('modal').querySelector('input').focus()}
function localStatus(){if(!document.querySelector('header small'))return
document.querySelector('header small').textContent=dirty?'Unsaved edits':d.demo?'Example order':'Local only'}
window.addEventListener('beforeunload',event=>{if(dirty&&!d.demo){event.preventDefault();event.returnValue=''}})




d=fresh(true);route()
