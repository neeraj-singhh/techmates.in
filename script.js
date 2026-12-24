/**
 * TechMates Consulting — Core Site Interactions (TechMates 2.0)
 * - Accessible mobile drawer navigation
 * - Throttled sticky header shadow & scroll-to-top button
 * - Compositor-friendly scroll reveal (respects prefers-reduced-motion)
 * - Jitter-free stat counter (caches target, skips non-numeric / "24/7")
 * - Honest contact form handler (send-mail.php) with inline UI alerts
 * - Honest newsletter notice (no fake localhost success)
 */

(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----------------------------------------------------------------------
       1. Helpers
       ---------------------------------------------------------------------- */
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function showFormAlert(container, type, iconClass, htmlMessage) {
        const existing = container.querySelector('.form-alert');
        if (existing) {
            existing.remove();
        }
        const alert = document.createElement('div');
        alert.className = `form-alert form-alert--${type}`;
        alert.setAttribute('role', type === 'error' ? 'alert' : 'status');
        alert.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i><div>${htmlMessage}</div>`;
        container.insertBefore(alert, container.firstChild);
        alert.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }

    function setFieldError(field, message) {
        clearFieldError(field);
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        const err = document.createElement('div');
        err.className = 'field-error';
        err.textContent = message;
        const container = field.closest('.form-group') || field.parentElement;
        container.appendChild(err);
    }

    function clearFieldError(field) {
        field.classList.remove('error');
        field.removeAttribute('aria-invalid');
        const container = field.closest('.form-group') || field.parentElement;
        const existing = container && container.querySelector('.field-error');
        if (existing) {
            existing.remove();
        }
    }

    /* ----------------------------------------------------------------------
       2. Accessible Mobile Navigation
       ---------------------------------------------------------------------- */
    function initNavigation() {
        const hamburger = document.getElementById('hamburger');
        const navMenu = document.getElementById('nav-menu');
        if (!hamburger || !navMenu) return;

        let backdrop = document.querySelector('.nav-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.className = 'nav-backdrop';
            backdrop.setAttribute('aria-hidden', 'true');
            document.body.appendChild(backdrop);
        }

        function setMenuOpen(isOpen) {
            hamburger.classList.toggle('active', isOpen);
            navMenu.classList.toggle('active', isOpen);
            backdrop.classList.toggle('active', isOpen);
            document.body.classList.toggle('nav-open', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
            hamburger.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
        }

        hamburger.addEventListener('click', () => {
            const isOpen = navMenu.classList.contains('active');
            setMenuOpen(!isOpen);
        });

        backdrop.addEventListener('click', () => setMenuOpen(false));

        navMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                setMenuOpen(false);
                hamburger.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth >= 1100 && navMenu.classList.contains('active')) {
                setMenuOpen(false);
            }
        });
    }

    /* ----------------------------------------------------------------------
       3. Sticky Header Shadow & Scroll-to-Top
       ---------------------------------------------------------------------- */
    function initScrollChrome() {
        const header = document.getElementById('header');
        const scrollBtn = document.createElement('button');
        scrollBtn.type = 'button';
        scrollBtn.className = 'scroll-to-top';
        scrollBtn.setAttribute('aria-label', 'Back to top');
        scrollBtn.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
        document.body.appendChild(scrollBtn);

        scrollBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });

        let ticking = false;
        function update() {
            const y = window.scrollY;
            if (header) {
                header.classList.toggle('scrolled', y > 24);
            }
            scrollBtn.classList.toggle('show', y > 480);
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });

        update();
    }

    /* ----------------------------------------------------------------------
       4. Subtle Reveal Animation (Single IntersectionObserver, no blur/FOUC)
       ---------------------------------------------------------------------- */
    function initScrollReveal() {
        const selector = [
            '.service-card',
            '.feature-card',
            '.testimonial-card',
            '.case-study-card',
            '.benefit-card',
            '.job-card',
            '.achievement-card',
            '.industry-card',
            '.capability-card',
            '.tech-card',
            '.process-step',
            '.cert-card'
        ].join(',');

        const elements = Array.from(document.querySelectorAll(selector));
        if (!elements.length) return;

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -30px 0px'
        });

        elements.forEach((el) => {
            const rect = el.getBoundingClientRect();
            // Do not hide elements already visible on initial paint
            if (rect.top < window.innerHeight * 0.95) {
                return;
            }
            el.classList.add('reveal');
            observer.observe(el);
        });
    }

    /* ----------------------------------------------------------------------
       5. Jitter-Free Stat Counter (Tabular nums, skips "24/7" & words)
       ---------------------------------------------------------------------- */
    function initStatCounters() {
        const els = Array.from(document.querySelectorAll('.stat-number, .result-number'));
        if (!els.length || prefersReducedMotion || !('IntersectionObserver' in window)) {
            return;
        }

        function parseCounter(raw) {
            const text = raw.trim();
            // Skip ratios like 24/7 and text labels like Zero / Excellent
            if (text.includes('/') || /^[A-Za-z]/.test(text)) return null;
            const match = /^([\d,]+(?:\.\d+)?)([^\d]*)$/.exec(text);
            if (!match) return null;
            const numericStr = match[1].replace(/,/g, '');
            const value = parseFloat(numericStr);
            if (!Number.isFinite(value) || value === 0) return null;
            const decimals = numericStr.includes('.') ? numericStr.split('.')[1].length : 0;
            return { target: value, suffix: match[2], decimals, original: text };
        }

        function animateCounter(el, parsed) {
            const duration = 900;
            const startTime = performance.now();

            function step(now) {
                const progress = Math.min((now - startTime) / duration, 1);
                // Smooth ease-out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = parsed.target * eased;
                el.textContent = (parsed.decimals > 0 ? current.toFixed(parsed.decimals) : Math.round(current)) + parsed.suffix;
                if (progress < 1) {
                    window.requestAnimationFrame(step);
                } else {
                    el.textContent = parsed.original;
                }
            }

            window.requestAnimationFrame(step);
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                observer.unobserve(el);
                const parsed = parseCounter(el.dataset.target || el.textContent);
                if (parsed) {
                    animateCounter(el, parsed);
                }
            });
        }, { threshold: 0.3 });

        els.forEach((el) => {
            if (parseCounter(el.textContent)) {
                el.dataset.target = el.textContent.trim();
                observer.observe(el);
            }
        });
    }

    /* ----------------------------------------------------------------------
       6. Contact Form (Unified with send-mail.php — no duplicate handler!)
       ---------------------------------------------------------------------- */
    function initContactForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;

        function validateField(field) {
            const isCheckbox = field.type === 'checkbox';
            const value = isCheckbox ? '' : field.value.trim();

            if (field.hasAttribute('required')) {
                if (isCheckbox && !field.checked) {
                    setFieldError(field, 'Please agree to the privacy consent before submitting.');
                    return false;
                }
                if (!isCheckbox && !value) {
                    setFieldError(field, 'This field is required.');
                    return false;
                }
            }

            if (field.name === 'email' && value && !isValidEmail(value)) {
                setFieldError(field, 'Please enter a valid email address.');
                return false;
            }

            if (field.name === 'phone' && value) {
                const digits = value.replace(/\D/g, '');
                if (digits.length < 7 || digits.length > 15) {
                    setFieldError(field, 'Please enter a valid phone number.');
                    return false;
                }
            }

            clearFieldError(field);
            return true;
        }

        form.querySelectorAll('input, select, textarea').forEach((field) => {
            field.addEventListener('blur', () => validateField(field));
            field.addEventListener('input', () => clearFieldError(field));
            field.addEventListener('change', () => clearFieldError(field));
        });

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            let valid = true;
            form.querySelectorAll('input, select, textarea').forEach((field) => {
                if (!validateField(field)) {
                    valid = false;
                }
            });

            if (!valid) {
                showFormAlert(
                    form,
                    'error',
                    'fas fa-circle-exclamation',
                    'Please review and correct the highlighted fields.'
                );
                return;
            }

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalHtml = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
            }

            try {
                const response = await fetch('send-mail.php', {
                    method: 'POST',
                    body: new FormData(form)
                });

                const contentType = response.headers.get('content-type') || '';
                let success = false;
                let message = '';

                if (contentType.includes('application/json')) {
                    const json = await response.json();
                    success = Boolean(response.ok && json.success);
                    message = json.message || '';
                } else {
                    const text = (await response.text()).trim();
                    success = response.ok && text === 'success';
                }

                if (success) {
                    showFormAlert(
                        form,
                        'success',
                        'fas fa-circle-check',
                        `<strong>Message sent.</strong> ${escapeHtml(message || 'Thank you for contacting TechMates. We will respond within 24 hours.')}`
                    );
                    form.reset();
                } else {
                    showFormAlert(
                        form,
                        'error',
                        'fas fa-circle-exclamation',
                        `<strong>Unable to send automatically.</strong> ${escapeHtml(message || 'Please email us directly at ')}<a href="mailto:contact@techmates.in">contact@techmates.in</a> or call <a href="tel:+919999088482">+91 99990 88482</a>.`
                    );
                }
            } catch (_err) {
                showFormAlert(
                    form,
                    'warning',
                    'fas fa-triangle-exclamation',
                    '<strong>Mail server unavailable.</strong> Please ensure the site is hosted with PHP enabled, or email us directly at <a href="mailto:contact@techmates.in">contact@techmates.in</a>.'
                );
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = originalHtml;
                }
            }
        });
    }

    /* ----------------------------------------------------------------------
       7. Newsletter Forms (Honest Status — no fake localhost request)
       ---------------------------------------------------------------------- */
    function initNewsletterForms() {
        document.querySelectorAll('.newsletter-form').forEach((form) => {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const input = form.querySelector('.newsletter-input');
                const email = input ? input.value.trim() : '';

                let status = form.querySelector('.newsletter-status');
                if (!status) {
                    status = document.createElement('p');
                    status.className = 'newsletter-status';
                    status.setAttribute('role', 'status');
                    form.appendChild(status);
                }

                if (!isValidEmail(email)) {
                    status.textContent = 'Please enter a valid email address.';
                    if (input) input.focus();
                    return;
                }

                status.innerHTML = 'Online newsletter sign-up is not yet connected. To receive updates, email <a href="mailto:contact@techmates.in?subject=Newsletter%20Updates" style="color:#BFDBFE;text-decoration:underline;">contact@techmates.in</a>.';
            });
        });
    }

    /* ----------------------------------------------------------------------
       8. Initialize All Modules
       ---------------------------------------------------------------------- */
    document.addEventListener('DOMContentLoaded', () => {
        initNavigation();
        initScrollChrome();
        initScrollReveal();
        initStatCounters();
        initContactForm();
        initNewsletterForms();
    });
})();
