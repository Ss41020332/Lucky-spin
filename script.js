const intro = document.getElementById("intro");
const app = document.getElementById("app");
const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");
const particlesCanvas = document.getElementById("particles");
const pCtx = particlesCanvas.getContext("2d");

const itemsInput = document.getElementById("itemsInput");
const generateBtn = document.getElementById("generate");
const spinBtn = document.getElementById("spin");
const result = document.getElementById("result");
const winSound = document.getElementById("winSound");

let items = [], angle = 0, spinning = false;

/* ===== 開場動畫 ===== */
setTimeout(() => {
  intro.style.animation = "fadeOut 1s forwards";
  intro.addEventListener("animationend", () => {
    intro.remove();
    app.classList.remove("hidden");
  });
}, 2500);

/* ===== 產生轉盤 ===== */
generateBtn.onclick = () => {
  items = itemsInput.value.split("\n").map(i => i.trim()).filter(Boolean);
  drawWheel();
};

/* ===== 畫轉盤 ===== */
function drawWheel(){
  const r = canvas.width/2;
  const step = 2*Math.PI/items.length;
  ctx.clearRect(0,0,canvas.width,canvas.height);

  items.forEach((item,i)=>{
    ctx.beginPath();
    ctx.moveTo(r,r);
    ctx.fillStyle = `hsl(${i*360/items.length},100%,40%)`;
    ctx.arc(r,r,r,i*step,(i+1)*step);
    ctx.fill();

    ctx.fillStyle="#fff";
    ctx.font="bold 22px sans-serif";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    const theta = i*step + step/2;
    const x = r + Math.cos(theta)*(r*0.65);
    const y = r + Math.sin(theta)*(r*0.65);
    ctx.fillText(item, x, y);
  });
}

/* ===== 抽獎 ===== */
spinBtn.onclick = ()=>{
  if(spinning||items.length===0) return;
  spinning=true;
  const spin = Math.random()*360 + 1440;
  const start = angle, end = angle+spin;
  let startTime;
  function animate(t){
    if(!startTime) startTime=t;
    const p = Math.min((t-startTime)/3000,1);
    angle = start + (end-start)*easeOut(p);
    canvas.style.transform=`rotate(${angle}deg)`;
    if(p<1) requestAnimationFrame(animate);
    else{
      spinning=false;
      const winnerIndex = getWinnerIndex();
      showResult(winnerIndex);
      triggerParticles(winnerIndex);
      winSound.currentTime = 0;
      winSound.play();
    }
  }
  requestAnimationFrame(animate);
};

/* ===== 計算箭頭指向項目（保留上一版本邏輯） ===== */
function getWinnerIndex(){
  const step = 360/items.length;
  // 箭頭在正上方，但用之前版本邏輯加 125° 偏移計算精準
  const pointerAngle = 125;
  const normalized = (angle + pointerAngle) % 360;
  let idx = Math.floor(((360 - normalized + step/2) % 360) / step);
  return idx % items.length;
}

/* ===== 顯示結果文字在按鈕下方 ===== */
function showResult(idx){
  result.textContent = `🎉 ${items[idx]} 🎉`;
  result.classList.remove("hidden");
}

/* ===== 粒子動畫 ===== */
function triggerParticles(idx){
  const particles = [];
  const count = 150;
  const w = particlesCanvas.width = canvas.width;
  const h = particlesCanvas.height = canvas.height;
  const r = w/2;
  const step = 2*Math.PI/items.length;

  // 粒子起點在箭頭正上方
  const pointerAngleRad = 0; // 0度
  const targetX = r + Math.cos(pointerAngleRad)*(r*0.9);
  const targetY = r + Math.sin(pointerAngleRad)*(r*0.9);

  for(let i=0;i<count;i++){
    const angle = Math.random()*2*Math.PI;
    const speed = Math.random()*6 + 2;
    particles.push({
      x: targetX,
      y: targetY,
      vx: Math.cos(angle)*speed,
      vy: Math.sin(angle)*speed,
      alpha:1,
      size: Math.random()*4+2,
      color:`hsl(${Math.random()*360},100%,50%)`
    });
  }

  pCtx.fillStyle = "rgba(255,255,255,0.3)";
  pCtx.beginPath();
  pCtx.arc(targetX,targetY,40,0,2*Math.PI);
  pCtx.fill();

  function render(){
    pCtx.clearRect(0,0,w,h);
    particles.forEach(p=>{
      p.x+=p.vx;
      p.y+=p.vy;
      p.vx*=0.95;
      p.vy*=0.95;
      p.alpha-=0.02;
      if(p.alpha<=0) return;
      pCtx.fillStyle = p.color;
      pCtx.globalAlpha = p.alpha;
      pCtx.beginPath();
      pCtx.arc(p.x,p.y,p.size,0,2*Math.PI);
      pCtx.fill();
    });
    pCtx.globalAlpha=1;
    if(particles.some(p=>p.alpha>0)) requestAnimationFrame(render);
  }
  render();
}

function easeOut(t){ return 1-Math.pow(1-t,3); }
