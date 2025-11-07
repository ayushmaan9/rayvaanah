// Global Configuration
(function() {
    'use strict';
    
    // Site Configuration
    window.SITE_CONFIG = {
        // API Endpoints
        API: {
            BASE_URL: '/api',
            LEAD_SUBMIT: '/api/submit-lead',
            CRM_INTEGRATION: '/api/crm-integration',
            EMAIL_SEND: '/api/send-email',
            NEWSLETTER_SUBSCRIBE: '/api/newsletter-subscribe'
        },
        
        // Contact Information
        CONTACT: {
            MAIN_PHONE: '+91-9876543210',
            MAIN_EMAIL: 'info@rayvaanah.com',
            SUPPORT_EMAIL: 'support@rayvaanah.com',
            CAREERS_EMAIL: 'careers@rayvaanah.com'
        },
        
        // Social Media
        SOCIAL: {
            FACEBOOK: 'https://www.facebook.com/rayvaanah',
            LINKEDIN: 'https://www.linkedin.com/company/rayvaanah',
            TWITTER: 'https://twitter.com/rayvaanah',
            INSTAGRAM: 'https://www.instagram.com/rayvaanah',
            YOUTUBE: 'https://www.youtube.com/@rayvaanah'
        },
        
        // Office Locations
        OFFICES: {
            MUMBAI: {
                name: 'Mumbai Head Office',
                address: '123 Business District, Mumbai, Maharashtra 400001',
                phone: '+91-22-12345678',
                email: 'mumbai@rayvaanah.com',
                lat: 19.0760,
                lng: 72.8777,
                hours: 'Mon-Fri: 9:00 AM - 6:00 PM, Sat: 9:00 AM - 2:00 PM'
            },
            DELHI: {
                name: 'Delhi NCR Office',
                address: 'Sector 18, Noida, Delhi NCR 201301',
                phone: '+91-120-1234567',
                email: 'delhi@rayvaanah.com',
                lat: 28.5355,
                lng: 77.3910,
                hours: 'Mon-Fri: 9:00 AM - 6:00 PM, Sat: 9:00 AM - 2:00 PM'
            },
            BANGALORE: {
                name: 'Bangalore Office',
                address: 'Whitefield Tech Park, Bangalore, Karnataka 560066',
                phone: '+91-80-12345678',
                email: 'bangalore@rayvaanah.com',
                lat: 12.9716,
                lng: 77.5946,
                hours: 'Mon-Fri: 9:00 AM - 6:00 PM, Sat: 9:00 AM - 2:00 PM'
            },
            CHENNAI: {
                name: 'Chennai Office',
                address: 'OMR IT Corridor, Chennai, Tamil Nadu 600097',
                phone: '+91-44-12345678',
                email: 'chennai@rayvaanah.com',
                lat: 13.0827,
                lng: 80.2707,
                hours: 'Mon-Fri: 9:00 AM - 6:00 PM, Sat: 9:00 AM - 2:00 PM'
            }
        },
        
        // Timing Configuration
        TIMING: {
            NAVBAR_SCROLL_THRESHOLD: 50,
            NAVBAR_HEIGHT: 80,
            SCROLL_HIDE_THRESHOLD: 100,
            NOTIFICATION_DURATION: 5000,
            COUNTER_DURATION: 2000,
            EXIT_INTENT_DELAY: 3000,
            EXIT_INTENT_THRESHOLD: 50,
            LOADER_MIN_DISPLAY: 500,
            LOADER_MAX_DISPLAY: 3000
        },
        
        // Feature Flags
        FEATURES: {
            LIVE_CHAT: true,
            EXIT_INTENT_POPUP: true,
            WHATSAPP_WIDGET: true,
            GEOLOCATION: true,
            COST_CALCULATOR: true,
            NEWSLETTER: true,
            DARK_MODE: false
        },
        
        // Analytics IDs
        ANALYTICS: {
            GA4_ID: 'G-R2JGB47SVR',
            FACEBOOK_PIXEL_ID: 'YOUR_PIXEL_ID',
            GOOGLE_ADS_ID: 'AW-XXXXXX',
            CLARITY_ID: 'hfk5xvhj8k',
            HOTJAR_ID: 'YOUR_HJID'
        },
        
        // Project Categories
        PROJECT_TYPES: {
            HIGHWAY: 'Highway/Road Construction',
            BRIDGE: 'Bridge & Flyover Engineering',
            WATER: 'Water Treatment & Projects',
            URBAN: 'Urban Development',
            BUILDING: 'Building Construction',
            OTHER: 'Other Infrastructure'
        },
        
        // Cost Calculator Rates (base rates in lakhs)
        CALCULATOR_RATES: {
            highway: { rate: 10, unit: 'per km', min: 0.8, max: 1.2 },
            bridge: { rate: 50, unit: 'per meter', min: 0.8, max: 1.2 },
            water: { rate: 100, unit: 'per MLD', min: 0.85, max: 1.15 },
            building: { rate: 2000, unit: 'per sq ft', min: 0.9, max: 1.1 },
            urban: { rate: 500, unit: 'per acre', min: 0.85, max: 1.15 }
        },
        
        // Validation Patterns
        VALIDATION: {
            EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            PHONE: /^[0-9]{10}$/,
            POSTAL_CODE: /^[0-9]{6}$/
        },
        
        // Messages
        MESSAGES: {
            SUCCESS: {
                FORM_SUBMIT: 'Thank you! We\'ll contact you within 24 hours.',
                NEWSLETTER: 'Successfully subscribed to our newsletter!',
                QUOTE_REQUEST: 'Quote request received! We\'ll respond within 24 hours.'
            },
            ERROR: {
                GENERIC: 'Something went wrong. Please try again.',
                NETWORK: 'Network error. Please check your connection.',
                VALIDATION: 'Please fill all required fields correctly.',
                API_FAILED: 'Unable to submit. Please call us directly.'
            },
            INFO: {
                LOADING: 'Please wait...',
                PROCESSING: 'Processing your request...'
            }
        }
    };
    
    // Helper Functions
    window.SITE_HELPERS = {
        // Format phone number
        formatPhone: function(phone) {
            const cleaned = phone.replace(/\D/g, '');
            if (cleaned.length === 10) {
                return `+91-${cleaned.slice(0,5)}-${cleaned.slice(5)}`;
            }
            return phone;
        },
        
        // Format currency
        formatCurrency: function(amount) {
            if (amount >= 10000000) {
                return `₹${(amount / 10000000).toFixed(2)} Cr`;
            } else if (amount >= 100000) {
                return `₹${(amount / 100000).toFixed(2)} Lakh`;
            }
            return `₹${amount.toLocaleString('en-IN')}`;
        },
        
        // Generate reference number
        generateReference: function(prefix = 'RR') {
            const date = new Date();
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
            return `${prefix}-${year}${month}${day}-${random}`;
        },
        
        // Get URL parameter
        getUrlParam: function(name) {
            const urlParams = new URLSearchParams(window.location.search);
            return urlParams.get(name);
        },
        
        // Debounce function
        debounce: function(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },
        
        // Throttle function
        throttle: function(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },
        
        // Validate email
        isValidEmail: function(email) {
            return window.SITE_CONFIG.VALIDATION.EMAIL.test(email);
        },
        
        // Validate phone
        isValidPhone: function(phone) {
            const cleaned = phone.replace(/\D/g, '');
            return window.SITE_CONFIG.VALIDATION.PHONE.test(cleaned);
        },
        
        // Copy to clipboard
        copyToClipboard: function(text) {
            if (navigator.clipboard) {
                navigator.clipboard.writeText(text);
                return true;
            }
            return false;
        },
        
        // Scroll to element
        scrollToElement: function(element, offset = 80) {
            if (typeof element === 'string') {
                element = document.querySelector(element);
            }
            if (element) {
                const targetPosition = element.getBoundingClientRect().top + window.pageYOffset - offset;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        },
        
        // Check if element is in viewport
        isInViewport: function(element) {
            const rect = element.getBoundingClientRect();
            return (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth)
            );
        },
        
        // Get nearest office
        getNearestOffice: function(userLat, userLng) {
            const offices = window.SITE_CONFIG.OFFICES;
            let nearest = offices.MUMBAI;
            let minDistance = Infinity;
            
            Object.values(offices).forEach(office => {
                const distance = this.calculateDistance(userLat, userLng, office.lat, office.lng);
                if (distance < minDistance) {
                    minDistance = distance;
                    nearest = office;
                }
            });
            
            return nearest;
        },
        
        // Calculate distance (Haversine formula)
        calculateDistance: function(lat1, lon1, lat2, lon2) {
            const R = 6371; // Earth's radius in km
            const dLat = this.toRad(lat2 - lat1);
            const dLon = this.toRad(lon2 - lon1);
            
            const a = 
                Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                Math.sin(dLon / 2) * Math.sin(dLon / 2);
            
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return R * c;
        },
        
        toRad: function(degrees) {
            return degrees * (Math.PI / 180);
        }
    };
    
    // Device Detection
    window.DEVICE_INFO = {
        isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
        isTablet: /iPad|Android/i.test(navigator.userAgent) && window.innerWidth >= 768,
        isDesktop: window.innerWidth >= 1024,
        screenWidth: window.innerWidth,
        screenHeight: window.innerHeight,
        touchEnabled: 'ontouchstart' in window || navigator.maxTouchPoints > 0
    };
    
    // Browser Detection
    window.BROWSER_INFO = {
        isChrome: /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor),
        isSafari: /Safari/.test(navigator.userAgent) && /Apple Computer/.test(navigator.vendor),
        isFirefox: /Firefox/.test(navigator.userAgent),
        isEdge: /Edg/.test(navigator.userAgent),
        isIE: /MSIE|Trident/.test(navigator.userAgent)
    };
    
    // Performance Monitoring
    window.PERFORMANCE_MONITOR = {
        marks: {},
        
        mark: function(name) {
            this.marks[name] = performance.now();
        },
        
        measure: function(name, startMark) {
            if (this.marks[startMark]) {
                const duration = performance.now() - this.marks[startMark];
                console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
                return duration;
            }
        }
    };
    
    // Initialize
    console.log('⚙️ Site Configuration Loaded');
    console.log('📱 Device:', window.DEVICE_INFO.isMobile ? 'Mobile' : 'Desktop');
    console.log('🌐 Browser:', Object.keys(window.BROWSER_INFO).find(key => window.BROWSER_INFO[key]));
    
})();