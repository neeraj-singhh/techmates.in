/**
 * TechMates Consulting — Request a Quote Form (TechMates 2.0)
 * Validation for domestic & international phone numbers, accessible inline alerts.
 * Submits cleanly via send-mail.php when hosted on PHP, and never fakes success.
 */

document.addEventListener('DOMContentLoaded', () => {
    const quoteForm = document.getElementById('quoteRequestForm');
    if (!quoteForm) return;

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    }

    function isValidPhone(phone) {
        const digits = phone.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function showAlert(type, iconClass, htmlContent) {
        const existing = quoteForm.querySelector('.form-alert');
        if (existing) existing.remove();
        const alert = document.createElement('div');
        alert.className = `form-alert form-alert--${type}`;
        alert.setAttribute('role', type === 'error' ? 'alert' : 'status');
        alert.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i><div>${htmlContent}</div>`;
        quoteForm.insertBefore(alert, quoteForm.firstChild);
        alert.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
    }

    function setError(field, message) {
        clearError(field);
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        const err = document.createElement('div');
        err.className = 'field-error';
        err.textContent = message;
        const container = field.closest('.form-group') || field.parentElement;
        container.appendChild(err);
    }

    function clearError(field) {
        field.classList.remove('error');
        field.removeAttribute('aria-invalid');
        const container = field.closest('.form-group') || field.parentElement;
        const err = container && container.querySelector('.field-error');
        if (err) err.remove();
    }

    function validateField(field) {
        const isCheckbox = field.type === 'checkbox';
        const value = isCheckbox ? '' : field.value.trim();

        if (field.hasAttribute('required')) {
            if (isCheckbox && !field.checked) {
                setError(field, 'Please agree to the privacy consent before submitting.');
                return false;
            }
            if (!isCheckbox && !value) {
                setError(field, 'This field is required.');
                return false;
            }
        }

        if (field.name === 'fullName' && value && value.length < 2) {
            setError(field, 'Please enter your full name.');
            return false;
        }

        if (field.name === 'email' && value && !isValidEmail(value)) {
            setError(field, 'Please enter a valid email address.');
            return false;
        }

        if (field.name === 'phone' && value && !isValidPhone(value)) {
            setError(field, 'Please enter a valid phone number (7–15 digits).');
            return false;
        }

        if (field.name === 'projectDescription' && value && value.length < 15) {
            setError(field, 'Please share a brief description of at least 15 characters.');
            return false;
        }

        clearError(field);
        return true;
    }

    quoteForm.querySelectorAll('input, select, textarea').forEach((field) => {
        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => clearError(field));
        field.addEventListener('change', () => clearError(field));
    });

    quoteForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        let valid = true;
        quoteForm.querySelectorAll('input, select, textarea').forEach((field) => {
            if (!validateField(field)) valid = false;
        });

        if (!valid) {
            showAlert(
                'error',
                'fas fa-circle-exclamation',
                'Please review and correct the highlighted fields.'
            );
            return;
        }

        const fullName = document.getElementById('fullName').value.trim();
        const nameParts = fullName.split(/\s+/);
        const firstName = nameParts[0] || fullName;
        const lastName = nameParts.slice(1).join(' ') || '-';
        const company = document.getElementById('companyName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const service = document.getElementById('serviceRequired').value;
        const budget = document.getElementById('estimatedBudget').value;
        const timeline = document.getElementById('projectTimeline').value;
        const description = document.getElementById('projectDescription').value.trim();

        const combinedMessage = [
            '[QUOTE REQUEST]',
            budget ? `Estimated Budget: ${budget}` : 'Estimated Budget: Not specified',
            timeline ? `Project Timeline: ${timeline}` : 'Project Timeline: Not specified',
            '',
            description
        ].join('\n');

        const payload = new FormData();
        payload.append('firstName', firstName);
        payload.append('lastName', lastName);
        payload.append('email', email);
        payload.append('phone', phone);
        payload.append('company', company);
        payload.append('service', service || 'Quote Request');
        payload.append('message', combinedMessage);

        const mailtoSubject = encodeURIComponent(`Quote Request: ${service || 'IT Consulting'} — ${fullName}`);
        const mailtoBody = encodeURIComponent(
            `Name: ${fullName}\nCompany: ${company || 'N/A'}\nEmail: ${email}\nPhone: ${phone}\nService: ${service || 'N/A'}\nBudget: ${budget || 'N/A'}\nTimeline: ${timeline || 'N/A'}\n\nRequirements:\n${description}`
        );
        const mailtoHref = `mailto:contact@techmates.in?subject=${mailtoSubject}&body=${mailtoBody}`;

        const submitBtn = quoteForm.querySelector('button[type="submit"]');
        const originalHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Sending...';
        }

        try {
            const response = await fetch('send-mail.php', {
                method: 'POST',
                body: payload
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
                showAlert(
                    'success',
                    'fas fa-circle-check',
                    `<strong>Quote request received.</strong> ${escapeHtml(message || 'Our team will review your requirements and respond within 24 hours.')}`
                );
                quoteForm.reset();
            } else {
                showAlert(
                    'warning',
                    'fas fa-triangle-exclamation',
                    `<strong>Unable to send automatically.</strong> Your quote request was <em>not</em> submitted. Please send it via email: <a href="${mailtoHref}">Open pre-filled email to contact@techmates.in</a>.`
                );
            }
        } catch (_err) {
            showAlert(
                'warning',
                'fas fa-triangle-exclamation',
                `<strong>Mail server unavailable.</strong> Please ensure the site is hosted with PHP enabled, or email your quote details directly: <a href="${mailtoHref}">Open pre-filled email to contact@techmates.in</a>.`
            );
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalHtml;
            }
        }
    });
});
