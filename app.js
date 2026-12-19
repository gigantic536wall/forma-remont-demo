'use strict';
const $=s=>document.querySelector(s)
const menu=$('#menu'),links=$('#links')
function toggle(on){links.classList.toggle('open',on);menu.setAttribute('aria-expanded',String(on))}
menu.onclick=()=>toggle(!links.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
const projects=[
['Санузел с душевой','7025e276','06d93fb0','5d4ede35'],
['Ванная комната','c83d2e8b','760b2005','b113cba9'],
['Отделка лоджии','9880a888','f9519569'],
['Плитка под дерево','45034c8c','d447702a']]
const imagePath=id=>'img/'+id+'.jpg'
const viewer=$('#viewer'),photo=$('#photo')
let album=0,index=0,startX
function display(i){
 const [title,...ids]=projects[album]
 index=(i+ids.length)%ids.length
 photo.src=imagePath(ids[index])
 photo.alt=title+' — фото '+(index+1)
 $('#caption').textContent=title
 $('#counter').textContent=(index+1)+' / '+ids.length
}
projects.forEach(([title,...ids],i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<img loading="lazy" alt="" src="'+imagePath(ids[0])+'">'+title+'<small>'+ids.length+' фото</small>'
 btn.onclick=()=>{album=i;display(0);viewer.showModal()}
 $('#gallery').append(btn)
})
$('#prev').onclick=()=>display(index-1)
$('#next').onclick=()=>display(index+1)
viewer.onkeydown=e=>{if(e.key==='ArrowRight')display(index+1);if(e.key==='ArrowLeft')display(index-1)}
photo.ontouchstart=e=>startX=e.touches[0].clientX
photo.ontouchend=e=>{const diff=e.changedTouches[0].clientX-startX;if(Math.abs(diff)>60)display(index-Math.sign(diff))}
document.querySelectorAll('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()})
})
const form=$('#request'),fields=form.elements,review=$('#review'),share=$('#share'),msg=$('#message'),statusLine=$('#status'),error=$('#error')
let files=[],data,urls=[]
function draw(){
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
 $('#thumbs').replaceChildren()
 files.forEach((f,i)=>{
 const b=document.createElement('button'),img=new Image(),del=document.createElement('span')
 b.type='button';b.setAttribute('aria-label','Убрать фото '+(i+1))
 img.alt='Фото '+(i+1);img.src=URL.createObjectURL(f);urls.push(img.src)
 del.textContent='×';b.append(img,del)
 b.onclick=()=>{files.splice(i,1);error.textContent='';draw()}
 $('#thumbs').append(b)
 })
 $('#limit').textContent=files.length?'Выбрано '+files.length+' из 5 · '+(files.reduce((s,f)=>s+f.size,0)/1048576).toFixed(1)+' МБ из 20':'До 5 фотографий, всего до 20 МБ'
}
function fileError(list){
 if(list.length>5)return 'Можно прикрепить до 5 фотографий.'
 if(list.some(f=>!/^image\/(jpeg|png|webp|heic|heif)$/i.test(f.type)))return 'Выберите фото в формате JPG, PNG, WebP или HEIC.'
 if(list.reduce((s,f)=>s+f.size,0)>20*1024*1024)return 'Фотографии вместе должны занимать до 20 МБ.'
 return ''
}
fields.pics.onchange=()=>{
 const next=files.concat(Array.from(fields.pics.files))
 fields.pics.value=''
 error.textContent=fileError(next)
 if(!error.textContent){files=next;draw()}
}
const validPhone=s=>/^\+?[\d ().-]+$/.test(s)&&/^\d{7,15}$/.test(s.replace(/\D/g,''))
form.onsubmit=e=>{
 e.preventDefault()
 error.textContent=''
 const task=fields.task.value.trim(),town=fields.town.value.trim(),phone=fields.tel.value.trim()
 if(!task||!town){error.textContent='Опишите работы и укажите населённый пункт.';return}
 if(!validPhone(phone)){error.textContent='Проверьте номер телефона.';fields.tel.focus();return}
 msg.value=['Здравствуйте! Хочу договориться о замере.',task,'Место работ — '+town,'Мой телефон — '+phone].join('\n')
 data={text:msg.value}
 if(files.length)data.files=files.slice()
 let supported=false
 try{supported=!!navigator.share&&(!files.length||!!navigator.canShare?.(data))}catch{}
 share.hidden=!supported
 share.textContent=files.length?'Поделиться заявкой и фото ('+files.length+')':'Поделиться заявкой'
 $('#instructions').textContent=(supported?'Выберите Viber и получателя +375 29 818-86-45. Проверьте вложения и текст перед отправкой. ':'')+'Можно скопировать текст, открыть чат с мастером и вставить сообщение.'+(files.length?' При копировании фото нужно добавить в чате вручную.':'')
 statusLine.textContent=''
 review.showModal()
}
share.onclick=async()=>{
 try{await navigator.share(data)}
 catch(e){if(e.name!=='AbortError')statusLine.textContent='Не удалось открыть меню отправки. Скопируйте текст и добавьте фото в чате Viber.'}
}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(msg.value);statusLine.textContent='Текст скопирован. Вставьте его в чат и отправьте.'}
 catch{msg.focus();msg.select();statusLine.textContent='Текст выделен. Скопируйте его и вставьте в Viber.'}
}
