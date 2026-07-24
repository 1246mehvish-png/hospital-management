/* ============================================================
   Hospital Management System - Patient Management Module
   Description: CRUD operations for patient records
   ============================================================ */

const PatientManager = {
    currentPatientId: null,

    // Initialize
    init() {
        if (!Auth.requireAuth()) return;
        this.renderTable();
        this.populateDoctorSelect();
        this.bindEvents();
    },

    // Bind event listeners
    bindEvents() {
        // Search
        const searchInput = document.getElementById('search-patient');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.renderTable());
        }

        // Save patient button
        const saveBtn = document.getElementById('save-patient-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.savePatient());
        }
    },

    // Render patients table
    renderTable() {
        const tableBody = document.getElementById('patients-table-body');
        if (!tableBody) return;

        const searchQuery = document.getElementById('search-patient')?.value || '';
        let patients = Storage.search('patients', searchQuery, ['name', 'email', 'phone', 'disease', 'doctorName']);

        if (patients.length === 0) {
            tableBody.innerHTML = `
        <tr>
          <td colspan="9">
            <div class="empty-state">
              <div class="empty-icon">👤</div>
              <h3>No Patients Found</h3>
              <p>${searchQuery ? 'No patients matching your search.' : 'Click "Add Patient" to register the first patient.'}</p>
            </div>
          </td>
        </tr>
      `;
            return;
        }

        tableBody.innerHTML = patients.map(patient => `
      <tr class="fade-in">
        <td data-label="ID">${patient.id}</td>
        <td data-label="Name">
          <strong>${patient.name}</strong>
          <br><small class="text-muted">${patient.email}</small>
        </td>
        <td data-label="Phone">${patient.phone}</td>
        <td data-label="Gender">${patient.gender}</td>
        <td data-label="Disease">${patient.disease}</td>
        <td data-label="Doctor">${patient.doctorName}</td>
        <td data-label="Status">${getStatusBadge(patient.status)}</td>
        <td data-label="Last Visit">${Storage.formatDate(patient.lastVisit)}</td>
        <td data-label="Actions">
          <div class="action-btns">
            <button class="btn btn-sm btn-primary" onclick="PatientManager.editPatient('${patient.id}')" title="Edit">
              ✏️
            </button>
            <button class="btn btn-sm btn-danger" onclick="PatientManager.deletePatient('${patient.id}')" title="Delete">
              🗑️
            </button>
            <button class="btn btn-sm btn-info" onclick="PatientManager.viewPatient('${patient.id}')" title="View">
              👁️
            </button>
          </div>
        </td>
      </tr>
    `).join('');
    },

    // Populate doctor select dropdown
    populateDoctorSelect() {
        const select = document.getElementById('patient-doctor');
        if (!select) return;

        const doctors = Storage.get('staff').filter(s => s.role === 'Doctor');

        select.innerHTML = '<option value="">Select Doctor</option>' +
            doctors.map(doc => `<option value="${doc.id}">${doc.name} - ${doc.department}</option>`).join('');

        // Update doctor name when selection changes
        select.addEventListener('change', function () {
            const doctor = doctors.find(d => d.id === this.value);
            const doctorNameInput = document.getElementById('patient-doctor-name');
            if (doctorNameInput) {
                doctorNameInput.value = doctor ? doctor.name : '';
            }
        });
    },

    // Open modal to add patient
    addPatient() {
        this.currentPatientId = null;
        this.resetForm();
        document.getElementById('modal-title').textContent = 'Add New Patient';
        openModal('patient-modal');
    },

    // Edit patient
    editPatient(id) {
        const patient = Storage.getById('patients', id);
        if (!patient) {
            showNotification('Patient not found', 'error');
            return;
        }

        this.currentPatientId = id;
        document.getElementById('modal-title').textContent = 'Edit Patient';

        // Fill form
        document.getElementById('patient-name').value = patient.name || '';
        document.getElementById('patient-email').value = patient.email || '';
        document.getElementById('patient-phone').value = patient.phone || '';
        document.getElementById('patient-gender').value = patient.gender || '';
        document.getElementById('patient-age').value = patient.age || '';
        document.getElementById('patient-blood').value = patient.bloodGroup || '';
        document.getElementById('patient-address').value = patient.address || '';
        document.getElementById('patient-disease').value = patient.disease || '';
        document.getElementById('patient-doctor').value = patient.doctorId || '';
        document.getElementById('patient-doctor-name').value = patient.doctorName || '';
        document.getElementById('patient-status').value = patient.status || 'Active';
        document.getElementById('patient-notes').value = patient.notes || '';

        openModal('patient-modal');
    },

    // Save patient (add or update)
    savePatient() {
        const form = document.getElementById('patient-form');
        if (!validateForm(form)) {
            showNotification('Please fill all required fields', 'warning');
            return;
        }

        const patientData = {
            name: document.getElementById('patient-name').value.trim(),
            email: document.getElementById('patient-email').value.trim(),
            phone: document.getElementById('patient-phone').value.trim(),
            gender: document.getElementById('patient-gender').value,
            age: parseInt(document.getElementById('patient-age').value),
            bloodGroup: document.getElementById('patient-blood').value,
            address: document.getElementById('patient-address').value.trim(),
            disease: document.getElementById('patient-disease').value.trim(),
            doctorId: document.getElementById('patient-doctor').value,
            doctorName: document.getElementById('patient-doctor-name').value,
            status: document.getElementById('patient-status').value,
            notes: document.getElementById('patient-notes').value.trim(),
            lastVisit: new Date().toISOString().split('T')[0]
        };

        if (this.currentPatientId) {
            // Update existing
            Storage.update('patients', this.currentPatientId, patientData);
            showNotification('Patient updated successfully!', 'success');
        } else {
            // Add new
            patientData.registeredDate = new Date().toISOString().split('T')[0];
            Storage.add('patients', patientData);
            showNotification('Patient added successfully!', 'success');
        }

        closeModal('patient-modal');
        this.renderTable();
        this.resetForm();
    },

    // Delete patient
    deletePatient(id) {
        const patient = Storage.getById('patients', id);
        if (!patient) return;

        if (confirmAction(`Are you sure you want to delete ${patient.name}?`)) {
            Storage.delete('patients', id);
            showNotification('Patient deleted successfully', 'success');
            this.renderTable();
        }
    },

    // View patient details
    viewPatient(id) {
        const patient = Storage.getById('patients', id);
        if (!patient) {
            showNotification('Patient not found', 'error');
            return;
        }

        const detailsHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
        <div><strong>Patient ID:</strong><br>${patient.id}</div>
        <div><strong>Status:</strong><br>${getStatusBadge(patient.status)}</div>
        <div><strong>Full Name:</strong><br>${patient.name}</div>
        <div><strong>Email:</strong><br>${patient.email}</div>
        <div><strong>Phone:</strong><br>${patient.phone}</div>
        <div><strong>Gender:</strong><br>${patient.gender}</div>
        <div><strong>Age:</strong><br>${patient.age}</div>
        <div><strong>Blood Group:</strong><br>${patient.bloodGroup}</div>
        <div><strong>Disease:</strong><br>${patient.disease}</div>
        <div><strong>Doctor:</strong><br>${patient.doctorName}</div>
        <div><strong>Registered:</strong><br>${Storage.formatDate(patient.registeredDate)}</div>
        <div><strong>Last Visit:</strong><br>${Storage.formatDate(patient.lastVisit)}</div>
      </div>
      <div style="margin-bottom: 16px;">
        <strong>Address:</strong><br>
        ${patient.address || 'N/A'}
      </div>
      <div>
        <strong>Medical Notes:</strong><br>
        ${patient.notes || 'No notes recorded'}
      </div>
    `;

        // Show in a modal or alert
        const viewModal = document.createElement('div');
        viewModal.className = 'modal-overlay active';
        viewModal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h2>👤 Patient Details</h2>
          <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
        </div>
        <div class="modal-body">
          ${detailsHtml}
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">Close</button>
        </div>
      </div>
    `;
        document.body.appendChild(viewModal);
    },

    // Reset form
    resetForm() {
        const form = document.getElementById('patient-form');
        if (form) form.reset();
        document.getElementById('patient-doctor-name').value = '';

        // Clear validation errors
        form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        form.querySelectorAll('.error-message').forEach(el => el.remove());
    }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => PatientManager.init());
