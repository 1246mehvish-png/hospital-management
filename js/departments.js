/* ============================================================
   Hospital Management System - Departments Module
   Description: View and manage hospital departments
   ============================================================ */

const DepartmentManager = {
    init() {
        if (!Auth.requireAuth()) return;
        this.renderGrid();
        this.bindEvents();
    },

    bindEvents() {
        const searchInput = document.getElementById('search-department');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.renderGrid());
        }
    },

    renderGrid() {
        const container = document.getElementById('departments-grid');
        if (!container) return;

        const searchQuery = document.getElementById('search-department')?.value || '';
        let departments = Storage.search('departments', searchQuery, ['name', 'hod', 'description', 'location']);

        if (departments.length === 0) {
            container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="empty-icon">🏢</div>
          <h3>No Departments Found</h3>
          <p>${searchQuery ? 'No departments matching your search.' : 'No departments available.'}</p>
        </div>
      `;
            return;
        }

        container.innerHTML = departments.map(dept => `
      <div class="dept-card fade-in">
        <div class="dept-header">
          <div class="dept-icon">${this.getDeptIcon(dept.name)}</div>
          <div>
            <h3>${dept.name}</h3>
            <p class="text-muted">HOD: ${dept.hod}</p>
          </div>
        </div>
        <p class="dept-description">${dept.description}</p>
        <div class="dept-stats">
          <div class="dept-stat">
            <span class="dept-stat-value">${dept.rooms}</span>
            <span class="dept-stat-label">Rooms</span>
          </div>
          <div class="dept-stat">
            <span class="dept-stat-value">${dept.beds}</span>
            <span class="dept-stat-label">Beds</span>
          </div>
          <div class="dept-stat">
            <span class="dept-stat-value ${dept.availableBeds <= 3 ? 'text-danger' : 'text-success'}">${dept.availableBeds}</span>
            <span class="dept-stat-label">Available</span>
          </div>
        </div>
        <div class="dept-footer">
          <span>📍 ${dept.location}</span>
          <span>📞 ${dept.phone}</span>
        </div>
        <div style="margin-top:12px; display:flex; gap:6px;">
          <button class="btn btn-sm btn-primary" onclick="DepartmentManager.editDepartment('${dept.id}')">✏️ Edit</button>
          <button class="btn btn-sm btn-info" onclick="DepartmentManager.viewDepartment('${dept.id}')">👁️ View</button>
        </div>
      </div>
    `).join('');
    },

    getDeptIcon(name) {
        const icons = {
            'Cardiology': '🫀',
            'General Medicine': '🏥',
            'Pediatrics': '👶',
            'Emergency': '🚑',
            'Orthopedics': '🦴',
            'Neurology': '🧠',
            'Pharmacy': '💊',
            'Laboratory': '🔬'
        };
        return icons[name] || '🏥';
    },

    editDepartment(id) {
        const dept = Storage.getById('departments', id);
        if (!dept) {
            showNotification('Department not found', 'error');
            return;
        }

        // Simple inline edit via prompt for demo (full modal in production)
        const newName = prompt('Department Name:', dept.name);
        if (newName && newName.trim()) {
            Storage.update('departments', id, { name: newName.trim() });
            showNotification('Department updated', 'success');
            this.renderGrid();
        }
    },

    viewDepartment(id) {
        const dept = Storage.getById('departments', id);
        if (!dept) {
            showNotification('Department not found', 'error');
            return;
        }

        const detailsHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
        <div><strong>Department:</strong><br>${dept.name}</div>
        <div><strong>Head of Dept:</strong><br>${dept.hod}</div>
        <div><strong>Location:</strong><br>${dept.location}</div>
        <div><strong>Phone:</strong><br>${dept.phone}</div>
        <div><strong>Total Rooms:</strong><br>${dept.rooms}</div>
        <div><strong>Total Beds:</strong><br>${dept.beds}</div>
        <div><strong>Available Beds:</strong><br><span class="${dept.availableBeds <= 3 ? 'text-danger' : 'text-success'}">${dept.availableBeds}</span></div>
        <div><strong>Status:</strong><br>${getStatusBadge(dept.status)}</div>
      </div>
      <div style="margin-top:16px;">
        <strong>Description:</strong><br>
        ${dept.description}
      </div>
    `;

        const viewModal = document.createElement('div');
        viewModal.className = 'modal-overlay active';
        viewModal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h2>🏢 Department Details</h2>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
        </div>
        <div class="modal-body">${detailsHtml}</div>
        <div class="modal-footer">
          <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">Close</button>
        </div>
      </div>
    `;
        document.body.appendChild(viewModal);
    }
};

document.addEventListener('DOMContentLoaded', () => DepartmentManager.init());
