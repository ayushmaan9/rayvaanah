// Modals Management System
(function() {
    'use strict';
    
    // Initialize modals
    function initModals() {
        setupModalTriggers();
        setupModalClosing();
        setupKeyboardNavigation();
    }
    
    // Setup Modal Triggers
    function setupModalTriggers() {
        // Get all elements with data-modal attribute
        const triggers = document.querySelectorAll('[data-modal]');
        
        triggers.forEach(trigger => {
            trigger.addEventListener('click', function(e) {
                e.preventDefault();
                const modalId = this.dataset.modal;
                openModal(modalId);
            });
        });
    }
    
    // Open Modal
    function openModal(modalId) {
        let modal;
        
        // Map modal IDs to actual modal elements
        const modalMap = {
            'quickQuote': 'quickQuoteModal',
            'detailedQuote': 'quickQuoteModal',
            'exitIntent': 'exitIntentModal'
        };
        
        const modalElementId = modalMap[modalId] || modalId;
        modal = document.getElementById(modalElementId);
        
        if (!modal) {
            console.warn('Modal not found:', modalId);
            return;
        }
        
        // Show modal
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        
        // Focus first input
        setTimeout(() => {
            const firstInput = modal.querySelector('input:not([type="hidden"]), select, textarea');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
        
        // Track modal open
        gtag('event', 'modal_open', {
            'modal_id': modalId
        });
        
        // Add to open modals stack
        if (!window.openModals) {
            window.openModals = [];
        }
        window.openModals.push(modalElementId);
    }
    
    // Close Modal
    function closeModal(modal) {
        if (!modal) return;
        
        modal.hidden = true;
        
        // Remove from stack
        if (window.openModals) {
            const index = window.openModals.indexOf(modal.id);
            if (index > -1) {
                window.openModals.splice(index, 1);
            }
        }
        
        // Only restore scroll if no other modals are open
        if (!window.openModals || window.openModals.length === 0) {
            document.body.style.overflow = '';
        }
        
        // Track modal close
        gtag('event', 'modal_close', {
            'modal_id': modal.id
        });
    }
    
    // Setup Modal Closing
    function setupModalClosing() {
        // Close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', function() {
                const modal = this.closest('.modal-overlay');
                closeModal(modal);
            });
        });
        
        // Click outside to close
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', function(e) {
                if (e.target === this) {
                    closeModal(this);
                }
            });
        });
    }
    
    // Keyboard Navigation
    function setupKeyboardNavigation() {
        document.addEventListener('keydown', function(e) {
            // ESC key closes modal
            if (e.key === 'Escape') {
                const openModal = document.querySelector('.modal-overlay:not([hidden])');
                if (openModal) {
                    closeModal(openModal);
                }
            }
        });
        
        // Trap focus inside modal
        document.querySelectorAll('.modal-overlay').forEach(modal => {
            modal.addEventListener('keydown', function(e) {
                if (e.key === 'Tab') {
                    trapFocus(e, this);
                }
            });
        });
    }
    
    // Trap Focus Inside Modal
    function trapFocus(e, modal) {
        const focusableElements = modal.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];
        
        if (e.shiftKey) {
            // Shift + Tab
            if (document.activeElement === firstFocusable) {
                lastFocusable.focus();
                e.preventDefault();
            }
        } else {
            // Tab
            if (document.activeElement === lastFocusable) {
                firstFocusable.focus();
                e.preventDefault();
            }
        }
    }
    
    // Make functions globally available
    window.openModal = openModal;
    window.closeModal = closeModal;
    
    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initModals);
    } else {
        initModals();
    }
    
    console.log('🎭 Modals System Initialized');
    
})();