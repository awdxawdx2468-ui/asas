/* 1.9.25: تعديل الأصناف (✏) وحذفها (✕) في كل مكان يُختار فيه صنف.
   الحذف إخفاء من قائمة الاختيار فقط: الصرفيات القديمة تبقى بالكشوف باسمها كما سُجّلت.
   تعديل الاسم يسري على الصرفيات الجديدة فقط (القديمة تحتفظ باسمها). التخزين على الجهاز مثل «صنف جديد». */
function catLS(k,d){try{return JSON.parse(localStorage.getItem(k)||d)}catch(e){return JSON.parse(d)}}
function catHide(){return catLS('asas_cats_hide','[]')}
function catRen(){return catLS('asas_cats_ren','{}')}
function catSave(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function catLabel(id){if(id.startsWith('x:'))return id.slice(2);const c=CATS.find(c=>'k:'+c.k===id);return catRen()[id]||(c&&c.n)||''}
let CATEDIT=false;
function cnChips(T){const hide=new Set(catHide()),ren=catRen(),ed=CATEDIT;const on=(k,x)=>x?T.catx===x&&(k==='oth'||T.cat===k):(!T.catx&&T.cat===k);
  const wrap=(id,chip)=>ed?`<div class="cnw ed">${chip}<span class="cnx e" role="button" aria-label="تعديل الصنف" onclick="cnEdit('${id}')">✏</span><span class="cnx d" role="button" aria-label="حذف الصنف" onclick="cnDel('${id}')">✕</span></div>`:chip;
  let h=ed?`<div class="cnbar ed"><button type="button" class="cnadd" onclick="cnAdd()">+ إضافة صنف</button><button type="button" class="cndone" onclick="cnMode(false)">تم</button></div>`
    :`<div class="cnbar"><button type="button" class="cnm" aria-label="تعديل الأصناف" onclick="cnMode(true)">⋮</button></div>`;
  for(const c of CATS){const id='k:'+c.k,x=ren[id]||'';if(hide.has(id)&&(ed||!on(c.k,x)))continue;
    h+=wrap(id,`<button type="button" data-k="${c.k}" ${x?`data-x="${esc(x)}"`:''} class="${on(c.k,x)?'on':''}" onclick="cnSet('${c.k}',${x?'this.dataset.x':"''"})"><i>${CN_IC[c.k]||'🏷️'}</i><b>${esc(x||c.n)}</b></button>`)}
  for(const x of cnCustoms()){const id='x:'+x;if(hide.has(id)&&(ed||!on('oth',x)))continue;
    h+=wrap(id,`<button type="button" data-x="${esc(x)}" class="${on('oth',x)?'on':''}" onclick="cnSet('oth',this.dataset.x)"><i>🏷️</i><b>${esc(x)}</b></button>`)}
  return h+(ed?'':`<button type="button" class="cn-add" onclick="cnAdd()"><i>➕</i><b>صنف جديد</b></button>`)}
function cnMode(on){catKeep();CATEDIT=on;render()}
{const _go=go;go=function(){CATEDIT=false;return _go.apply(this,arguments)};
 for(const n of ['qNext','qBack','qSkip']){const f=window[n];if(typeof f==='function')window[n]=function(){CATEDIT=false;return f.apply(this,arguments)}}}
paintCat=function(){const T=cnT();document.querySelectorAll('#f-cats button').forEach(b=>{if(b.classList.contains('cn-add'))return;
  b.classList.toggle('on',b.dataset.x?(T.catx===b.dataset.x&&(b.dataset.k?T.cat===b.dataset.k:true)):(!T.catx&&b.dataset.k===T.cat))});
  const mr=$('#f-matrow');if(mr)mr.hidden=T.cat!=='mat'};
function catKeep(){if(V.v==='quick'&&Q)qRead();else readF()}
function cnDel(id){catKeep();const n=catLabel(id);
  sheet(`<h3>حذف الصنف؟</h3><p class="note">سيختفي «${esc(n)}» من قائمة الأصناف. الصرفيات القديمة المسجّلة بهذا الصنف تبقى كما هي في الكشوف ولا تتغير.</p>
   <button class="btn del" onclick="cnDelOk('${id}')">حذف الصنف</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function cnDelOk(id){const h=catHide();if(!h.includes(id)){h.push(id);catSave('asas_cats_hide',h)}
  const T=cnT();const x=id.startsWith('x:')?id.slice(2):(catRen()[id]||'');
  if(id.startsWith('x:')?T.catx===x:(T.cat===id.slice(2)&&T.catx===x)){T.cat='oth';T.catx='';T.catSet=true}
  closeSheet();render();toast('تم حذف الصنف ✓')}
function cnEdit(id){catKeep();const n=catLabel(id);
  sheet(`<h3>تعديل الصنف</h3><div class="fld"><div class="bx"><label for="cn-ed">اسم الصنف</label><input id="cn-ed" value="${esc(n)}" autocomplete="off"></div></div>
   <p class="note" style="margin:0">التعديل يسري على الصرفيات الجديدة، والقديمة تبقى باسمها.</p>
   <button class="btn y" onclick="cnEditOk('${id}')">✓ حفظ</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`);setTimeout(()=>{const i=$('#cn-ed');i&&i.focus()},60)}
function cnEditOk(id){const nn=($('#cn-ed').value||'').trim().replace(/\s+/g,' ');if(!nn)return toast('اكتب اسم الصنف');
  const old=catLabel(id);if(nn===old)return closeSheet();
  const hide=catHide(),taken=[...CATS.map(c=>'k:'+c.k),...cnCustoms().map(x=>'x:'+x)].filter(i=>!hide.includes(i)&&i!==id).some(i=>catLabel(i)===nn);
  if(taken)return toast('يوجد صنف بهذا الاسم');
  const T=cnT();
  if(id.startsWith('x:')){let L=catLS('asas_cats','[]');L=L.filter(z=>z!==old);if(!L.includes(nn))L.push(nn);catSave('asas_cats',L);
    if(!hide.includes(id)){hide.push(id)}const j=hide.indexOf('x:'+nn);if(j>=0)hide.splice(j,1);catSave('asas_cats_hide',hide);if(T.catx===old)T.catx=nn}
  else{const k=id.slice(2),c=CATS.find(c=>c.k===k),r=catRen();
    if(nn===c.n)delete r[id];else r[id]=nn;catSave('asas_cats_ren',r);if(T.cat===k&&(T.catx===old||(!T.catx&&old===c.n)))T.catx=nn===c.n?'':nn}
  closeSheet();render();toast('تم تعديل الصنف ✓')}
{const _a=cnAddOk;cnAddOk=function(){const n=($('#cn-new').value||'').trim().replace(/\s+/g,' ');
  if(n){const h=catHide().filter(i=>i!=='x:'+n&&!(i.startsWith('k:')&&catLabel(i)===n));catSave('asas_cats_hide',h)}return _a.apply(this,arguments)}}
