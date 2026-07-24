/* ============================================================
   Hospital Management System - Dashboard Module
   Description: Controls the admin dashboard overview page
   ============================================================ */

const Dashboard = {
    // Initialize dashboard
    init() {
        if (!Auth.requireAuth()) return;
        this.updateStats();
        this.renderRecentActivities();
        this.renderTodayAppointments();
        this.updateTimeGreeting();
    },

    // Update dashboard statistics
    updateStats() {
        const patients = Storage.get('patients');
        const staff = Storage.get('staff');
        const appointments = Storage.get('appointments');

        const totalPatients = patients.length;
        const totalDoctors = staff.filter(s => s.role === 'Doctor').length;
        const totalStaff = staff.length;
        const totalAppointments = appointments.filter(a => a.status === 'Scheduled' || a.status === 'Confirmed').length;
        const criticalPatients = patients.filter(p => p.status === 'Critical').length;
        const todayAppointments = appointments.filter(a => {
            const today = new Date().toISOString().split('T')[0];
            return a.date === today;
        }).length;

        // Update DOM elements
        this.updateStatElement('total-patients', totalPatients);
        this.updateStatElement('total-doctors', totalDoctors);
        this.updateStatElement('total-staff', totalStaff);
        this.updateStatElement('total-appointments', totalAppointments);
        this.updateStatElement('critical-patients', criticalPatients);
        this.updateStatElement('today-appointments', todayAppointments);
    },

    // Update a single stat element
    updateStatElement(id, value) {
        const el = document.getElementById(id);
        if (el) {
            // Animate number
            const current = parseInt(el.textContent) || 0;
            this.animateNumber(el, current, value);
        }
    },

    // Animate number counting up
    animateNumber(element, start, end) {
        const duration = 800;
        const steps = 30;
        const increment = (end - start) / steps;
        let current = start;
        let step = 0;

        const timer = setInterval(() => {
            step++;
            current += increment;
            if (step >= steps) {
                element.textContent = end;
                clearInterval(timer);
            } else {
                element.textContent = Math.round(current);
            }
        }, duration / steps);
    },

    // Render recent activities
    renderRecentActivities() {
        const container = document.getElementById('recent-activities');
        if (!container) return;

        const activities = Storage.get('activities');

        if (activities.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No recent activities</p></div>';
            return;
        }

        container.innerHTML = activities.slice(0, 8).map(activity => `
      <div class="activity-item fade-in">
        <div class="activity-icon ${activity.type === 'add' ? 'bg-green' : activity.type === 'delete' ? 'bg-red' : activity.type === 'update' ? 'bg-blue' : 'bg-orange'}">
          ${activity.icon || 'ℹ️'}
        </div>
        <div class="activity-text">${activity.description}</div>
        <div class="activity-time">${Storage.timeAgo(activity.timestamp)}</div>
      </div>
    `).join('');
    },

    // Render today's appointments
    renderTodayAppointments() {
        const container = document.getElementById('today-appointments-list');
        if (!container) return;

        const appointments = Storage.get('appointments');
        const today = new Date().toISOString().split('T')[0];

        const todayApps = appointments.filter(a => a.date === today);

        if (todayApps.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>No appointments scheduled for today</p></div>';
            return;
        }

        container.innerHTML = todayApps.slice(0, 5).map(apt => {
            const statusClass = apt.status.toLowerCase();
            return `
        <div class="appointment-mini-item fade-in">
          <div class="patient-avatar">${getInitials(apt.patientName)}</div>
          <div class="appointment-mini-info">
            <h4>${apt.patientName}</h4>
            <p>${apt.doctorName} • ${apt.time}</p>
          </div>
          <span class="appointment-mini-status ${statusClass}">${apt.status}</span>
        </div>
      `;
        }).join('');
    },

    // Update time-based greeting
    updateTimeGreeting() {
        const greetingEl = document.getElementById('greeting-text');
        if (!greetingEl) return;

        const hour = new Date().getHours();
        let greeting = 'Good Morning';
        if (hour >= 12 && hour < 17) greeting = 'Good Afternoon';
        else if (hour >= 17 && hour < 21) greeting = 'Good Evening';
        else if (hour >= 21) greeting = 'Good Night';

        const user = Auth.getUser();
        greetingEl.textContent = `${greeting}, ${user ? user.name : 'Admin'} 👋`;
    }
};

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => Dashboard.init());
