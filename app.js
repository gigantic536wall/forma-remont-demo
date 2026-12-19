'use strict'
const $=s=>document.querySelector(s)
const projects=[
['Санузел с душевой',1,'Светлая плитка на стенах, душевой поддон с линейным сливом и подвесная сантехника.','7025e276','06d93fb0','5d4ede35'],
['Ванная в песочных тонах',1,'На соседних стенах сочетаются два вида плитки — гладкая под камень и рельефная с тонкими полосами.','c83d2e8b','760b2005','b113cba9'],
['Светлая лоджия',2,'Белая отделка под кирпич, встроенные светильники и геометрический рисунок напольной плитки.','9880a888','f9519569'],
['Пол в прихожей',3,'Укладка плитки с текстурой дерева. На снимке видна подрезка у дверного проёма до отделки стен.','45034c8c'],
['Плитка под дерево',1,'Вертикальная раскладка плитки на коробе в санузле. Рядом — белая рельефная облицовка и полотенцесушитель.','d447702a']]
const imagePath=id=>'img/'+id+'.jpg'
let album=0,index=0,startX,leadIndex=0
const viewer=$('#viewer'),photo=$('#photo')
function display(i){
 const [title,,, ...ids]=projects[album]
 index=(i+ids.length)%ids.length
 photo.src=imagePath(ids[index])
 photo.alt=title+' — фото '+(index+1)
 $('#caption').textContent=title
 $('#counter').textContent=(index+1)+' / '+ids.length
 $('#prev').hidden=$('#next').hidden=ids.length===1
}
function openAlbum(i){album=i;display(0);viewer.showModal()}
function rotate(step){
 leadIndex=(leadIndex+step+projects.length)%projects.length
 const [title,,,id]=projects[leadIndex]
 $('#leadImg').src=imagePath(id)
 $('#leadImg').alt=$('#title').textContent=title
}
$('#back').onclick=()=>rotate(-1)
$('#forward').onclick=()=>rotate(1)
$('#lead').onclick=()=>openAlbum(leadIndex)
const cards=projects.map(([title,category,description,...ids],i)=>{
 const card=document.createElement('article')
 card.innerHTML='<button aria-label="Открыть фотографии — '+title+'"><img loading="lazy" alt="'+title+'" src="'+imagePath(ids[0])+'"><span>'+ids.length+' фото</span></button><h3>'+title+'</h3><p>'+description+'</p>'
 card.querySelector('button').onclick=()=>openAlbum(i)
 $('#gallery').append(card)
 return card
})
const filters=document.querySelectorAll('.filters button')
filters.forEach((f,i)=>f.onclick=()=>{
 filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===f)))
 cards.forEach((c,j)=>c.hidden=i!==0&&projects[j][1]!==i)
})
$('#prev').onclick=()=>display(index-1)
$('#next').onclick=()=>display(index+1)
viewer.onkeydown=e=>{if(e.key==='ArrowRight')display(index+1);if(e.key==='ArrowLeft')display(index-1)}
photo.ontouchstart=e=>startX=e.touches[0].clientX
photo.ontouchend=e=>{const diff=e.changedTouches[0].clientX-startX;if(Math.abs(diff)>60)display(index-Math.sign(diff))}
$('.close').onclick=()=>viewer.close()
viewer.onclick=e=>{if(e.target!==viewer)return;const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}
