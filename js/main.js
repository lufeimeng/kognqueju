'use strict';
const $=s=>document.querySelector(s);
const books=[...document.querySelectorAll('.book')];
const db=new Map(books.map(x=>[x.dataset.id,x]));
const modal=$('dialog'), out=$('#output'), filters=$('#filters');
const field=$('input'), category=$('select');
const namespace='bookclub.202612.'+document.body.className;
let saved=new Set(), temporary=false, previous=null;
try {saved=new Set(JSON.parse(localStorage.getItem(namespace)||'[]').filter(k=>db.has(k)));}
catch{temporary=true}
function sync(){
  $('#count').textContent=saved.size;
  for(const [id,node] of db)node.classList.toggle('saved',saved.has(id));
}
function openPanel(title,filter=false){
  $('#caption').textContent=title;
  filters.hidden=!filter;
  out.replaceChildren();
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  (filter?field:$('.close')).focus();
}
function append(tag,text,cls=''){
  const el=document.createElement(tag);
  el.textContent=text;
  el.className=cls;
  out.append(el);
  return el;
}
function lesson(id,back){
  const node=db.get(id);
  openPanel(node.querySelector('strong').textContent);
  const art=node.querySelector('.pic,.mini');
  if(art)out.append(art.cloneNode(true));
  append('p',node.querySelector('.who').textContent,'muted');
  if(node.closest('#new'))append('p',node.querySelector('time').textContent+' · '+node.querySelector('.why').textContent,'muted');
  if(node.closest('#fresh'))append('p','本专题上架于 2026 年 12 月 21 日','muted');
  append('p',node.querySelector('.context').textContent);
  append('p',node.querySelector('.tip').textContent);
  const label=()=>saved.has(id)?'移出书架':'加入书架';
  const toggle=append('button',label(),'cta');
  if(back)append('button',back===shelf?'返回书架':'返回搜索','back').onclick=back;
  const status=append('small','');
  status.setAttribute('role','status');
  toggle.onclick=()=>{
    if(saved.has(id))saved.delete(id);else saved.add(id);
    try{localStorage.setItem(namespace,JSON.stringify([...saved]));temporary=false}catch{temporary=true}
    sync();
    toggle.textContent=label();
    status.textContent=(saved.has(id)?'已加入书架':'已移出书架')+(temporary?'，仅当前页面有效':'');
  };
}
function list(ids,back){
  ids.forEach(id=>{
    const b=db.get(id);
    const btn=append('button',b.querySelector('strong').textContent+' · '+b.querySelector('.who').textContent,'row');
    btn.onclick=()=>lesson(id,back);
  });
}
function shelf(){
  openPanel('我的书架');
  if(!saved.size)append('p','书架暂无收藏。点击上架卡片或书名，在导读中选择“加入书架”。');
  list([...saved],shelf);
  append('small',temporary?'存储受限，收藏仅当前页面有效。':'仅保存在当前浏览器。');
}
function filter(){
  out.replaceChildren();
  const q=field.value.toLowerCase().trim();
  const ids=books.filter(b=>(!category.value||b.dataset.type===category.value)&&[b.querySelector('strong'),b.querySelector('.who')].some(e=>e.textContent.toLowerCase().includes(q))).map(b=>b.dataset.id);
  append('small',ids.length?'找到 '+ids.length+' 本':'没有匹配的小说，请更换关键词。').setAttribute('role','status');
  if(q||category.value)append('button','清除筛选','clear').onclick=()=>{field.value=category.value='';filter();field.focus()};
  list(ids,searchPanel);
}
function searchPanel(){openPanel('搜索与分类',true);filter()}
field.oninput=filter;category.onchange=filter;
$('#shelf').onclick=shelf;$('#lookup').onclick=searchPanel;
document.querySelectorAll('[data-book]').forEach(btn=>btn.onclick=()=>{
  let id=btn.dataset.book;
  if(btn.classList.contains('pick')&&!document.body.classList.contains('gazette')){
    const pool=books.filter(b=>b.dataset.id!==previous);
    id=pool[Math.floor(Math.random()*pool.length)].dataset.id;
    previous=id;
  }
  lesson(id);
});
modal.onclick=e=>{if(e.target===modal)modal.close()};
sync();
document.documentElement.classList.remove('static');
