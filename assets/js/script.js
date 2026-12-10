/**
 * Y.V. Rao Siddhartha College of Education
 * Interactive UI Scripts (Sticky Header, Back to Top, Lightbox, Filters)
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky header scroll shadow
    const header = document.getElementById('siteHeader');
    const backToTop = document.getElementById('backToTop');

    const handleScroll = () => {
        const y = window.scrollY || window.pageYOffset;
        if (header) {
            header.classList.toggle('scrolled', y > 20);
        }
        if (backToTop) {
            backToTop.classList.toggle('show', y > 320);
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 2. Interactive Lightbox Modal (used on Home Gallery Preview, Gallery, and Downloads/Orders)
    const lightboxModalEl = document.getElementById('imageLightboxModal');
    if (lightboxModalEl && typeof bootstrap !== 'undefined') {
        const lightboxModal = new bootstrap.Modal(lightboxModalEl);
        const modalImg = document.getElementById('lightboxImage');
        const modalCaption = document.getElementById('lightboxCaption');
        const modalCounter = document.getElementById('lightboxCounter');
        const prevBtn = document.getElementById('lightboxPrev');
        const nextBtn = document.getElementById('lightboxNext');

        let activeTriggers = [];
        let currentIndex = 0;

        const getVisibleTriggers = () => {
            return Array.from(document.querySelectorAll('[data-lightbox="true"]')).filter((el) => {
                const itemWrapper = el.closest('[data-gallery-item]');
                return !itemWrapper || !itemWrapper.classList.contains('d-none');
            });
        };

        const showImageAt = (index) => {
            if (!activeTriggers.length) return;
            currentIndex = (index + activeTriggers.length) % activeTriggers.length;
            const trigger = activeTriggers[currentIndex];
            const src = trigger.getAttribute('data-src') || trigger.getAttribute('href');
            const title = trigger.getAttribute('data-title') || 'Campus Photograph';

            if (modalImg) {
                modalImg.src = src;
                modalImg.alt = title;
            }
            if (modalCaption) {
                modalCaption.textContent = title;
            }
            if (modalCounter) {
                modalCounter.textContent = `${currentIndex + 1} / ${activeTriggers.length}`;
            }
        };

        document.addEventListener('click', (event) => {
            const trigger = event.target.closest('[data-lightbox="true"]');
            if (!trigger) return;
            event.preventDefault();
            activeTriggers = getVisibleTriggers();
            const idx = activeTriggers.indexOf(trigger);
            showImageAt(idx >= 0 ? idx : 0);
            lightboxModal.show();
        });

        if (prevBtn) {
            prevBtn.addEventListener('click', () => showImageAt(currentIndex - 1));
        }
        if (nextBtn) {
            nextBtn.addEventListener('click', () => showImageAt(currentIndex + 1));
        }

        document.addEventListener('keydown', (event) => {
            if (!lightboxModalEl.classList.contains('show')) return;
            if (event.key === 'ArrowLeft') showImageAt(currentIndex - 1);
            if (event.key === 'ArrowRight') showImageAt(currentIndex + 1);
        });
    }

    // 3. Gallery Category Filtering
    const galleryFilterBtns = document.querySelectorAll('[data-gallery-filter]');
    if (galleryFilterBtns.length) {
        const galleryItems = document.querySelectorAll('[data-gallery-item]');
        galleryFilterBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.getAttribute('data-gallery-filter');
                galleryFilterBtns.forEach((b) => {
                    b.classList.remove('btn-royal', 'active');
                    b.classList.add('btn-outline-secondary');
                });
                btn.classList.remove('btn-outline-secondary');
                btn.classList.add('btn-royal', 'active');

                galleryItems.forEach((item) => {
                    const cat = item.getAttribute('data-category');
                    const show = filter === 'all' || cat === filter;
                    item.classList.toggle('d-none', !show);
                });
            });
        });
    }

    // 4. Faculty Search & Category Filter
    const facultySearch = document.getElementById('facultySearchInput');
    const facultyCategoryBtns = document.querySelectorAll('[data-faculty-filter]');
    if (facultySearch || facultyCategoryBtns.length) {
        let currentCat = 'all';
        const cards = document.querySelectorAll('[data-faculty-card]');
        const groups = document.querySelectorAll('[data-faculty-group]');
        const emptyState = document.getElementById('facultyEmptyState');

        const applyFacultyFilter = () => {
            const term = (facultySearch ? facultySearch.value : '').trim().toLowerCase();
            let visibleCount = 0;

            cards.forEach((card) => {
                const cat = card.getAttribute('data-category');
                const haystack = (card.getAttribute('data-search') || '').toLowerCase();
                const matchesCat = currentCat === 'all' || cat === currentCat;
                const matchesText = term === '' || haystack.includes(term);
                const visible = matchesCat && matchesText;
                card.classList.toggle('d-none', !visible);
                if (visible) visibleCount++;
            });

            groups.forEach((group) => {
                const hasVisible = group.querySelectorAll('[data-faculty-card]:not(.d-none)').length > 0;
                group.classList.toggle('d-none', !hasVisible);
            });

            if (emptyState) {
                emptyState.classList.toggle('d-none', visibleCount > 0);
            }
        };

        if (facultySearch) {
            facultySearch.addEventListener('input', applyFacultyFilter);
        }

        facultyCategoryBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                currentCat = btn.getAttribute('data-faculty-filter') || 'all';
                facultyCategoryBtns.forEach((b) => {
                    b.classList.remove('btn-royal', 'active');
                    b.classList.add('btn-outline-secondary');
                });
                btn.classList.remove('btn-outline-secondary');
                btn.classList.add('btn-royal', 'active');
                applyFacultyFilter();
            });
        });
    }

    // 5. Static HTML Contact Enquiry Form Validation & Feedback
    const contactForm = document.getElementById('contactEnquiryForm');
    const contactFeedback = document.getElementById('contactFormFeedback');
    if (contactForm && contactFeedback) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const name = (document.getElementById('contactName')?.value || '').trim();
            const email = (document.getElementById('contactEmail')?.value || '').trim();
            const phone = (document.getElementById('contactPhone')?.value || '').trim();
            const message = (document.getElementById('contactMessage')?.value || '').trim();

            const errors = [];
            if (name.length < 2) errors.push('Please enter your full name.');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Please enter a valid email address.');
            if (!/^[0-9+\-\s]{10,15}$/.test(phone)) errors.push('Please enter a valid 10-digit contact number.');
            if (message.length < 5) errors.push('Please enter your enquiry message.');

            contactFeedback.classList.remove('d-none');
            if (errors.length) {
                contactFeedback.innerHTML = `<div class="alert alert-danger" role="alert"><ul class="mb-0 ps-3 small">${errors.map((e) => `<li>${e}</li>`).join('')}</ul></div>`;
                return;
            }

            contactFeedback.innerHTML = `<div class="alert alert-success alert-dismissible fade show" role="alert">Thank you, <strong>${name.replace(/[<>&"']/g, '')}</strong>. For immediate admission assistance, please contact us at <strong>0866-2583313</strong>, <strong>8074468544</strong>, or <a href="mailto:yvraosiddhartha@gmail.com" class="alert-link">yvraosiddhartha@gmail.com</a>.<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>`;
            contactForm.reset();
        });
    }
});
