'use strict';

// ===== HEADER SCROLL =====
const header = document.getElementById('header');
const topBtn = document.getElementById('topBtn');

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 60);
  topBtn.classList.toggle('show', y > 400);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== TOP BUTTON =====
topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ===== HAMBURGER MENU =====
const hamburger = document.getElementById('hamburger');
const mobileDrawer = document.getElementById('mobileDrawer');
const drawerOverlay = document.getElementById('drawerOverlay');

function toggleDrawer(open) {
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', open);
  mobileDrawer.classList.toggle('open', open);
  mobileDrawer.setAttribute('aria-hidden', !open);
  drawerOverlay.classList.toggle('show', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

hamburger.addEventListener('click', () => toggleDrawer(!mobileDrawer.classList.contains('open')));
drawerOverlay.addEventListener('click', () => toggleDrawer(false));
mobileDrawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleDrawer(false)));

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== COUNTER ANIMATION =====
const counters = document.querySelectorAll('.stat-num');

function formatNum(val, suffix) {
  if (val >= 10000) return Math.floor(val / 1000) * 1000 >= 100000
    ? Math.floor(val / 10000) + '만' + suffix
    : val.toLocaleString() + suffix;
  return val.toLocaleString() + suffix;
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = formatNum(Math.floor(current), current >= target ? suffix : '');
      if (current >= target) {
        el.textContent = formatNum(target, suffix);
        clearInterval(timer);
      }
    }, 16);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

counters.forEach(c => counterObserver.observe(c));

// ===== SCROLL REVEAL =====
const animateEls = document.querySelectorAll('[data-animate]');

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    // 형제 중 몇 번째인지 계산해 딜레이 부여
    const siblings = Array.from(el.parentElement.children).filter(c => c.hasAttribute('data-animate'));
    const idx = siblings.indexOf(el);
    el.style.transitionDelay = idx > 0 ? `${idx * 0.1}s` : '';
    el.classList.add('animated');
    revealObserver.unobserve(el);
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

animateEls.forEach(el => revealObserver.observe(el));

// ===== REVIEW SLIDER =====
const reviewSlider = document.getElementById('reviewSlider');
const reviewPrev = document.getElementById('reviewPrev');
const reviewNext = document.getElementById('reviewNext');
const reviewDotsWrap = document.getElementById('reviewDots');

const cards = reviewSlider.querySelectorAll('.review-card');
let reviewIdx = 0;
let perView = getPerView();
let reviewTimer = null;

function getPerView() {
  return window.innerWidth < 768 ? 1 : window.innerWidth < 960 ? 2 : 3;
}

const totalGroups = Math.ceil(cards.length / perView);

function buildDots() {
  reviewDotsWrap.innerHTML = '';
  for (let i = 0; i < totalGroups; i++) {
    const dot = document.createElement('button');
    dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `${i + 1}번째 후기 그룹`);
    dot.addEventListener('click', () => goReview(i));
    reviewDotsWrap.appendChild(dot);
  }
}

function goReview(idx) {
  reviewIdx = (idx + totalGroups) % totalGroups;
  const offset = reviewIdx * (100 / perView) * perView;
  reviewSlider.style.transform = `translateX(-${offset / cards.length * 100}%)`;
  reviewDotsWrap.querySelectorAll('.slider-dot').forEach((d, i) => d.classList.toggle('active', i === reviewIdx));
}

function startReviewAuto() {
  clearInterval(reviewTimer);
  reviewTimer = setInterval(() => goReview(reviewIdx + 1), 4000);
}

reviewPrev.addEventListener('click', () => { goReview(reviewIdx - 1); startReviewAuto(); });
reviewNext.addEventListener('click', () => { goReview(reviewIdx + 1); startReviewAuto(); });

// 슬라이더 flex 설정
function setSliderLayout() {
  perView = getPerView();
  const widthPct = 100 / perView;
  cards.forEach(c => { c.style.flex = `0 0 calc(${widthPct}% - ${(perView - 1) * 24 / perView}px)`; });
  reviewSlider.style.flexWrap = 'nowrap';
  reviewSlider.style.transition = 'transform 0.5s cubic-bezier(0.4,0,0.2,1)';
}

setSliderLayout();
buildDots();
startReviewAuto();

window.addEventListener('resize', () => {
  setSliderLayout();
  buildDots();
  goReview(0);
  startReviewAuto();
});

// ===== FAQ ACCORDION =====
document.querySelectorAll('.faq-item').forEach(item => {
  const btn = item.querySelector('.faq-q');
  const ans = item.querySelector('.faq-a');

  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');

    // 다른 열린 항목 닫기
    document.querySelectorAll('.faq-item.open').forEach(other => {
      if (other !== item) {
        other.classList.remove('open');
        other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        const otherAns = other.querySelector('.faq-a');
        otherAns.classList.remove('open');
        otherAns.hidden = false; // CSS로 제어
      }
    });

    item.classList.toggle('open', !isOpen);
    btn.setAttribute('aria-expanded', !isOpen);
    ans.classList.toggle('open', !isOpen);
  });
});

// ===== CENTER TAB FILTER =====
const tabs = document.querySelectorAll('.tab');
const centerCards = document.querySelectorAll('.center-card');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');

    const region = tab.dataset.region;
    centerCards.forEach(card => {
      if (region === 'all' || card.dataset.region === region) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// ===== CALCULATOR =====
document.getElementById('calcBtn').addEventListener('click', () => {
  const grade = document.getElementById('careGrade').value;
  const service = document.getElementById('serviceType').value;
  const income = document.getElementById('income').value;

  if (!grade || !service || !income) {
    alert('모든 항목을 선택해 주세요.');
    return;
  }

  // 등급별 월 한도액 (2024년 기준 예시)
  const limits = { '1': 2069900, '2': 1876950, '3': 1455800, '4': 1341850, '5': 1151690 };
  // 서비스별 이용률
  const usageRate = { visit: 0.85, bath: 0.45, nurse: 0.55, day: 0.75 };
  // 소득별 본인부담률
  const selfRate = { basic: 0, low: 0.06, normal: 0.15 };

  const limit = limits[grade];
  const usage = limit * (usageRate[service] || 0.8);
  const insurancePct = 1 - selfRate[income];
  const insurance = usage * insurancePct;
  const self = usage * selfRate[income];

  const fmt = v => Math.round(v).toLocaleString() + '원';

  document.getElementById('resultLimit').textContent = fmt(usage);
  document.getElementById('resultInsurance').textContent = fmt(insurance);
  document.getElementById('resultSelf').textContent = self === 0 ? '면제' : fmt(self);

  const result = document.getElementById('calcResult');
  result.hidden = false;
});

// ===== HERO FORM =====
document.getElementById('heroForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('heroName').value.trim();
  const tel = document.getElementById('heroTel').value.trim();
  if (!name || !tel) { alert('성함과 연락처를 입력해 주세요.'); return; }

  const btn = e.target.querySelector('.hero-submit');
  const orig = btn.innerHTML;
  btn.innerHTML = '✓ 상담 신청 완료!';
  btn.style.background = '#22c55e';
  btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = orig;
    btn.style.background = '';
    btn.disabled = false;
    e.target.reset();
  }, 3000);
});

// ===== CONSULT FORM =====
const consultForm = document.getElementById('consultForm');
if (consultForm) {
  consultForm.addEventListener('submit', e => {
    e.preventDefault();
    const privacy = document.getElementById('privacy');
    if (!privacy.checked) { alert('개인정보 수집·이용에 동의해 주세요.'); return; }
    const btn = document.getElementById('consultSubmit');
    btn.textContent = '신청 완료 ✓';
    btn.classList.add('success');
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = '상담 신청하기';
      btn.classList.remove('success');
      btn.disabled = false;
      consultForm.reset();
    }, 3000);
  });
}
