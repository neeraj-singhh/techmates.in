// Enhanced Mobile Navigation Toggle
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');
const body = document.body;

hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    if (navMenu.classList.contains('active')) {
        body.style.overflow = 'hidden';
    } else {
        body.style.overflow = '';
    }
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        body.style.overflow = '';
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    // Only close menu if it's active and click is outside navigation
    if (navMenu.classList.contains('active')) {
        if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
            body.style.overflow = '';
        }
    }
});

// Enhanced Header scroll effect with throttling
const header = document.getElementById('header');
let ticking = false;

function updateHeader() {
    const scrollY = window.scrollY;
    
    if (scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    
    ticking = false;
}

window.addEventListener('scroll', () => {
    if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
    }
});

// Enhanced smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        
        if (target) {
            const headerHeight = header.offsetHeight;
            const targetPosition = target.offsetTop - headerHeight - 20;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Add loading animation for better UX
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    initPartnerSliders();
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', () => {
    const animateElements = document.querySelectorAll('.service-card, .testimonial-card, .case-study-card, .partner-logo, .stat-item, .trust-badge');
    animateElements.forEach(el => observer.observe(el));
    
    initPartnerSliders();
});

// Mobile partner sliders (auto-scroll with touch support)
function initPartnerSliders() {
    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const sliders = document.querySelectorAll('.partner-logos');
    
    sliders.forEach((slider) => {
        // Clean up existing interval if re-running on resize
        if (slider.dataset.sliderTimer) {
            clearInterval(Number(slider.dataset.sliderTimer));
            delete slider.dataset.sliderTimer;
        }
        
        if (!isMobile) return;
        
        const cards = Array.from(slider.children);
        if (cards.length <= 1) return;
        
        let isPaused = false;
        let autoScrollId;
        
        const getStep = () => {
            const first = cards[0];
            if (!first) return slider.clientWidth * 0.6;
            const style = getComputedStyle(first);
            const gap = parseFloat(getComputedStyle(slider).gap || '0');
            const width = first.getBoundingClientRect().width + gap;
            return width || slider.clientWidth * 0.6;
        };
        
        const autoScroll = () => {
            if (isPaused) return;
            const step = getStep();
            const maxScroll = slider.scrollWidth - slider.clientWidth;
            const next = slider.scrollLeft + step;
            slider.scrollTo({
                left: next >= maxScroll ? 0 : next,
                behavior: 'smooth'
            });
        };
        
        autoScrollId = window.setInterval(autoScroll, 4000);
        slider.dataset.sliderTimer = String(autoScrollId);
        
        const pause = () => { isPaused = true; };
        const resume = () => { isPaused = false; };
        
        slider.addEventListener('pointerdown', pause);
        slider.addEventListener('pointerup', resume);
        slider.addEventListener('pointerleave', resume);
        slider.addEventListener('touchstart', pause, { passive: true });
        slider.addEventListener('touchend', resume, { passive: true });
    });
}

// Re-init sliders on resize to toggle behavior
window.addEventListener('resize', debounce(initPartnerSliders, 200));

function debounce(fn, delay = 150) {
    let t;
    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), delay);
    };
}

// Contact Form Validation and Submission
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        
        // Validate form
        if (validateContactForm()) {
            // Show loading state
            const submitBtn = contactForm.querySelector('.btn-submit');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            
            // Submit to backend API
            submitContactForm(data, submitBtn, originalText);
        }
    });
    
    // Real-time validation
    const inputs = contactForm.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            validateField(input);
        });
        
        input.addEventListener('input', () => {
            clearFieldError(input);
        });
    });
}

function validateContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) {
        return false;
    }
    
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    const fieldName = field.name;
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        errorMessage = `${getFieldLabel(fieldName)} is required`;
        isValid = false;
    }
    
    // Email validation
    if (fieldName === 'email' && value && !isValidEmail(value)) {
        errorMessage = 'Please enter a valid email address';
        isValid = false;
    }
    
    // Phone validation
    if (fieldName === 'phone' && value && !isValidPhone(value)) {
        errorMessage = 'Please enter a valid phone number';
        isValid = false;
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    } else {
        clearFieldError(field);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    clearFieldError(field);
    
    field.classList.add('error');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.classList.remove('error');
    
    const errorMessage = field.parentNode.querySelector('.error-message');
    if (errorMessage) {
        errorMessage.remove();
    }
}

function getFieldLabel(fieldName) {
    const labels = {
        'name': 'Name',
        'email': 'Email',
        'phone': 'Phone',
        'company': 'Company',
        'service': 'Service',
        'budget': 'Budget',
        'timeline': 'Timeline',
        'message': 'Message'
    };
    
    return labels[fieldName] || fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Submit contact form to backend API
async function submitContactForm(data, submitBtn, originalText) {
    try {
        const response = await fetch('http://localhost:3001/api/contact/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showSuccessMessage();
            contactForm.reset();
        } else {
            showErrorMessage(result.message || 'Failed to send message. Please try again.');
        }
    } catch (error) {
        console.error('Contact form submission error:', error);
        showErrorMessage('Network error. Please check your connection and try again.');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

function showSuccessMessage() {
    const form = document.getElementById('contactForm');
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <strong>Thank you!</strong> Your message has been sent successfully. We'll get back to you within 24 hours.
    `;
    
    form.insertBefore(successDiv, form.firstChild);
    
    // Remove success message after 5 seconds
    setTimeout(() => {
        successDiv.remove();
    }, 5000);
}

function showErrorMessage(message) {
    const form = document.getElementById('contactForm');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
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

// Newsletter form handling
const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
    newsletterForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = this.querySelector('.newsletter-input').value;
        const btn = this.querySelector('.newsletter-btn');
        
        if (isValidEmail(email)) {
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            btn.disabled = true;
            
            try {
                const response = await fetch('http://localhost:3001/api/newsletter/subscribe', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    btn.innerHTML = '<i class="fas fa-check"></i>';
                    this.querySelector('.newsletter-input').value = '';
                    
                    setTimeout(() => {
                        btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
                        btn.disabled = false;
                    }, 2000);
                } else {
                    btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
                    setTimeout(() => {
                        btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
                        btn.disabled = false;
                    }, 2000);
                }
            } catch (error) {
                console.error('Newsletter subscription error:', error);
                btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
                setTimeout(() => {
                    btn.innerHTML = '<i class="fas fa-paper-plane"></i>';
                    btn.disabled = false;
                }, 2000);
            }
        }
    });
}

// Add CSS for scroll-to-top button
const style = document.createElement('style');
style.textContent = `
    .scroll-to-top {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        width: 50px;
        height: 50px;
        background: var(--accent-color);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        z-index: 1000;
        box-shadow: var(--shadow-medium);
    }
    
    .scroll-to-top.show {
        opacity: 1;
        visibility: visible;
    }
    
    .scroll-to-top:hover {
        background: var(--accent-hover);
        transform: translateY(-2px);
        box-shadow: var(--shadow-heavy);
    }
    
    .animate-in {
        animation: fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
    
    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(30px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    .loaded {
        opacity: 1;
    }
    
    body {
        opacity: 0;
        transition: opacity 0.3s ease;
    }
`;
document.head.appendChild(style);

// Hero Parallax Animation & Overlay Effect on Scroll - DISABLED
// Removed translateY transform from hero background
// (function() {
//     // Helper for lerp (for smooth parallax)
//     function lerp(a, b, n) {
//       return (1 - n) * a + n * b;
//     }

//     const heroOverlay = document.querySelector('.hero-overlay');
//     const heroSection = document.querySelector('.hero');
//     const heroBg = document.querySelector('.hero-background');
//     let lastScroll = window.scrollY;
//     let tickingHero = false;
//     let heroBgY = 0;

//     function animateHero() {
//       const scrollY = window.scrollY;
//       // Only keep hero background parallax (no overlay motion)
//       if (heroBg) {
//         let bgShift = (scrollY * 0.18);
//         heroBgY = lerp(heroBgY, bgShift, 0.14);
//         heroBg.style.transform = `translateY(-${heroBgY}px)`;
//       }
//       tickingHero = false;
//     }

//     function requestHeroAnim() {
//       if (!tickingHero) {
//         requestAnimationFrame(animateHero);
//         tickingHero = true;
//       }
//     }
//     window.addEventListener('scroll', requestHeroAnim);
//     // On load, trigger once
//     requestHeroAnim();
// })();

// Reset hero background transform to ensure no translateY is applied
document.addEventListener('DOMContentLoaded', () => {
    const heroBg = document.querySelector('.hero-background');
    if (heroBg) {
        heroBg.style.transform = 'none';
    }
    
    // Animate hero overlay sliding in from the right on page load
    const heroOverlay = document.querySelector('.hero-overlay');
    if (heroOverlay) {
        // Small delay to ensure smooth animation start
        setTimeout(() => {
            heroOverlay.classList.add('loaded');
        }, 100);
    }
});

// Animated Stat Counters Globally (hero, summary, partners, testimonials, about stats, etc)
(function() {
  // Helper to extract number + suffix
  function parseNumber(text) {
    // match starting number, optional decimal, then keep the rest as suffix
    const m = /^([\d,.]+)([\w\s+%\/.-]*)$/i.exec(text.trim());
    return m ? { num: m[1].replace(/,/g,''), suff: m[2] } : null;
  }
  // Elements to target
  const numberSelectors = ['.stat-number', '.result-number'];
  const allNumberEls = Array.from(document.querySelectorAll(numberSelectors.join(',')));
  // Only animate when visible & once
  const pending = new Set(allNumberEls);
  function isVisible(el) {
    const rect = el.getBoundingClientRect();
    return (rect.top < window.innerHeight && rect.bottom > 0);
  }
  function shouldAnimate(text) {
    // skip if not a number (no leading digit), or is word
    // skip words like 'Zero', 'Excellent', 'Available', etc
    text = text.trim();
    if (/^[A-Za-z]/.test(text)) return false;
    if (/Zero|Excellent|Available|Satisfaction|Support|Rating/i.test(text)) return false;
    if (/\d/.test(text)) return true;
    return false;
  }
  function animateNumber(el) {
    const parsed = parseNumber(el.textContent);
    if (!parsed) return false;
    let { num, suff } = parsed;
    let isFloat = String(num).includes('.') || (num && parseFloat(num) !== parseInt(num));
    let end = parseFloat(num);
    let decimals = isFloat ? 1 : 0;
    let duration = end > 1000 ? 1600 : 1000;
    let start = 0;
    let startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      let progress = Math.min((ts - startTime) / duration, 1);
      let current = start + (end - start) * progress;
      let val = isFloat ? current.toFixed(1) : Math.floor(current);
      // for K, M, +, %, /7, etc, just append suffix as in original. Never change.
      el.textContent = val + suff;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = num + suff;
    }
    requestAnimationFrame(step);
    return true;
  }
  function tryToAnimateAll() {
    pending.forEach(el => {
      if (isVisible(el) && shouldAnimate(el.textContent)) {
        if (animateNumber(el)) {
          pending.delete(el);
        } else {
          // skip further attempts if not animatable
          pending.delete(el);
        }
      }
    });
  }
  window.addEventListener('scroll', tryToAnimateAll);
  window.addEventListener('DOMContentLoaded', tryToAnimateAll);
})();

// Prevent right-click context menu for all images & discourage content copying
document.addEventListener('contextmenu', function(e) {
  if (e.target.tagName === 'IMG' || e.target.closest('img')) {
    e.preventDefault();
  }
  if (window.getSelection && window.getSelection().type === 'Range') {
    e.preventDefault();
  }
});
// Reinforce smooth scroll
window.addEventListener('DOMContentLoaded', function(){
  document.documentElement.style.scrollBehavior = 'smooth';
  document.body.style.scrollBehavior = 'smooth';
});