// helpers
const $ = (q, ctx=document) => ctx.querySelector(q);
const $$ = (q, ctx=document) => Array.from(ctx.querySelectorAll(q));

/* year */
$("#year").textContent = new Date().getFullYear();

/* dark / light mode */
const modeBtn = $("#modeToggle");
const setMode = (light) => {
  document.body.classList.toggle("light", light);
  modeBtn.textContent = light ? "☀️" : "🌙";
  localStorage.setItem("mode", light ? "light" : "dark");
};
setMode(localStorage.getItem("mode")==="light");
modeBtn.addEventListener("click", () => setMode(!document.body.classList.contains("light")));

/* scroll progress */
const progress = $("#progress");
window.addEventListener("scroll", () => {
  const sc = window.scrollY;
  const h = document.body.scrollHeight - window.innerHeight;
  progress.style.width = `${(sc / h) * 100}%`;
});

/* reveal on intersect */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add("show"); io.unobserve(e.target); }});
},{threshold:0.15});
$$(".reveal").forEach(el => io.observe(el));

/* typing effect */
const typing = $(".typing");
const roles = ["Frontend & Backend", "React · Node · MERN", "Clean UI. Robust Logic."];
let i=0, j=0, del=false;
function typeLoop(){
  const word = roles[i];
  typing.textContent = word.slice(0, j);
  if(!del && j < word.length){ j++; setTimeout(typeLoop, 90); }
  else if(del && j > 0){ j--; setTimeout(typeLoop, 45); }
  else { del = !del; if(!del){ i = (i+1)%roles.length; } setTimeout(typeLoop, 800); }
}
typeLoop();

/* custom cursor */
const cursor = $(".cursor");
const outline = $(".cursor-outline");
let mx=0,my=0, ox=0,oy=0;
window.addEventListener("mousemove",(e)=>{ mx=e.clientX; my=e.clientY; cursor.style.transform=`translate(${mx}px,${my}px)`; });
function render(){
  ox += (mx - ox) * 0.18;
  oy += (my - oy) * 0.18;
  outline.style.transform = `translate(${ox}px,${oy}px)`;
  requestAnimationFrame(render);
}
render();

/* 3D tilt for cards */
$$(".tilt").forEach(card=>{
  let rect;
  const onMove = (e)=>{
    rect = rect || card.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -8; // rotateX
    const ry = ((x / rect.width) - 0.5) *  10; // rotateY
    card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  };
  const reset = ()=>{ card.style.transform = `rotateX(0) rotateY(0)`; rect=null; };
  card.addEventListener("mousemove", onMove);
  card.addEventListener("mouseleave", reset);
});

/* SVG skill rings */
function createRing(el){
  const val = Number(el.dataset.value || 75);
  const label = el.dataset.label || "Skill";
  const size = el.clientWidth || 140;
  const stroke = 12;
  const r = (size/2) - stroke;
  const c = 2 * Math.PI * r;
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
  svg.innerHTML = `
    <circle cx="${size/2}" cy="${size/2}" r="${r}" stroke="rgba(255,255,255,.12)" stroke-width="${stroke}" fill="none"/>
    <circle class="meter" cx="${size/2}" cy="${size/2}" r="${r}"
      stroke="url(#grad)" stroke-width="${stroke}" stroke-linecap="round" fill="none"
      stroke-dasharray="${c}" stroke-dashoffset="${c}"></circle>
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#2ed7ff"/>
        <stop offset="100%" stop-color="#7c5cff"/>
      </linearGradient>
    </defs>
  `;
  el.appendChild(svg);
  const labelWrap = document.createElement("div");
  labelWrap.className = "label";
  labelWrap.innerHTML = `<div class="val">${val}%</div><div class="txt">${label}</div>`;
  el.appendChild(labelWrap);

  // animate when visible
  const meter = svg.querySelector(".meter");
  const obs = new IntersectionObserver((ents)=>{
    ents.forEach(en=>{
      if(en.isIntersecting){
        let p=0;
        const anim = ()=> {
          p += (val - p) * 0.12 + 0.6;
          if(p >= val) p = val;
          meter.style.strokeDashoffset = c * (1 - p/100);
          if(p < val) requestAnimationFrame(anim);
        };
        anim();
        obs.unobserve(el);
      }
    });
  },{threshold:.4});
  obs.observe(el);
}
$$(".ring").forEach(createRing);

/* contact form (client-side validation demo) */
$("#contactForm").addEventListener("submit",(e)=>{
  e.preventDefault();
  const fd = new FormData(e.target);
  const name = fd.get("name")?.trim();
  const email = fd.get("email")?.trim();
  const message = fd.get("message")?.trim();
  if(!name || !email || !message){
    alert("Please fill all fields.");
    return;
  }
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if(!emailOk){ alert("Enter a valid email."); return; }
  alert("Thanks! Your message is ready to be sent. (Demo form)");
  e.target.reset();
});
