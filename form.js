// Forms Handler - Lead Generation & CRM Integration
(function() {
    'use strict';
    
    // Configuration
    const FORM_CONFIG = {
        API_ENDPOINT: '/api/submit-lead', // Your actual endpoint
        CRM_ENDPOINT: '/api/crm-integration',
        EMAIL_ENDPOINT: '/api/send-email',
        SUCCESS_MESSAGE_DURATION: 5000
    };
    
    // **NEW** Service Options for dynamic dropdowns
    const SERVICE_OPTIONS = {
        infrastructure: [
            { value: 'highway', text: 'Highway/Road Construction' },
            { value: 'bridge', text: 'Bridge & Flyover Engineering' },
            { value: 'water', text: 'Water Treatment & Projects' },
            { value: 'urban', text: 'Urban Development' },
            { value: 'building', text: 'Building Construction' }
        ],
        real_estate: [
            { value: 'luxury_residential', text: 'Luxury Residential (Buy/Sell)' },
            { value:li: 'commercial', text: 'Commercial Property (Lease/Buy)' },
            { value: 'land', text: 'Land Acquisition' },
            { value: 'consultation', text: 'Property Consultation' }
        ]
    };
    
    // Initialize all forms
    function initForms() {
        initLeadForm(document.getElementById('leadForm'));
        initLeadForm(document.getElementById('contactPageForm')); // Initialize contact page form
        initExitIntentForm();
        initQuickQuoteForm();
        initCostCalculator();
    }
    
    // Main Lead Form Logic
    function initLeadForm(form) {
        if (!form) return;
        
        const interestTypeSelect = form.querySelector('[name="interestType"]');
        const projectTypeSelect = form.querySelector('[name="projectType"]');
        
        // **NEW** Add dynamic dropdown logic
        if (interestTypeSelect && projectTypeSelect) {
            interestTypeSelect.addEventListener('change', function() {
                updateServiceDropdown(this.value, projectTypeSelect);
            });
        }
        
        // Set hidden fields
        setFormMetadata(form);
        
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            if (!validateForm(this)) return;
            
            const submitBtn = this.querySelector('.btn-submit');
            const btnText = submitBtn.querySelector('.btn-text');
            const btnLoader = submitBtn.querySelector('.btn-loader');
            
            submitBtn.disabled = true;
            btnText.hidden = true;
            btnLoader.hidden = false;
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            try {
                const result = await submitLead(data);
                
                if (result.success) {
                    showFormSuccess(form, result.referenceNumber);
                    this.reset();
                    if (projectTypeSelect) {
                        // Reset dropdown back to default
                        updateServiceDropdown('', projectTypeSelect);
                    }
                    trackConversion('lead_form', data.interestType, data.projectType);
                    window.showNotification('Thank you! We\'ll contact you within 24 hours.', 'success');
                } else {
                    throw new Error(result.message || 'Submission failed');
                }
                
            } catch (error) {
                console.error('Form submission error:', error);
                window.showNotification('Something went wrong. Please try again or call us.', 'error');
                gtag('event', 'form_error', { 'form_id': form.id, 'error_message': error.message });
            } finally {
                submitBtn.disabled = false;
                btnText.hidden = false;
                btnLoader.hidden = true;
            }
        });
        
        setupRealtimeValidation(form);
    }
    
    // **NEW** Function to update service dropdown
    function updateServiceDropdown(interest, serviceSelect) {
        if (!serviceSelect) return;
        
        // Clear existing options
        serviceSelect.innerHTML = '<option value="">Select service type</option>';
        
        let options = [];
        if (interest === 'infrastructure') {
            options = SERVICE_OPTIONS.infrastructure;
            serviceSelect.disabled = false;
        } else if (interest === 'real_estate') {
            options = SERVICE_OPTIONS.real_estate;
            serviceSelect.disabled = false;
        } else {
            serviceSelect.disabled = true; // Disable if no main interest is selected
            return;
        }
        
        // Populate new options
        options.forEach(opt => {
            const optionEl = document.createElement('option');
            optionEl.value = opt.value;
            optionEl.textContent = opt.text;
            serviceSelect.appendChild(optionEl);
        });
        
        // Add "Other"
        const otherEl = document.createElement('option');
        otherEl.value = 'other';
        otherEl.textContent = 'Other';
        serviceSelect.appendChild(otherEl);
    }
    
    // Exit Intent Form
    function initExitIntentForm() {
        // (Function remains largely the same, but ensure 'interest' field is captured)
        const form = document.getElementById('exitIntentForm');
        if (!form) return;
        
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            try {
                const result = await submitLead(data);
                if (result.success) {
                    document.getElementById('exitIntentModal').hidden = true;
                    document.body.style.overflow = '';
                    window.showNotification('Thank you! We\'ll be in touch soon.', 'success');
                    trackConversion('exit_intent', data.interest, '');
                }
            } catch (error) {
                window.showNotification('Please try again or call us.', 'error');
            }
        });
    }

    // Quick Quote Form
    function initQuickQuoteForm() {
        // (Function remains largely the same, ensure 'interestType' is captured)
        const form = document.getElementById('quickQuoteForm');
        if (!form) return;
        
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            try {
                const result = await submitLead(data);
                if (result.success) {
                    document.getElementById('quickQuoteModal').hidden = true;
                    document.body.style.overflow = '';
                    window.showNotification('Quote request received! We\'ll respond soon.', 'success');
                    trackConversion('quick_quote', data.interestType, '');
                }
            } catch (error) {
                window.showNotification('Please try again.', 'error');
            }
        });
    }

    // Submit Lead Function
    async function submitLead(data) {
        data.timestamp = new Date().toISOString();
        data.userAgent = navigator.userAgent;
        
        try {
            const response = await fetch(FORM_CONFIG.API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            
            const result = await response.json();
            sendToCRM(data); // Send to CRM
            sendEmailNotification(data); // Send email
            return result;
            
        } catch (error) {
            console.error('API submission failed:', error);
            return await sendEmailFallback(data); // Fallback
        }
    }
    
    // Send to CRM
    async function sendToCRM(data) {
        try {
            await fetch(FORM_CONFIG.CRM_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    lead_source: 'Website',
                    first_name: data.firstName || data.name?.split(' ')[0],
                    last_name: data.lastName || data.name?.split(' ')[1] || '',
                    email: data.email,
                    phone: data.phone,
                    company: data.company,
                    interest_type: data.interestType || data.interest, // **NEW**
                    project_type: data.projectType,
                    location: data.projectLocation || data.location,
                    message: data.message || data.details,
                    utm_source: data.utm_source,
                    utm_medium: data.utm_medium,
                    utm_campaign: data.utm_campaign
                })
            });
        } catch (error) {
            console.error('CRM integration failed:', error);
        }
    }
    
    // Send Email Notification
    async function sendEmailNotification(data) {
        // **NEW** Determine subject line
        let subjectInterest = data.interestType === 'real_estate' ? 'Real Estate' : 'Infrastructure';
        if (!data.interestType && data.interest) {
             subjectInterest = data.interest; // From exit/quote modals
        }

        try {
            await fetch(FORM_CONFIG.EMAIL_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: 'info@rayvaanahrealtors.com',
                    subject: `New ${subjectInterest} Lead: ${data.projectType || data.name || ''}`,
                    body: formatEmailBody(data)
                })
            });
        } catch (error) {
            console.error('Email notification failed:', error);
        }
    }
    
    // Format Email Body
    function formatEmailBody(data) {
        return `
New Lead Submission from Website

Interest: ${data.interestType || data.interest || 'N/A'}
Service: ${data.projectType || 'N/A'}
Name: ${data.firstName || ''} ${data.lastName || data.name || ''}
Email: ${data.email}
Phone: ${data.phone}
Company: ${data.company || 'N/A'}
Location: ${data.projectLocation || data.location || 'N/A'}
Message: ${data.message || data.details || 'N/A'}

Source: ${data.source}
Page: ${data.page}
UTM Source: ${data.utm_source || 'N/A'}

Submitted: ${data.timestamp}
        `.trim();
    }
    
    // (Email Fallback function remains the same)
    async function sendEmailFallback(data) {
        // ... (implementation from previous file)
        return { success: true, referenceNumber: generateReferenceNumber() };
    }
    
    // (Validation functions: validateForm, setupRealtimeValidation, showFieldError, clearFieldError, isValidEmail, isValidPhone remain the same)
    
    // Form Validation (no changes needed)
    function validateForm(form) {
        let isValid = true;
        const inputs = form.querySelectorAll('[required]');
        
        inputs.forEach(input => {
            const errorMsg = input.parentElement.querySelector('.error-message');
            
            if (!input.value.trim()) {
                showFieldError(input, errorMsg, 'This field is required');
                isValid = false;
            } else if (input.type === 'email' && !isValidEmail(input.value)) {
                showFieldError(input, errorMsg, 'Please enter a valid email');
                isValid = false;
            } else if (input.type === 'tel' && !isValidPhone(input.value)) {
                showFieldError(input, errorMsg, 'Please enter a valid 10-digit phone number');
                isValid = false;
            } else {
                clearFieldError(input, errorMsg);
            }
        });
        
        return isValid;
    }
    
    // Real-time Validation (no changes needed)
    function setupRealtimeValidation(form) {
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                const errorMsg = this.parentElement.querySelector('.error-message');
                
                if (this.hasAttribute('required') && !this.value.trim()) {
                    showFieldError(this, errorMsg, 'This field is required');
                } else if (this.type === 'email' && this.value && !isValidEmail(this.value)) {
                    showFieldError(this, errorMsg, 'Please enter a valid email');
                } else if (this.type === 'tel' && this.value && !isValidPhone(this.value)) {
                    showFieldError(this, errorMsg, 'Please enter a valid 10-digit phone number');
                } else {
                    clearFieldError(this, errorMsg);
                }
            });
            
            input.addEventListener('input', function() {
                const errorMsg = this.parentElement.querySelector('.error-message');
                if (errorMsg && !errorMsg.hidden) {
                    clearFieldError(this, errorMsg);
                }
            });
        });
    }
    
    // Field Error/Clear functions (no changes)
    function showFieldError(input, errorMsg, message) {
        input.classList.add('error');
        input.setAttribute('aria-invalid', 'true');
        if (errorMsg) {
            errorMsg.textContent = message;
            errorMsg.hidden = false;
        }
    }
    function clearFieldError(input, errorMsg) {
        input.classList.remove('error');
        input.removeAttribute('aria-invalid');
        if (errorMsg) {
            errorMsg.hidden = true;
        }
    }
    
    // Validation Helpers (no changes)
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
    function isValidPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        return cleaned.length === 10;
    }
    
    // Set Form Metadata
    function setFormMetadata(form) {
        if (form.querySelector('[name="page"]')) {
            form.querySelector('[name="page"]').value = window.location.href;
        }
        if (form.querySelector('[name="utm_source"]')) {
            form.querySelector('[name="utm_source"]').value = window.getUrlParameter('utm_source') || '';
        }
        // ... (etc. for utm_medium, utm_campaign, timestamp)
    }
    
    // Show Success Message
    function showFormSuccess(form, referenceNumber) {
        const successDiv = form.nextElementSibling; // Assumes success div is right after form
        if (successDiv && successDiv.id.includes('formSuccess')) {
            form.hidden = true;
            successDiv.hidden = false;
            
            const refNumberSpan = successDiv.querySelector('[id^="referenceNumber"]');
            if (refNumberSpan) {
                refNumberSpan.textContent = referenceNumber;
            }
        }
    }
    
    // Generate Reference Number (no changes)
    function generateReferenceNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        
        return `RR-${year}${month}${day}-${random}`;
    }
    
    // Track Conversion
    function trackConversion(formType, interestType, projectType) {
        const refId = generateReferenceNumber();
        
        // Google Analytics
        gtag('event', 'conversion', {
            'send_to': 'AW-XXXXXX/XXXXXX', // Replace
            'transaction_id': refId,
            'value': 1.0,
            'currency': 'INR',
        });
        
        // Facebook Pixel
        if (typeof fbq !== 'undefined') {
            fbq('track', 'Lead', {
                content_name: formType,
                content_category: interestType || 'general',
                value: 1.0,
                currency: 'INR'
            });
        }
        
        // Custom event for GA4
        gtag('event', 'generate_lead', {
            'form_type': formType,
            'interest_type': interestType,
            'project_type': projectType
        });
    }
    
    // (Cost calculator logic: initCostCalculator remains the same)
    function initCostCalculator() {
        // ... (implementation from previous file)
    }
    
    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initForms);
    } else {
        initForms();
    }
    
    console.log('📝 Forms Handler Initialized (v2)');
    
})();