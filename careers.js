/**
 * TechMates Consulting — Careers Application Modal (TechMates 2.0)
 * Accessible dialog management, validation, and honest backend handling.
 * Does NOT fabricate submission success when no backend endpoint is live.
 */

document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('applicationModal');
    const applyButtons = document.querySelectorAll('.btn-apply');
    const closeButton = document.getElementById('modalClose');
    const form = document.getElementById('applicationForm');
    const positionInput = document.getElementById('applicantPosition');
    const nameInput = document.getElementById('applicantName');

    if (!modal || !form || !positionInput) return;

    let lastFocusedTrigger = null;

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    }

    function clearAlert() {
        const alert = form.querySelector('.form-alert');
        if (alert) alert.remove();
    }

    function showAlert(type, iconClass, htmlContent) {
        clearAlert();
        const alert = document.createElement('div');
        alert.className = `form-alert form-alert--${type}`;
        alert.setAttribute('role', type === 'error' ? 'alert' : 'status');
        alert.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i><div>${htmlContent}</div>`;
        form.insertBefore(alert, form.firstChild);
    }

    function setError(field, message) {
        clearError(field);
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        const err = document.createElement('div');
        err.className = 'field-error';
        err.textContent = message;
        field.parentElement.appendChild(err);
    }

    function clearError(field) {
        field.classList.remove('error');
        field.removeAttribute('aria-invalid');
        const err = field.parentElement && field.parentElement.querySelector('.field-error');
        if (err) err.remove();
    }

    function openModal(position, trigger) {
        lastFocusedTrigger = trigger || null;
        clearAlert();
        form.querySelectorAll('input, textarea').forEach(clearError);
        positionInput.value = position;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        if (nameInput) {
            window.setTimeout(() => nameInput.focus(), 40);
        }
    }

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        clearAlert();
        form.reset();
        form.querySelectorAll('input, textarea').forEach(clearError);
        if (lastFocusedTrigger) {
            lastFocusedTrigger.focus();
            lastFocusedTrigger = null;
        }
    }

    applyButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const position = button.getAttribute('data-position') || 'Open Position';
            openModal(position, button);
        });
    });

    if (closeButton) {
        closeButton.addEventListener('click', closeModal);
    }

    modal.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay')) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    function validateForm() {
        let valid = true;
        const nameField = document.getElementById('applicantName');
        const emailField = document.getElementById('applicantEmail');

        if (!nameField.value.trim() || nameField.value.trim().length < 2) {
            setError(nameField, 'Please enter your full name.');
            valid = false;
        } else {
            clearError(nameField);
        }

        if (!emailField.value.trim() || !isValidEmail(emailField.value)) {
            setError(emailField, 'Please enter a valid email address.');
            valid = false;
        } else {
            clearError(emailField);
        }

        if (!positionInput.value.trim()) {
            setError(positionInput, 'Position is required.');
            valid = false;
        } else {
            clearError(positionInput);
        }

        return valid;
    }

    form.querySelectorAll('input, textarea').forEach((field) => {
        field.addEventListener('input', () => clearError(field));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        const name = document.getElementById('applicantName').value.trim();
        const email = document.getElementById('applicantEmail').value.trim();
        const position = positionInput.value.trim();
        const message = document.getElementById('applicantMessage').value.trim();

        const subject = encodeURIComponent(`Job Application: ${position} — ${name}`);
        const body = encodeURIComponent(
            `Position: ${position}\nName: ${name}\nEmail: ${email}\n\nCover Message:\n${message || '(No message provided)'}`
        );
        const mailtoHref = `mailto:contact@techmates.in?subject=${subject}&body=${body}`;

        // Honest disclosure: no careers backend endpoint is currently configured in this repository.
        showAlert(
            'info',
            'fas fa-circle-info',
            `<strong>Online submission is not yet connected to a backend.</strong> Your application has <em>not</em> been automatically submitted. Please send it directly via email:<br><a href="${mailtoHref}">Open pre-filled application email to contact@techmates.in</a>`
        );
    });
});
