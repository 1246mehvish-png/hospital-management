/* ============================================================
   Hospital Management System - Staff Management Module
   Description: CRUD operations for hospital staff records
   ============================================================ */

const StaffManager = {
    currentStaffId: null,

    // Initialize
    init() {
        if (!Auth.requireAuth()) return;
        this.renderTable();
        this.bindEvents();
    },

    // Bind events
    bindEvents() {
        const searchInput = document.getElementById('search-staff');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.renderTable());
        }

        const filterRole = document.getElementById('filter-role');
        if (filterRole) {
            filterRole.addEventListener('change', () => this.renderTable());
        }

        const saveBtn = document.getElementById('save-staff-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveStaff());
        }
    },

    // Render staff table
    renderTable() {
        const tableBody = document.getElementById('staff-table-body');
        if (!tableBody) return;

        const searchQuery = document.getElementById('search-staff')?.value || '';
        const roleFilter = document.getElementById('filter-role')?.value || '';

        let staff = Storage.search('staff', searchQuery, ['name', 'email', 'phone', 'department', 'role']);

        if (roleFilter) {
            staff = staff.filter(s => s.role === roleFilter);
        }

        if (staff.length === 0) {
            tableBody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <div class="empty-icon">👨‍⚕️</div>
              <h3>No Staff Members Found</h3>
              <p>${searchQuery ? 'No staff matching your search.' : 'Click "Add Staff" to register the first member.'}</p>
            </div>
          </td>
        </tr>
      `;
            return;
        }

        tableBody.innerHTML = staff.map(member => `
      <tr class="fade-in">
        <td data-label="ID">${member.id}</td>
        <td data-label="Name">
          <strong>${member.name}</strong>
          <br><small class="text-muted">${member.email}</small>
        </td>
        <td data-label="Role">${getStatusBadge(member.role)}</td>
        <td data-label="Department">${member.department}</td>
        <td data-label="Specialization">${member.specialization}</td>
        <td data-label="Experience">${member.experience} years</td>
        <td data-label="Status">${getStatusBadge(member.status)}</td>
        <td data-label="Actions">
          <div class="action-btns">
            <button class="btn btn-sm btn-primary" onclick="StaffManager.editStaff('${member.id}')" title="Edit">✏️</button>
            <button class="btn btn-sm btn-danger" onclick="StaffManager.deleteStaff('${member.id}')" title="Delete">🗑️</button>
            <button class="btn btn-sm btn-info" onclick="StaffManager.viewStaff('${member.id}')" title="View">👁️</button>
          </div>
        </td>
      </tr>
    `).join('');
    },

    // Add staff - open modal
    addStaff() {
        this.currentStaffId = null;
        this.resetForm();
        document.getElementById('staff-modal-title').textContent = 'Add New Staff Member';
        openModal('staff-modal');
    },

    // Edit staff
    editStaff(id) {
        const member = Storage.getById('staff', id);
        if (!member) {
            showNotification('Staff member not found', 'error');
            return;
        }

        this.currentStaffId = id;
        document.getElementById('staff-modal-title').textContent = 'Edit Staff Member';

        document.getElementById('staff-name').value = member.name || '';
        document.getElementById('staff-email').value = member.email || '';
        document.getElementById('staff-phone').value = member.phone || '';
        document.getElementById('staff-role').value = member.role || '';
        document.getElementById('staff-department').value = member.department || '';
        document.getElementById('staff-specialization').value = member.specialization || '';
        document.getElementById('staff-qualification').value = member.qualification || '';
        document.getElementById('staff-experience').value = member.experience || '';
        document.getElementById('staff-gender').value = member.gender || '';
        document.getElementById('staff-status').value = member.status || 'Active';
        document.getElementById('staff-shift').value = member.shift || '';
        document.getElementById('staff-address').value = member.address || '';

        openModal('staff-modal');
    },

    // Save staff
    saveStaff() {
        const form = document.getElementById('staff-form');
        if (!validateForm(form)) {
            showNotification('Please fill all required fields', 'warning');
            return;
        }

        const staffData = {
            name: document.getElementById('staff-name').value.trim(),
            email: document.getElementById('staff-email').value.trim(),
            phone: document.getElementById('staff-phone').value.trim(),
            role: document.getElementById('staff-role').value,
            department: document.getElementById('staff-department').value,
            specialization: document.getElementById('staff-specialization').value.trim(),
            qualification: document.getElementById('staff-qualification').value.trim(),
            experience: parseInt(document.getElementById('staff-experience').value) || 0,
            gender: document.getElementById('staff-gender').value,
            status: document.getElementById('staff-status').value,
            shift: document.getElementById('staff-shift').value,
            address: document.getElementById('staff-address').value.trim()
        };

        if (this.currentStaffId) {
            Storage.update('staff', this.currentStaffId, staffData);
            showNotification('Staff member updated successfully!', 'success');
        } else {
            staffData.joinDate = new Date().toISOString().split('T')[0];
            Storage.add('staff', staffData);
            showNotification('Staff member added successfully!', 'success');
        }

        closeModal('staff-modal');
        this.renderTable();
        this.resetForm();
    },

    // Delete staff
    deleteStaff(id) {
        const member = Storage.getById('staff', id);
        if (!member) return;

        if (confirmAction(`Are you sure you want to delete ${member.name}?`)) {
            Storage.delete('staff', id);
            showNotification('Staff member deleted successfully', 'success');
            this.renderTable();
        }
    },

    // View staff details
    viewStaff(id) {
        const member = Storage.getById('staff', id);
        if (!member) {
            showNotification('Staff member not found', 'error');
            return;
        }

        const detailsHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
        <div><strong>Staff ID:</strong><br>${member.id}</div>
        <div><strong>Status:</strong><br>${getStatusBadge(member.status)}</div>
        <div><strong>Full Name:</strong><br>${member.name}</div>
        <div><strong>Email:</strong><br>${member.email}</div>
        <div><strong>Phone:</strong><br>${member.phone}</div>
        <div><strong>Gender:</strong><br>${member.gender}</div>
        <div><strong>Role:</strong><br>${member.role}</div>
        <div><strong>Department:</strong><br>${member.department}</div>
        <div><strong>Specialization:</strong><br>${member.specialization}</div>
        <div><strong>Qualification:</strong><br>${member.qualification}</div>
        <div><strong>Experience:</strong><br>${member.experience} years</div>
        <div><strong>Shift:</strong><br>${member.shift}</div>
      </div>
      <div>
        <strong>Address:</strong><br>
        ${member.address || 'N/A'}
      </div>
    `;

        const viewModal = document.createElement('div');
        viewModal.className = 'modal-overlay active';
        viewModal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h2>👨‍⚕️ Staff Details</h2>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
        </div>
        <div class="modal-body">${detailsHtml}</div>
        <div class="modal-footer">
          <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">Close</button>
        </div>
      </div>
    `;
        document.body.appendChild(viewModal);
    },

    // Reset form
    resetForm() {
        const form = document.getElementById('staff-form');
        if (form) form.reset();
        form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        form.querySelectorAll('.error-message').forEach(el => el.remove());
    }
};

document.addEventListener('DOMContentLoaded', () => StaffManager.init());
