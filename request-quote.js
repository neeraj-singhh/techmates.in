// Request Quote Page JavaScript - Form Validation and Submission

let quoteForm = null; // Global reference to form

document.addEventListener('DOMContentLoaded', function() {
    quoteForm = document.getElementById('quoteRequestForm');
    
    if (!quoteForm) {
        return; // Exit if form doesn't exist
    }
    
    const submitBtn = quoteForm.querySelector('.btn-submit-quote');
    
    // Form submission handler
    quoteForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate form
        if (validateQuoteForm()) {
            // Get form data
            const formData = new FormData(quoteForm);
            const data = {
                fullName: formData.get('fullName'),
                companyName: formData.get('companyName'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                serviceRequired: formData.get('serviceRequired'),
                estimatedBudget: formData.get('estimatedBudget'),
                projectTimeline: formData.get('projectTimeline'),
                projectDescription: formData.get('projectDescription'),
                privacyConsent: formData.get('privacyConsent')
            };
            
            // Show loading state
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            submitBtn.disabled = true;
            
            // Submit form
            submitQuoteRequest(data, submitBtn, originalText);
        }
    });
    
    // Real-time validation
    const formInputs = quoteForm.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            clearFieldError(this);
        });
    });
    
    // Phone number formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 0 && !value.startsWith('91')) {
                value = '91' + value;
            }
            if (value.length > 12) {
                value = value.substring(0, 12);
            }
            if (value.length > 2) {
                e.target.value = '+' + value.substring(0, 2) + ' ' + value.substring(2);
            } else if (value.length > 0) {
                e.target.value = '+' + value;
            }
        });
    }
});

// Validate entire form
function validateQuoteForm() {
    if (!quoteForm) {
        quoteForm = document.getElementById('quoteRequestForm');
    }
    
    if (!quoteForm) {
        return false;
    }
    
    const requiredFields = quoteForm.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Validate email format
    const emailField = document.getElementById('email');
    if (emailField && emailField.value && !isValidEmail(emailField.value)) {
        showFieldError(emailField, 'Please enter a valid email address');
        isValid = false;
    }
    
    // Validate phone format
    const phoneField = document.getElementById('phone');
    if (phoneField && phoneField.value && !isValidPhone(phoneField.value)) {
        showFieldError(phoneField, 'Please enter a valid phone number');
        isValid = false;
    }
    
    return isValid;
}

// Validate individual field
function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name || field.id;
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        const label = field.previousElementSibling?.textContent || fieldName;
        errorMessage = `${label.replace('*', '').trim()} is required`;
        isValid = false;
    }
    
    // Email validation
    if (fieldName === 'email' && value && !isValidEmail(value)) {
        errorMessage = 'Please enter a valid email address';
        isValid = false;
    }
    
    // Phone validation
    if (fieldName === 'phone' && value && !isValidPhone(value)) {
        errorMessage = 'Please enter a valid phone number (e.g., +91 99999 99999)';
        isValid = false;
    }
    
    // Name validation
    if (fieldName === 'fullName' && value && value.length < 2) {
        errorMessage = 'Name must be at least 2 characters';
        isValid = false;
    }
    
    // Project description validation
    if (fieldName === 'projectDescription' && value && value.length < 10) {
        errorMessage = 'Please provide more details about your project (at least 10 characters)';
        isValid = false;
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    } else {
        clearFieldError(field);
    }
    
    return isValid;
}

// Show field error
function showFieldError(field, message) {
    clearFieldError(field);
    
    field.classList.add('error');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

// Clear field error
function clearFieldError(field) {
    field.classList.remove('error');
    
    const errorMessage = field.parentNode.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation
function isValidPhone(phone) {
    // Allow formats like +91 99999 99999, +919999999999, 9999999999
    const phoneRegex = /^(\+91[\s]?)?[6-9]\d{9}$/;
    const cleaned = phone.replace(/\s/g, '');
    return phoneRegex.test(cleaned);
}

// Submit quote request
async function submitQuoteRequest(data, submitBtn, originalText) {
    try {
        // You can replace this with your actual API endpoint
        // const response = await fetch('http://localhost:3001/api/quote/request', {
        //     method: 'POST',
        //     headers: {
        //         'Content-Type': 'application/json',
        //     },
        //     body: JSON.stringify(data)
        // });
        
        // For now, simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Simulate success response
        // const result = await response.json();
        // if (result.success) {
            showSuccessMessage();
            if (quoteForm) {
                quoteForm.reset();
            }
        // } else {
        //     showErrorMessage(result.message || 'Failed to submit quote request. Please try again.');
        // }
    } catch (error) {
        console.error('Quote request submission error:', error);
        showErrorMessage('Network error. Please check your connection and try again.');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Show success message
function showSuccessMessage() {
    if (!quoteForm) {
        quoteForm = document.getElementById('quoteRequestForm');
    }
    
    if (!quoteForm) {
        return;
    }
    
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <div>
            <strong>Thank you!</strong> Your quote request has been submitted successfully.
            <p style="margin-top: 0.5rem; font-size: 0.9rem;">Our team will review your requirements and get back to you within 24 hours with a customized quote.</p>
        </div>
    `;
    
    quoteForm.insertBefore(successDiv, quoteForm.firstChild);
    
    // Scroll to success message
    successDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Remove success message after 8 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 8000);
}

// Show error message
function showErrorMessage(message) {
    if (!quoteForm) {
        quoteForm = document.getElementById('quoteRequestForm');
    }
    
    if (!quoteForm) {
        return;
    }
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.style.marginBottom = '1rem';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <strong>Error:</strong> ${message}
    `;
    
    quoteForm.insertBefore(errorDiv, quoteForm.firstChild);
    
    // Scroll to error message
    errorDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Remove error message after 5 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}
