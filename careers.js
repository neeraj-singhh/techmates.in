// Careers Page JavaScript - Modal Functionality

document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('applicationModal');
    const applyButtons = document.querySelectorAll('.btn-apply');
    const closeButton = document.getElementById('modalClose');
    const form = document.getElementById('applicationForm');
    const positionInput = document.getElementById('applicantPosition');

    // Open modal when Apply Now button is clicked
    applyButtons.forEach(button => {
        button.addEventListener('click', function() {
            const position = this.getAttribute('data-position');
            positionInput.value = position;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevent background scrolling
        });
    });

    // Close modal when close button is clicked
    if (closeButton) {
        closeButton.addEventListener('click', closeModal);
    }

    // Close modal when clicking outside (on overlay)
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target.classList.contains('modal-overlay')) {
                closeModal();
            }
        });
    }

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // Close modal function
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = ''; // Restore scrolling
        form.reset(); // Reset form when closing
    }

    // Form submission
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            // Get form data
            const formData = new FormData(form);
            const data = {
                name: formData.get('name'),
                email: formData.get('email'),
                position: formData.get('position'),
                message: formData.get('message')
            };

            // Validate form
            if (validateApplicationForm(data)) {
                // Show loading state
                const submitBtn = form.querySelector('.btn-submit');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Submitting...';
                submitBtn.disabled = true;

                // Submit application (you can integrate with your backend API here)
                submitApplication(data, submitBtn, originalText);
            }
        });
    }

    // Validate application form
    function validateApplicationForm(data) {
        let isValid = true;

        // Validate name
        if (!data.name || data.name.trim().length < 2) {
            showFieldError('applicantName', 'Please enter your full name');
            isValid = false;
        } else {
            clearFieldError('applicantName');
        }

        // Validate email
        if (!data.email || !isValidEmail(data.email)) {
            showFieldError('applicantEmail', 'Please enter a valid email address');
            isValid = false;
        } else {
            clearFieldError('applicantEmail');
        }

        // Validate position
        if (!data.position || data.position.trim().length === 0) {
            showFieldError('applicantPosition', 'Position is required');
            isValid = false;
        } else {
            clearFieldError('applicantPosition');
        }

        return isValid;
    }

    // Email validation
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Show field error
    function showFieldError(fieldId, message) {
        const field = document.getElementById(fieldId);
        if (field) {
            clearFieldError(fieldId);
            field.classList.add('error');
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = message;
            field.parentNode.appendChild(errorDiv);
        }
    }

    // Clear field error
    function clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.classList.remove('error');
            const errorMessage = field.parentNode.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.remove();
            }
        }
    }

    // Submit application (integrate with your backend API)
    async function submitApplication(data, submitBtn, originalText) {
        try {
            // You can replace this with your actual API endpoint
            // const response = await fetch('http://localhost:3001/api/careers/apply', {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json',
            //     },
            //     body: JSON.stringify(data)
            // });
            
            // For now, simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Simulate success response
            // const result = await response.json();
            // if (result.success) {
                showSuccessMessage();
                form.reset();
                setTimeout(() => {
                    closeModal();
                }, 2000);
            // } else {
            //     showErrorMessage(result.message || 'Failed to submit application. Please try again.');
            // }
        } catch (error) {
            console.error('Application submission error:', error);
            showErrorMessage('Network error. Please check your connection and try again.');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }

    // Show success message
    function showSuccessMessage() {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <strong>Thank you!</strong> Your application has been submitted successfully. We'll review it and get back to you soon.
        `;
        
        form.insertBefore(successDiv, form.firstChild);
        
        // Remove success message after 5 seconds
        setTimeout(() => {
            successDiv.remove();
        }, 5000);
    }

    // Show error message
    function showErrorMessage(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.marginBottom = '1rem';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <strong>Error:</strong> ${message}
        `;
        
        form.insertBefore(errorDiv, form.firstChild);
        
        // Remove error message after 5 seconds
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Real-time validation on input
    const formInputs = form.querySelectorAll('input, textarea');
    formInputs.forEach(input => {
        input.addEventListener('blur', function() {
            const fieldName = this.name;
            const value = this.value.trim();
            
            if (fieldName === 'name' && value.length < 2) {
                showFieldError(this.id, 'Name must be at least 2 characters');
            } else if (fieldName === 'email' && value && !isValidEmail(value)) {
                showFieldError(this.id, 'Please enter a valid email address');
            } else {
                clearFieldError(this.id);
            }
        });

        input.addEventListener('input', function() {
            clearFieldError(this.id);
        });
    });
});
