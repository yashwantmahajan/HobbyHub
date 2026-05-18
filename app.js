// ===== HobbyHub App JS =====

// --- Category Filter ---
const catChips = document.querySelectorAll('.cat-chip');
const cardItems = document.querySelectorAll('.class-card');

catChips.forEach(chip => {
  chip.addEventListener('click', () => {
    catChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const filter = chip.dataset.filter;
    cardItems.forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.style.display = 'flex';
        card.style.animation = 'fadeIn 0.4s ease';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// --- Filter Bar ---
const applyBtn = document.getElementById('apply-filters');
const resetBtn = document.getElementById('reset-filters');

if (applyBtn) {
  applyBtn.addEventListener('click', () => {
    applyBtn.textContent = '✓ Applied';
    setTimeout(() => { applyBtn.textContent = 'Apply Filters'; }, 1800);
  });
}
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    document.querySelectorAll('.filter-select').forEach(s => s.value = '');
    catChips.forEach(c => c.classList.remove('active'));
    if (catChips[0]) catChips[0].classList.add('active');
    cardItems.forEach(card => { card.style.display = 'flex'; });
  });
}

// --- Wishlist Toggle ---
document.querySelectorAll('.wishlist-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const saved = btn.classList.toggle('saved');
    btn.textContent = saved ? '♥' : '♡';
    btn.style.color = saved ? '#e11d48' : '';
    btn.setAttribute('aria-label', saved ? 'Saved to wishlist' : btn.getAttribute('aria-label'));
  });
});

// --- Accordion Curriculum ---
document.querySelectorAll('.module-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', !expanded);
    const body = document.getElementById(btn.getAttribute('aria-controls'));
    if (body) body.classList.toggle('hidden', expanded);
  });
});

// --- Enroll Button Feedback ---
const enrollBtn = document.getElementById('enroll-btn');
if (enrollBtn) {
  enrollBtn.addEventListener('click', (e) => {
    e.preventDefault();
    enrollBtn.textContent = '🎉 Enrolled!';
    enrollBtn.style.background = '#16a34a';
    enrollBtn.style.borderColor = '#16a34a';
    setTimeout(() => {
      enrollBtn.textContent = 'Enroll Now';
      enrollBtn.style.background = '';
      enrollBtn.style.borderColor = '';
    }, 2500);
  });
}

// --- Hamburger Menu ---
const hamburger = document.getElementById('hamburger');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    const expanded = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', !expanded);
  });
}

// --- Smooth Scroll for anchor links ---
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// --- Progress Bar Animation on scroll ---
const progressBars = document.querySelectorAll('.progress-bar');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.transition = 'width 1.2s ease';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
progressBars.forEach(bar => observer.observe(bar));

// --- Navbar shrink on scroll ---
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.style.boxShadow = '0 4px 20px rgba(64,50,77,0.15)';
  } else {
    navbar.style.boxShadow = '';
  }
});

// Fade-in animation
const style = document.createElement('style');
style.textContent = '@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }';
document.head.appendChild(style);
