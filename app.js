const $=s=>document.querySelector(s),nav=$('nav'),menu=$('.menu'),calc=$('#calc'),order=$('#order'),viewer=$('#viewer')
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'))
nav.onclick=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}
const rates=[['Укладка плитки',30,'M3 3h15v15H3zM22 3h15v15H22zM3 22h15v15H3zM22 22h15v15H22zM26 32l6-6'],
['Штукатурка',6,'M4 23 25 2l12 12-21 21H4zM10 22l14-14M19 23l10 10M26 30l4-4 8 8-4 4z'],
['Малярные работы',3.5,'M4 5h26v11H4zM30 10h6v10l-18 4v4M15 28h6v10h-6zM9 8v5'],
['Напольные покрытия',10,'M2 14 20 4l18 10-18 10zM2 20l18 10 18-10M2 26l18 10 18-10M8 17l18-10M14 21l18-10'],
['Стяжка пола',18],['Штукатурка по маякам',15],['Работы с гипсокартоном',16],['Покраска стен и потолков',3]]
const fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2})
$('.cards').innerHTML=rates.slice(0,4).map(([name,price,path],i)=>'<button class="card" onclick="calculate('+i+')"><span class="between"><svg viewBox="0 0 40 40"><path d="'+path+'"/></svg><span class="plus">+</span></span><strong>'+name+'</strong><small>от '+fmt(price)+' руб. / м²</small></button>').join('')
const heading=t=>'<div class="between"><h3>'+t+'</h3><button class="close" aria-label="Закрыть" onclick="this.closest(\'dialog\').close()">×</button></div>'
rates[1][0]='Штукатурка без маяков'
calc.innerHTML=heading('Стоимость ремонта')+'<p class="muted">Отметьте работы и укажите площадь каждой поверхности. Цены указаны без материалов.</p>'+rates.map(([n,p],i)=>'<div class="line"><label><input type="checkbox"><span>'+n+'<small>от '+fmt(p)+' руб. / м²</small></span></label><input aria-label="'+n+', площадь" type="number" min="0.01" max="99999" step="0.01" required disabled placeholder="0"> м²</div>').join('')+'<p>Сантехника — от 35 руб. Стоимость уточняется отдельно и в сумму не входит.</p><div class="between total"><strong aria-live="polite"></strong><button class="btn">К заявке</button></div>'
const lines=[...calc.querySelectorAll('.line')]
let estimate=''
function update(){
let total=0,items=[]
lines.forEach((line,i)=>{
const [check,area]=line.querySelectorAll('input')
area.disabled=!check.checked
if(check.checked&&area.validity.valid){
let cost=Math.round(area.value*rates[i][1]*100)/100
total+=cost
items.push(rates[i][0]+' — '+fmt(+area.value)+' м², от '+fmt(cost)+' руб.')
}
})
$('.total strong').textContent='От '+fmt(total)+' руб.'
estimate=items.length?items.join('\n')+'\nИтого от '+fmt(total)+' руб.':''
}
calc.oninput=update
function calculate(i){
if(i!==undefined)lines[i].querySelector('input').checked=true
update();calc.showModal();calc.scrollTop=0
}
$('.total button').onclick=()=>{
for(let a of calc.querySelectorAll('input[type=number]'))if(!a.reportValidity())return
requestForm(estimate)
}
function requestForm(summary=''){
order.innerHTML=heading(summary?'Заявка на ремонт':'Обратный звонок')+'<p class="muted">Тестовая форма. Заявку можно скачать, данные мастеру не отправляются.</p><form><label>Ваше имя<input name="person" maxlength="70" required pattern=".*\\S.*"></label><label>Телефон<input type="tel" name="phone" placeholder="+375" maxlength="24" required></label><label>Какие работы нужны?<textarea name="note" rows="4" maxlength="2000"></textarea></label><button class="btn">Скачать заявку</button></form>'
const f=order.querySelector('form')
f.note.value=summary
f.phone.oninput=()=>f.phone.setCustomValidity('')
f.onsubmit=e=>{
e.preventDefault()
if(!/^\+?[\d ()-]+$/.test(f.phone.value)||!/^\d{7,15}$/.test(f.phone.value.replace(/\D/g,''))){f.phone.setCustomValidity('Проверьте номер телефона');f.phone.reportValidity();return}
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeffЗаявка на ремонт\n',f.person.value,'\n',f.phone.value,'\n',f.note.value],{type:'text/plain;charset=utf-8'}));a.download='Заявка.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
order.showModal()
}
const projects=[['Санузел с душевой','7025e276','06d93fb0','5d4ede35'],['Отделка лоджии','9880a888','f9519569'],['Ванная комната','c83d2e8b','760b2005','b113cba9'],['Плитка под дерево','45034c8c','d447702a']]
$('.gallery').innerHTML=projects.map(([name,...photos],i)=>'<button onclick="showPhoto('+i+')"><img loading="lazy" src="'+photos[0]+'.png" alt="">'+name+'<small>'+photos.length+' фото</small></button>').join('')
let current,pos
function showPhoto(i,j=0){
let [name,...pics]=projects[i];current=i;pos=(j+pics.length)%pics.length
viewer.innerHTML=heading(name)+'<img alt="'+name+'" src="'+pics[pos]+'.png"><div class="between"><button aria-label="Предыдущее фото" onclick="showPhoto(current,pos-1)"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button>'+(pos+1)+' / '+pics.length+'<button aria-label="Следующее фото" onclick="showPhoto(current,pos+1)"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>'
if(!viewer.open)viewer.showModal()
}
viewer.onkeydown=e=>{if(e.key==='ArrowRight')showPhoto(current,pos+1);if(e.key==='ArrowLeft')showPhoto(current,pos-1)}
document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target===d&&!d.matches(':hover'))d.close()})
