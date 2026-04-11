/* Mao ni ang script.js file sa Wanderlust Virtual Travel. Tanan JavaScript events ug interactions dinhi: cursor, sidebar, keyboard shortcuts, scroll parallax, video controls, form validation, stats counter, etc. */

// 1. PAGE LOAD EVENT - Nag-trigger pag load na tanan resources
window.addEventListener('load', () => {
    updateSizeBadge();
    countUpStats();
    showToast('Welcome to Wanderlust! Press ? for keyboard shortcuts.', 4000);

    // Auto-play video on load (muted for browser policy)
    video.muted = true;
    video.play().catch(e => console.log('Autoplay prevented:', e));
    vcMute.textContent = '🔇';
});

// 2. CUSTOM CURSOR - Enhanced with RAF for 60fps smoothness
const cursor = document.getElementById('cursor');
let rafCursor;

function updateCursor(e) {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
}
document.addEventListener('mousemove', e => {
    cancelAnimationFrame(rafCursor);
    rafCursor = requestAnimationFrame(() => updateCursor(e));
});
// Hover events para sa tanan interactive elements (buttons, links, cards, etc.)
document.querySelectorAll('a, button, input, select, textarea, .dest-card').forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
});

// 3. SIDEBAR FUNCTIONS - Toggle sidebar open/close
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebar-overlay');

function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('visible');
}

function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
}

document.getElementById('menu-btn').addEventListener('click', openSidebar);
document.getElementById('sidebar-close').addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);

// 4. KEYBOARD EVENTS - ESC close, M toggle sidebar, ? shortcuts, Space video play/pause, ArrowDown scroll
document.addEventListener('keydown', e => {
    const tag = document.activeElement.tagName;
    const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);

    switch (e.key) {
        case 'Escape':
            closeSidebar();
            document.getElementById('shortcut-overlay').classList.remove('show');
            break;
        case 'm':
        case 'M':
            if (!isInput) sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
            break;
        case '?':
            if (!isInput) document.getElementById('shortcut-overlay').classList.toggle('show');
            break;
        case ' ':
            if (!isInput) {
                e.preventDefault();
                toggleVideo();
            }
            break;
        case 'ArrowDown':
            if (!isInput) {
                e.preventDefault();
                window.scrollBy({
                    top: 320,
                    behavior: 'smooth'
                });
            }
            break;
    }
});
document.getElementById('shortcut-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('show');
});

// 5. ENHANCED SCROLL + INTERSECTION OBSERVER - More performant reveals/stats
const topbar = document.getElementById('topbar');
const heroBg = document.getElementById('hero-bg');
const pqBg = document.getElementById('pq-bg');
const pqSec = document.getElementById('parallax-quote');

// Parallax scroll (kept for backgrounds)
function onScroll() {
    const sy = window.scrollY;
    topbar.classList.toggle('scrolled', sy > 80);
    heroBg.style.transform = `translateY(${sy * 0.4}px)`;
    const pqRect = pqSec.getBoundingClientRect();
    pqBg.style.transform = `translateY(${-pqRect.top * 0.3}px)`;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// IntersectionObserver for reveals (60% smoother, battery friendly)
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// Stats observer
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !counted) {
            counted = true;
            countUpStats();
        }
    });
}, { threshold: 0.8 });
statsObserver.observe(document.getElementById('stats'));

// 6. WINDOW RESIZE - Update size badge nga nag-show sa current viewport size
function updateSizeBadge() {
    const badge = document.getElementById('size-badge');
    const w = window.innerWidth;
    let label;
    if (w >= 1280) label = `${w}px · Desktop`;
    else if (w >= 768) label = `${w}px · Tablet`;
    else label = `${w}px · Mobile`;
    badge.textContent = label;
    badge.style.opacity = '1';
    clearTimeout(badge._t);
    badge._t = setTimeout(() => badge.style.opacity = '0', 2800);
}
window.addEventListener('resize', updateSizeBadge);

// 7. CARD TILT HOVER EFFECT - 3D tilt para sa destination cards
document.querySelectorAll('[data-tilt]').forEach(card => {
    card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translateY(-8px) rotateX(${-y * 9}deg) rotateY(${x * 9}deg)`;
        card.style.transition = 'transform .1s';
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform .45s cubic-bezier(.4,0,.2,1)';
    });
});

// 8. VIDEO EVENTS AND CONTROLS - Play/pause, progress, mute, event logging
const video = document.getElementById('travel-video');
const vcPlay = document.getElementById('vc-play');
const vcMute = document.getElementById('vc-mute');
const vStatus = document.getElementById('video-status');
const vProgress = document.getElementById('video-progress');
const vLog = document.getElementById('video-event-log');

function logVideo(msg) {
    vLog.textContent = `⏱ ${new Date().toLocaleTimeString()} — ${msg}`;
}

function toggleVideo() {
    video.paused ? video.play() : video.pause();
}

vcPlay.addEventListener('click', toggleVideo);

video.addEventListener('play', () => {
    vcPlay.textContent = '⏸';
    vStatus.textContent = 'Playing';
    logVideo('Video event: play fired. Video is now playing.');
});
video.addEventListener('pause', () => {
    vcPlay.textContent = '▶';
    vStatus.textContent = 'Paused';
    logVideo('Video event: pause fired. Video is paused.');
});
video.addEventListener('ended', () => {
    vcPlay.textContent = '↺';
    vStatus.textContent = 'Ended';
    logVideo('Video event: ended fired. Playback complete.');
    showToast('Video ended — click ↺ to replay', 3500);
});
video.addEventListener('timeupdate', () => {
    if (video.duration)
        vProgress.style.width = (video.currentTime / video.duration * 100) + '%';
});

// 8a. PROGRESS BAR CLICK-TO-SEEK
const progressBarWrap = document.querySelector('.progress-bar-wrap');
progressBarWrap.addEventListener('click', e => {
    const rect = progressBarWrap.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    video.currentTime = percent * video.duration;
    logVideo(`Seeked to ${Math.round(percent * 100)}%`);
});
video.addEventListener('waiting', () => logVideo('Video event: waiting — buffering…'));
video.addEventListener('canplay', () => logVideo('Video event: canplay — ready to play.'));
video.addEventListener('volumechange', () => logVideo(`Video event: volumechange — muted: ${video.muted}`));

vcMute.addEventListener('click', () => {
    video.muted = !video.muted;
    vcMute.textContent = video.muted ? '🔇' : '🔊';
});

// 9. FORM VALIDATION AND SUBMISSION - Real-time validation ug success handling
const travelForm = document.getElementById('travel-form');

function validateField(fieldId, errId, isValid) {
    const field = document.getElementById(fieldId);
    const err = document.getElementById(errId);
    field.classList.toggle('error', !isValid);
    err.classList.toggle('show', !isValid);
    return isValid;
}

// Date validation helper - only future dates
function isFutureDate(dateStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(dateStr);
    return selected > today;
}

travelForm.addEventListener('submit', e => {
    e.preventDefault();
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const travelDate = document.getElementById('travel-date').value;
    const v = [
        validateField('fname', 'fname-err', document.getElementById('fname').value.trim().length > 0),
        validateField('lname', 'lname-err', document.getElementById('lname').value.trim().length > 0),
        validateField('email', 'email-err', emailReg.test(document.getElementById('email').value.trim())),
        validateField('destination', 'dest-err', document.getElementById('destination').value !== ''),
        validateField('travel-date', 'date-err', travelDate !== '' && isFutureDate(travelDate)),
    ];
    if (v.every(Boolean)) {
        // Show loading spinner
        const submitBtn = travelForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Sending... ⏳';
        submitBtn.disabled = true;

        // Fake API delay
        setTimeout(() => {
            document.getElementById('form-success').classList.add('show');
            travelForm.reset();
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            showToast('Trip request submitted successfully!', 4000);
            setTimeout(() => document.getElementById('form-success').classList.remove('show'), 7000);
        }, 1800);
    } else {
        showToast('Please fix the highlighted fields.', 3000);
    }
});

// Live validation on blur/change
['fname', 'lname'].forEach(id =>
    document.getElementById(id).addEventListener('blur', e =>
        validateField(id, id + '-err', e.target.value.trim().length > 0)));
document.getElementById('email').addEventListener('blur', e =>
    validateField('email', 'email-err', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.target.value)));
document.getElementById('destination').addEventListener('change', e =>
    validateField('destination', 'dest-err', e.target.value !== ''));
document.getElementById('travel-date').addEventListener('change', e =>
    validateField('travel-date', 'date-err', e.target.value !== ''));

// Search button toast
document.getElementById('search-btn').addEventListener('click', () =>
    showToast('Search — type a destination in the trip form below!', 3000));

// 10. ANIMATED STATS COUNTER - Numbers nga mo-increase pag scroll sa stats section
let counted = false;

function countUpStats() {
    if (counted) return;
    const sec = document.getElementById('stats');
    if (sec.getBoundingClientRect().top < window.innerHeight * 0.88) {
        counted = true;
        document.querySelectorAll('.stat-num[data-count]').forEach(el => {
            const target = +el.dataset.count;
            let cur = 0;
            const step = Math.ceil(target / 55);
            const t = setInterval(() => {
                cur = Math.min(cur + step, target);
                el.textContent = cur.toLocaleString();
                if (cur >= target) clearInterval(t);
            }, 28);
        });
    }
}

// TOAST HELPER FUNCTION - Para sa temporary notifications
let toastTimer;

function showToast(msg, dur = 3000) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), dur);
}