const get = id => document.getElementById(id);
const scenes = [...document.querySelectorAll('.scene')];
let current=0;
function slide(step){
  current=(current+step+scenes.length)%scenes.length;
  scenes.forEach((img,i)=>img.classList.toggle('active',i===current));
  get('count').textContent='0'+(current+1);
  get('progress').style.transform='scaleX('+(current+1)/scenes.length+')';
}
get('prev').onclick=()=>slide(-1);
get('next').onclick=()=>slide(1);
function toggleMenu(open){
  get('links').classList.toggle('open',open);
  get('menu').setAttribute('aria-expanded',open);
  get('menu').textContent=open?'×':'☰';
}
get('menu').onclick=()=>toggleMenu(!get('links').classList.contains('open'));
get('links').onclick=()=>toggleMenu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
[...scenes, ...document.querySelectorAll("#photos img")].forEach(img=>{
  const button=document.createElement('button');
  const photo=img.closest("#photos") ? img : new Image();
  photo.loading="lazy";
  photo.src=img.src;
  photo.alt=img.alt;
  button.append(photo);
  button.onclick=()=>{
    get('viewer').querySelector('img').replaceWith(photo.cloneNode());
    get('viewer').showModal();
  };
  get('photos').append(button);
});
document.querySelectorAll('.close').forEach(button=>button.onclick=()=>button.parentNode.close());
const rooms=[...document.querySelectorAll('#rooms details')];
const roomSelect=get('room');
rooms.forEach(item=>{
  const name=item.querySelector('summary span').textContent;
  roomSelect.add(new Option(name));
});

function updateEstimate(){
  const rate=Number(rooms[roomSelect.selectedIndex-1]?.dataset.rate);
  const nights=(departure.valueAsNumber-arrival.valueAsNumber)/86400000;
  const money=value=>'₦'+value.toLocaleString('en-NG');
  let estimate='Choose a room and dates for a one-room estimate.';
  if(rate){
    estimate=money(rate)+' per night';
    if(nights>0 && arrival.value>=arrival.min){
      estimate='Estimated room total for '+nights+(nights===1?' night':' nights')+' — '+money(rate*nights);
    }
  }
  get('estimate').textContent=estimate;
}
roomSelect.onchange=updateEstimate;
document.querySelectorAll('[data-book]').forEach(button=>button.onclick=()=>{
  toggleMenu(false);
  const choice=button.closest("details") || button.closest("#rooms")?.querySelector("details[open]");
  get("room").value=choice?.querySelector("summary span").textContent || 'Any available room';
  updateEstimate();
  get('booking').showModal();
});
const arrival=get('arrival'),departure=get('departure');
arrival.min=new Date(Date.now()+3600000).toISOString().slice(0,10);
arrival.oninput=()=>{
  departure.min=new Date(Date.parse(arrival.value||arrival.min)+86400000).toISOString().slice(0,10);
  if(departure.value<departure.min) departure.value='';
  updateEstimate();
};
departure.oninput=updateEstimate;
arrival.oninput();
document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const format = value => new Date(value).toLocaleDateString('en-GB', {
    day:'numeric', month:'short', year:'numeric', timeZone:'UTC'
  });
  const notes=get('notes').value.trim();
  const message=[
    "Hello Passion Vibes! I'd like to request a stay.",
    'Name: '+get('guestName').value.trim(),
    'Room: '+get('room').value,
    'Check-in: '+format(arrival.value),
    'Check-out: '+format(departure.value),
    'Nights: '+(departure.valueAsNumber-arrival.valueAsNumber)/86400000,
    'Guests: '+get('guests').value,
    notes && 'Special requests: '+notes,
    'Please confirm availability and the total price. Thank you!'
  ].filter(Boolean).join('\n');
  window.location.assign('https://wa.me/2349168535926?text='+encodeURIComponent(message));
};

rooms.forEach((item,i)=>{
  item.ontoggle=()=>{
    if(!item.open) return;
    rooms.forEach(other=>{if(other!==item) other.open=false});
    const photo=[scenes[1],document.querySelector('#photos img[src$="seating.webp"]'),scenes[2]][i];
    get('roomImage').src=photo.src;
    get('roomImage').alt=photo.alt;
  };
});
