const bgMusic = document.getElementById("bgMusic");
const boom = document.getElementById("boom");
const msg = document.getElementById("msg");

let shown = false;
let audioUnlocked = false;
let pressTimer;

function unlockAudio() {
  if (audioUnlocked) return;
  bgMusic.volume = 0.3;
  bgMusic.play().then(() => bgMusic.pause()).catch(()=>{});
  audioUnlocked = true;
}

document.addEventListener("click", unlockAudio, { once: true });
document.addEventListener("touchstart", unlockAudio, { once: true });

for (let i = 0; i < 200; i++) {
  const star = document.createElement("div");
  star.className = "star";
  star.style.left = Math.random() * innerWidth + "px";
  star.style.top = Math.random() * innerHeight + "px";
  star.style.opacity = Math.random();
  document.body.appendChild(star);
}


const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
resize();
window.addEventListener("resize", resize);


class Particle {
  constructor(x, y, velocity, color) {
    this.x = x;
    this.y = y;
    this.velocity = velocity;
    this.color = color;
    this.alpha = 1;
    this.gravity = 0.06;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }

  update() {
    this.velocity.y += this.gravity;
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.alpha -= 0.015;
    this.draw();
  }
}

let particles = [];


function explode(x, y, big = false) {
  if (!shown) {
    msg.style.display = "block";
    bgMusic.play().catch(()=>{});
    shown = true;
  }

  boom.currentTime = 0;
  boom.play().catch(()=>{});
  navigator.vibrate?.(big ? 150 : 80);

  const count = big ? 140 : 80;
  const power = big ? 9 : 6;

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * power;

    particles.push(
      new Particle(
        x,
        y,
        { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        `hsl(${Math.random() * 360},100%,60%)`
      )
    );
  }
}

function animate() {
  requestAnimationFrame(animate);


  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles = particles.filter(p => p.alpha > 0);
  particles.forEach(p => p.update());
}
animate();


document.addEventListener("mousedown", e => {
  pressTimer = setTimeout(() => explode(e.clientX, e.clientY, true), 600);
});

document.addEventListener("mouseup", e => {
  clearTimeout(pressTimer);
  explode(e.clientX, e.clientY);
});

document.addEventListener("touchstart", e => {
  const t = e.touches[0];
  pressTimer = setTimeout(() => explode(t.clientX, t.clientY, true), 600);
});

document.addEventListener("touchend", () => clearTimeout(pressTimer));