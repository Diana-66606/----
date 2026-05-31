// ===== 主题切换 =====
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

// 从 localStorage 读取上次的主题偏好
const savedTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', savedTheme);

themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
});

// ===== 粒子背景 =====
const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');

let width, height;
let mouse = { x: -1000, y: -1000 };
const particles = [];
const PARTICLE_COUNT = 60;
const CONNECT_DISTANCE = 130;

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// 鼠标跟踪
document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

document.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
});

// 粒子类
class Particle {
    constructor() {
        this.reset();
        // 初始随机分布
        this.x = Math.random() * width;
        this.y = Math.random() * height;
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = (Math.random() - 0.5) * 0.6;
        this.radius = Math.random() * 2.5 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        // 边界回弹
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // 鼠标吸引力
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200 && dist > 0) {
            const force = 0.015;
            this.vx += (dx / dist) * force;
            this.vy += (dy / dist) * force;
        }

        // 速度阻尼
        this.vx *= 0.999;
        this.vy *= 0.999;

        // 限速
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > 2) {
            this.vx = (this.vx / speed) * 2;
            this.vy = (this.vy / speed) * 2;
        }
    }

    draw(ctx, isDark) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = isDark
            ? 'rgba(139, 131, 255, 0.5)'
            : 'rgba(108, 99, 255, 0.3)';
        ctx.fill();
    }
}

// 初始化粒子
for (let i = 0; i < PARTICLE_COUNT; i++) {
    particles.push(new Particle());
}

function animateParticles() {
    const isDark = html.getAttribute('data-theme') === 'dark';

    ctx.clearRect(0, 0, width, height);

    // 更新并绘制粒子
    particles.forEach((p) => {
        p.update();
        p.draw(ctx, isDark);
    });

    // 绘制连线
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < CONNECT_DISTANCE) {
                const opacity = 1 - dist / CONNECT_DISTANCE;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = isDark
                    ? `rgba(139, 131, 255, ${opacity * 0.25})`
                    : `rgba(108, 99, 255, ${opacity * 0.18})`;
                ctx.lineWidth = 0.8;
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(animateParticles);
}

animateParticles();

// ===== 点击计数器 =====
const clickBtn = document.getElementById('clickBtn');
const resetBtn = document.getElementById('resetBtn');
const clickCountEl = document.getElementById('clickCount');

// 从 localStorage 读取计数
let count = parseInt(localStorage.getItem('clickCount'), 10) || 0;
clickCountEl.textContent = count;

function updateCount(newCount) {
    count = newCount;
    clickCountEl.textContent = count;
    localStorage.setItem('clickCount', count);

    // 弹出动画
    clickCountEl.classList.remove('pop');
    void clickCountEl.offsetWidth; // 触发回流，重置动画
    clickCountEl.classList.add('pop');
}

clickBtn.addEventListener('click', () => {
    updateCount(count + 1);
});

resetBtn.addEventListener('click', () => {
    updateCount(0);
});

// ===== 实时时钟 =====
const clockEl = document.getElementById('clock');

function pad(n) {
    return String(n).padStart(2, '0');
}

function updateClock() {
    const now = new Date();
    const h = pad(now.getHours());
    const m = pad(now.getMinutes());
    const s = pad(now.getSeconds());
    clockEl.textContent = `${h}:${m}:${s}`;
}

updateClock();
setInterval(updateClock, 1000);

// ===== 卡片入场动画 =====
const cards = document.querySelectorAll('.card');
const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    },
    { threshold: 0.15 }
);

cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    card.style.transitionDelay = `${i * 0.1}s`;
    observer.observe(card);
});
