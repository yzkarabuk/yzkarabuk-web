let currentCalendarDate = new Date();
let calendarEventData = [];
let allTeamMembers = [];

document.addEventListener('DOMContentLoaded', () => {
    const heroHeading = document.querySelector('.heading-hero');
    if (heroHeading) typeWriterEffect("Geleceği Şekillendiriyoruz", heroHeading, 100);

    loadDynamicContent();
    initThemeToggle();
    initMobileMenu();
    initCalendarNav();
    initBackToTop();
    initSmoothScroll();
    initCounterUp();
    initJoinModal();
    initLightbox();
    initFAQ();

    if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.error);
});

async function loadDynamicContent() {
    try {
        const response = await fetch('./gallery.json');
        const data = await response.json();

        renderEvents(data.events || []);
        renderGallery(data.gallery || []);

        allTeamMembers = data.team || [];
        initTeamFilter();
        renderTeam(allTeamMembers, 'Yönetim');

        calendarEventData = data.calendarEvents || [];
        renderCalendar();
    } catch (error) {
        console.error("Veri hatası:", error);
    }
}

function renderTeam(members, filter = 'all') {
    const container = document.getElementById('departmentsContainer');
    if (!container) return;
    container.innerHTML = '';

    const grouped = members.reduce((acc, m) => {
        if (filter !== 'all' && m.department !== filter) return acc;
        (acc[m.department] = acc[m.department] || []).push(m);
        return acc;
    }, {});

    Object.keys(grouped).sort((a, b) => a === 'Yönetim' ? -1 : 1).forEach(dept => {
        container.innerHTML += `
            <div class="dept-card fade-in-up">
                <div class="dept-title-badge">${dept}</div>
                <div class="dept-members-grid">
                    ${grouped[dept].map(m => `
                        <div class="member-item">
                            <img src="${m.imageUrl}" width="100" height="100" loading="lazy" class="member-photo" onerror="this.src='yz logolar/yazisiz-beyaz-logo.png'" alt="${m.name} Fotoğrafı">
                            <p class="member-name">${m.name}</p>
                            ${(dept === 'Yönetim' || m.role === 'head') ? `<p style="color:var(--color-accent); font-size:0.75rem; font-weight:bold;">${m.title || 'Sorumlu'}</p>` : ''}
                        </div>
                    `).join('')}
                </div>
            </div>`;
    });
}

function initTeamFilter() {
    const filterContainer = document.getElementById('teamFilters');
    const departments = ["Yönetim", "Tümü", "Sponsorluk ve Finans", "Tasarım ve Medya", "Etkinlik ve Lojistik", "Gönüllüler ve İK", "İletişim", "Denetim Kurulu"];

    filterContainer.innerHTML = departments.map(dept => {
        const val = dept === "Tümü" ? "all" : dept;
        return `<button class="filter-btn ${val === 'Yönetim' ? 'active' : ''}" data-filter="${val}">${dept}</button>`;
    }).join('');

    filterContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-btn')) {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderTeam(allTeamMembers, e.target.getAttribute('data-filter'));
        }
    });
}

function renderEvents(events) {
    const container = document.getElementById('eventsContainer');
    if (!container) return;
    container.innerHTML = events.length ? events.map(e => `
        <div class="event-card">
            ${e.imageUrl ? `<img src="${e.imageUrl}" loading="lazy" width="400" height="200" style="width:100%; height:200px; object-fit:cover;" alt="${e.title} Etkinliği">` : ''}
            <div class="event-content">
                <h3 style="margin-bottom:0.5rem; color:var(--text-main); font-size:1.2rem;">${e.title}</h3>
                <p class="event-description">${e.description}</p>
                <div style="margin-top:1.5rem; color:var(--color-accent); font-weight:700; border-top:1px solid var(--color-border); padding-top:1rem;">${e.date}</div>
            </div>
        </div>`).join('') : '<p style="color:var(--text-sub);">Etkinlik yok.</p>';
}

function renderGallery(items) {
    const container = document.getElementById('galleryContainer');
    if (container) {
        container.innerHTML = items.map(item => `
            <div class="gallery-card">
                <img src="${item.imageUrl}" width="400" height="250" class="gallery-image" loading="lazy" alt="${item.title} Görseli">
                <div class="gallery-title-box"><div style="text-align:center; color:var(--text-main); font-weight:600;">${item.title}</div></div>
            </div>`).join('');
    }
}

function getEventColorClass(type) {
    const t = (type || '').toLowerCase();
    if (t.includes('toplantı')) return 'has-event-blue';
    if (t.includes('gezi')) return 'has-event-yellow';
    if (t.includes('hackathon')) return 'has-event-red';
    return 'has-event-purple';
}

function renderCalendar() {
    const daysContainer = document.getElementById('calendarDays');
    const monthLabel = document.getElementById('calendarMonth');
    if (!daysContainer) return;
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    monthLabel.textContent = new Date(year, month).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
    daysContainer.innerHTML = '';
    let firstDay = new Date(year, month, 1).getDay();
    if (firstDay === 0) firstDay = 7;
    for (let i = 1; i < firstDay; i++) daysContainer.innerHTML += `<div class="calendar-day-empty"></div>`;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
        const events = calendarEventData.filter(e => e.date === dateKey);
        let cls = 'calendar-day';
        if (today.getFullYear() === year && today.getMonth() === month && today.getDate() === i) cls += ' calendar-day-today';
        if (events.length > 0) cls += ` ${getEventColorClass(events[0].type)}`;
        let content = `<div style="font-weight:700;">${i}</div>`;
        if (events.length) content += `<div class="calendar-event-text">${events[0].type}</div>`;
        daysContainer.innerHTML += `<div class="${cls}">${content}</div>`;
    }
}

function initCalendarNav() {
    document.getElementById('prevMonthBtn')?.addEventListener('click', () => { currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1); renderCalendar(); });
    document.getElementById('nextMonthBtn')?.addEventListener('click', () => { currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1); renderCalendar(); });
}

function initCounterUp() {
    const statsSection = document.getElementById('statsSection');
    const counters = document.querySelectorAll('.stat-num');
    let started = false;

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && !started) {
            started = true;
            counters.forEach(counter => {
                const target = +counter.getAttribute('data-target');
                const duration = 2000;
                const increment = target / (duration / 16);

                let current = 0;
                const update = () => {
                    current += increment;
                    if (current < target) {
                        counter.innerText = Math.ceil(current) + "+";
                        requestAnimationFrame(update);
                    } else {
                        counter.innerText = target + "+";
                    }
                };
                update();
            });
        }
    }, { threshold: 0.5 });

    if (statsSection) observer.observe(statsSection);
}

function initJoinModal() {
    const btn = document.getElementById('openJoinModalBtn');
    const modal = document.getElementById('joinModalOverlay');
    const close = document.getElementById('closeJoinModal');

    if (btn && modal) {
        btn.addEventListener('click', () => {
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
        });
        close.addEventListener('click', () => {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
                modal.setAttribute('aria-hidden', 'true');
            }
        });
    }
}

function initLightbox() {
    const overlay = document.getElementById('lightboxOverlay');
    const img = document.getElementById('lightboxImg');
    const close = document.getElementById('closeLightbox');
    const prev = document.getElementById('prevLightbox');
    const next = document.getElementById('nextLightbox');

    let images = [];
    let currentIndex = 0;

    document.getElementById('galleryContainer')?.addEventListener('click', (e) => {
        if (e.target.classList.contains('gallery-image')) {
            images = Array.from(document.querySelectorAll('#galleryContainer .gallery-image'));
            currentIndex = images.indexOf(e.target);
            img.src = e.target.src;
            img.alt = e.target.alt;
            overlay.classList.add('active');
        }
    });

    const closeGallery = () => overlay.classList.remove('active');
    const showPrev = () => {
        currentIndex = (currentIndex > 0) ? currentIndex - 1 : images.length - 1;
        img.src = images[currentIndex].src;
        img.alt = images[currentIndex].alt;
    };
    const showNext = () => {
        currentIndex = (currentIndex < images.length - 1) ? currentIndex + 1 : 0;
        img.src = images[currentIndex].src;
        img.alt = images[currentIndex].alt;
    };

    if (close) {
        close.addEventListener('click', closeGallery);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) closeGallery(); });
    }

    if (prev) {
        prev.addEventListener('click', (e) => { e.stopPropagation(); showPrev(); });
    }

    if (next) {
        next.addEventListener('click', (e) => { e.stopPropagation(); showNext(); });
    }

    document.addEventListener('keydown', (e) => {
        if (!overlay.classList.contains('active')) return;
        if (e.key === 'Escape') closeGallery();
        if (e.key === 'ArrowLeft') showPrev();
        if (e.key === 'ArrowRight') showNext();
    });
}

function initFAQ() {
    const questions = document.querySelectorAll('.faq-question');
    questions.forEach(q => {
        q.addEventListener('click', () => {
            const item = q.parentElement;
            const isExpanded = q.getAttribute('aria-expanded') === 'true';
            q.setAttribute('aria-expanded', !isExpanded);
            item.classList.toggle('active');
        });
    });
}

function typeWriterEffect(text, element, speed) {
    element.textContent = ""; element.classList.add('typing-cursor'); let i = 0;
    function type() { if (i < text.length) { element.textContent += text.charAt(i); i++; setTimeout(type, speed); } else { setTimeout(() => { element.classList.remove('typing-cursor'); }, 3000); } } type();
}

function initThemeToggle() {
    const toggle = document.getElementById('themeToggle');
    const mobileToggle = document.getElementById('mobileThemeToggle');
    const html = document.documentElement;
    const savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
    updateLogo(savedTheme);
    const isLight = savedTheme === 'light';
    if (toggle) toggle.checked = isLight;
    if (mobileToggle) mobileToggle.checked = isLight;
    function switchTheme(e) {
        const isChecked = e.target.checked;
        const theme = isChecked ? 'light' : 'dark';
        html.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        updateLogo(theme);
        if (toggle) toggle.checked = isChecked;
        if (mobileToggle) mobileToggle.checked = isChecked;
    }
    if (toggle) toggle.addEventListener('change', switchTheme);
    if (mobileToggle) mobileToggle.addEventListener('change', switchTheme);
}

function updateLogo(theme) {
    document.querySelectorAll('.club-logo').forEach(img => {
        img.src = theme === 'light' ? 'yz logolar/yazisiz-lacivert-logo.png' : 'yz logolar/yazisiz-beyaz-logo.png';
    });
    document.querySelectorAll('.footer-logo').forEach(img => {
        img.src = theme === 'light' ? 'yz logolar/yz-logo-lacivert.png' : 'yz logolar/yz-logo-beyaz.png';
    });
}

function initMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const closeBtn = document.getElementById('closeMobileMenuBtn');
    const overlay = document.getElementById('mobileNavOverlay');
    const links = document.querySelectorAll('.mobile-link');
    if (btn && overlay) btn.addEventListener('click', () => {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    });
    function closeMenu() {
        if (overlay) {
            overlay.classList.remove('active');
            overlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    }
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    links.forEach(link => link.addEventListener('click', closeMenu));
}

function initBackToTop() {
    const btn = document.getElementById('backToTop');
    window.addEventListener('scroll', () => { if (btn) btn.style.display = window.scrollY > 300 ? 'flex' : 'none'; });
    btn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    });
}