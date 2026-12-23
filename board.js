{
const $=(s,r=document)=>r.querySelector(s), F='abcdefgh';
const NAME={k:'արքա',q:'թագուհի',r:'նավակ',b:'փիղ',n:'ձի',p:'զինվոր'};
const pc=c=>{const w=c===c.toUpperCase();return `<svg viewBox="-50 -114 100 118" aria-hidden="true" fill="${w?'#fff':'#2b1236'}" stroke="${w?'#2b1236':'#ffe9de'}" stroke-width="3.500" stroke-linejoin="round"><use href="#p-${c.toLowerCase()}"/></svg>`};
const parse=fen=>{const o={};fen.split(' ')[0].split('/').forEach((row,i)=>{let f=0;for(const c of row)if(+c)f+=+c;else o[F[f++]+(8-i)]=c});return o};
// Draw a clickable board. marks: {square: 'class names'}
function draw(el,pos,marks,click){
  const had=el.contains(document.activeElement)&&document.activeElement.dataset.q;
  el.innerHTML='';
  for(let r=8;r;r--)for(let f=0;f<8;f++){
    const q=F[f]+r,c=pos[q],b=document.createElement('button');
    b.type='button';b.dataset.q=q;b.className=((f+r)%2?'k ':'')+(marks[q]||'');
    b.setAttribute('aria-label',q+(c?', '+(c===c.toUpperCase()?'սպիտակ ':'սև ')+NAME[c.toLowerCase()]:'')+(/\bm\b/.test(marks[q]||'')?', հնարավոր քայլ':''));
    b.innerHTML=(c?pc(c):'')+(r===1?`<i class="f">${F[f]}</i>`:'')+(f===0?`<i class="r">${r}</i>`:'');
    b.onclick=()=>click&&click(q);el.append(b);
  }
  if(had)$(`[data-q=${had}]`,el).focus();
}
// Moves of a lone white piece on an empty board
function moves(t,q){
  const x=F.indexOf(q[0]),y=+q[1],o=[],add=(a,b)=>a>=0&&a<8&&b>0&&b<9&&o.push(F[a]+b);
  const D=[[1,0],[-1,0],[0,1],[0,-1]],G=[[1,1],[1,-1],[-1,1],[-1,-1]];
  if(t==='p'){add(x,y+1);if(y===2)add(x,4)}
  if(t==='n')for(const[a,b]of[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]])add(x+a,y+b);
  if(t==='k')for(const[a,b]of[...D,...G])add(x+a,y+b);
  if('qrb'.includes(t))for(const[a,b]of t==='q'?[...D,...G]:t==='r'?D:G)for(let i=1;i<8;i++)add(x+a*i,y+b*i);
  return o;
}
for(const box of document.querySelectorAll('[data-explore]')){
  const el=$('.play',box),say=$('.say',box),btn=[...box.querySelectorAll('.pick button')];let t='n',q='d4';
  const show=()=>{const ms=moves(t,q);draw(el,{[q]:t.toUpperCase()},Object.fromEntries([[q,'l'],...ms.map(m=>[m,'m'])]),z=>{if(ms.includes(z)){q=z;show()}});
    const b=btn.find(b=>b.dataset.p===t);
    say.innerHTML=`<b>${b.textContent.trim()}</b> ${t==='p'&&q[1]==='8'?'Զինվորը հասավ վերջին հորիզոնականին և փոխակերպվում է թագուհու, նավակի, փղի կամ ձիու։':b.dataset.d}`;
    btn.forEach(x=>x.setAttribute('aria-pressed',x===b))};
  btn.forEach(b=>b.onclick=()=>{t=b.dataset.p;q=t==='p'?'d2':'d4';show()});show();
}
for(const box of document.querySelectorAll('[data-game]')){
  const g=JSON.parse($('script',box).textContent),el=$('.play',box),say=$('.say',box),mv=$('.moves',box),[pr,nx]=box.querySelectorAll('.btn');let i=0;
  g.slice(1).forEach((s,j)=>{const b=document.createElement('button');b.type='button';b.textContent=(j%2?'':j/2+1+'. ')+s.san;b.onclick=()=>{i=j+1;show()};mv.append(b)});
  const show=()=>{const s=g[i];draw(el,parse(s.fen),s.m?{[s.m.slice(0,2)]:'l',[s.m.slice(2,4)]:'l'}:{});say.innerHTML=`<b>${s.san||'Սկզբնական դիրք'}</b> ${s.t}`;
    [...mv.children].forEach((b,j)=>j===i-1?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));pr.disabled=!i;nx.disabled=i===g.length-1};
  pr.onclick=()=>{i--;show()};nx.onclick=()=>{i++;show()};show();
}
for(const box of document.querySelectorAll('[data-puzzle]')){
  const g=JSON.parse($('script',box).textContent),el=$('.play',box),say=$('.say',box),mv=$('.moves',box),[hint,nx]=box.querySelectorAll('.btn');let i=0,sel='',done=new Set;
  g.forEach((_,j)=>{const b=document.createElement('button');b.type='button';b.onclick=()=>{i=j;start()};mv.append(b)});
  const tabs=()=>[...mv.children].forEach((b,j)=>{b.textContent=j+1+(done.has(j)?' ✓':'');b.setAttribute('aria-label',`Խնդիր ${j+1}${done.has(j)?', լուծված է':''}`);j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});
  const tell=(a,b)=>say.innerHTML=`<b>${a}</b> ${b}`;
  const start=()=>{sel='';hint.disabled=false;tabs();render();tell(g[i].name,'Սպիտակների քայլն է։ Ընտրիր խաղաքարը, ապա դաշտը, և մատ արա մեկ քայլով։')};
  const render=()=>{const pos=parse(g[i].fen);draw(el,pos,sel?{[sel]:'s'}:{},q=>{
    if(pos[q]&&pos[q]===pos[q].toUpperCase()){sel=q;render();return}
    if(!sel)return;
    if(sel+q===g[i].m){done.add(i);tabs();draw(el,parse(g[i].end),{[sel]:'l',[q]:'l'});hint.disabled=true;tell('Մատ է։ '+g[i].san,g[i].why)}
    else{sel='';render();tell('Սա մատ չէ','Ստուգիր, թե որ դաշտերով կարող է փախչել սև արքան, և փորձիր կրկին։')}})};
  hint.onclick=()=>{sel=g[i].m.slice(0,2);render();tell('Հուշում',g[i].hint)};
  nx.onclick=()=>{i=(i+1)%g.length;start()};start();
}
}
