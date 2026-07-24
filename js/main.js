/* ============================================================
   Hospital Management System - Main JavaScript
   Description: Common functions used across the application
   ============================================================ */

// ===== DOM Ready Helper =====
document.addEventListener('DOMContentLoaded', function () {
    // Initialize tooltips
    initTooltips();

    // Initialize mobile sidebar
    initSidebar();

    // Initialize notifications
    initNotifications();

    // Update header user info
    updateHeaderUser();
});

// ===== Mobile Navigation Toggle (for public site) =====
function initNavbar() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function () {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking a link
        document.querySelectorAll('.nav-menu .nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// ===== Sidebar Toggle =====
function initSidebar() {
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.querySelector('.sidebar-overlay');

    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', function () {
            sidebar.classList.toggle('open');
        });

        // Close sidebar on overlay click
        if (sidebarOverlay) {
            sidebarOverlay.addEventListener('click', function () {
                sidebar.classList.remove('open');
            });
        }

        // Close sidebar on escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && sidebar.classList.contains('open')) {
                sidebar.classList.remove('open');
            }
        });
    }
}

// ===== Update Header User Info =====
function updateHeaderUser() {
    const user = Auth.getUser();
    const userElements = document.querySelectorAll('.header-user');

    userElements.forEach(el => {
        if (user) {
            const avatarEl = el.querySelector('.avatar');
            const nameEl = el.querySelector('.user-name');
            const roleEl = el.querySelector('.user-role');

            if (avatarEl) avatarEl.textContent = user.avatar || user.name.charAt(0).toUpperCase();
            if (nameEl) nameEl.textContent = user.name;
            if (roleEl) roleEl.textContent = user.role;
        }
    });
}

// ===== Notifications =====
function initNotifications() {
    const notifBtn = document.querySelector('.header-notification');
    if (notifBtn) {
        notifBtn.addEventListener('click', function () {
            showNotification('You have 3 new notifications', 'info');
        });
    }
}

// ===== Show Notification Toast =====
function showNotification(message, type = 'info') {
    // Remove existing toast if any
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    };

    toast.innerHTML = `
    <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
  `;

    document.body.appendChild(toast);

    // Show toast
    setTimeout(() => toast.classList.add('show'), 10);

    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== Modal Functions =====
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Close modal on overlay click
document.addEventListener('click', function (e) {
    if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
    }
});

// ===== Form Validation =====
function validateForm(formElement) {
    let isValid = true;
    const requiredFields = formElement.querySelectorAll('[required]');

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('error');
            isValid = false;

            // Add error message if not exists
            let errorEl = field.parentElement.querySelector('.form-text.error-message');
            if (!errorEl) {
                errorEl = document.createElement('small');
                errorEl.className = 'form-text error-message';
                errorEl.style.color = 'var(--danger)';
                field.parentElement.appendChild(errorEl);
            }
            errorEl.textContent = 'This field is required';
        } else {
            field.classList.remove('error');
            const errorEl = field.parentElement.querySelector('.form-text.error-message');
            if (errorEl) errorEl.remove();
        }
    });

    // Email validation
    const emailField = formElement.querySelector('input[type="email"]');
    if (emailField && emailField.value.trim()) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailField.value.trim())) {
            emailField.classList.add('error');
            isValid = false;
        }
    }

    return isValid;
}

// Clear form validation on input
document.addEventListener('input', function (e) {
    if (e.target.classList.contains('error')) {
        e.target.classList.remove('error');
        const errorEl = e.target.parentElement.querySelector('.form-text.error-message');
        if (errorEl) errorEl.remove();
    }
});

// ===== Initialize Tooltips =====
function initTooltips() {
    // Simple title-based tooltips
    document.querySelectorAll('[data-tooltip]').forEach(el => {
        el.addEventListener('mouseenter', function (e) {
            const tooltip = document.createElement('div');
            tooltip.className = 'custom-tooltip';
            tooltip.textContent = this.dataset.tooltip;
            document.body.appendChild(tooltip);

            const rect = this.getBoundingClientRect();
            tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
            tooltip.style.left = rect.left + (rect.width - tooltip.offsetWidth) / 2 + 'px';
        });

        el.addEventListener('mouseleave', function () {
            const tooltip = document.querySelector('.custom-tooltip');
            if (tooltip) tooltip.remove();
        });
    });
}

// ===== Format Currency =====
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// ===== Get Status Badge HTML =====
function getStatusBadge(status) {
    const map = {
        'Active': 'badge-success',
        'Inactive': 'badge-danger',
        'Critical': 'badge-danger',
        'Scheduled': 'badge-primary',
        'Completed': 'badge-success',
        'Cancelled': 'badge-danger',
        'Pending': 'badge-warning',
        'Confirmed': 'badge-success',
        'Discharged': 'badge-info'
    };

    const className = map[status] || 'badge-info';
    return `<span class="badge ${className}">${status}</span>`;
}

// ===== Get Initials =====
function getInitials(name) {
    return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2);
}

// ===== Confirmation Dialog =====
function confirmAction(message = 'Are you sure?') {
    return confirm(message);
}
