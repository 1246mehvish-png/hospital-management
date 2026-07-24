/* ============================================================
   Hospital Management System - Appointment Management Module
   Description: CRUD operations for appointments
   ============================================================ */

const AppointmentManager = {
    currentAppointmentId: null,

    init() {
        if (!Auth.requireAuth()) return;
        this.renderTable();
        this.populateSelects();
        this.bindEvents();
    },

    bindEvents() {
        const searchInput = document.getElementById('search-appointment');
        if (searchInput) {
            searchInput.addEventListener('input', () => this.renderTable());
        }

        const saveBtn = document.getElementById('save-appointment-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveAppointment());
        }

        // Auto-fill doctor when patient changes
        const patientSelect = document.getElementById('appointment-patient');
        const doctorSelect = document.getElementById('appointment-doctor');
        if (patientSelect && doctorSelect) {
            patientSelect.addEventListener('change', () => {
                const patients = Storage.get('patients');
                const patient = patients.find(p => p.id === patientSelect.value);
                if (patient) {
                    // Try to set the doctor from patient's assigned doctor
                    const doctors = Storage.get('staff').filter(s => s.role === 'Doctor');
                    const doctor = doctors.find(d => d.id === patient.doctorId);
                    if (doctor) {
                        doctorSelect.value = doctor.id;
                    }
                    // Set department
                    const deptInput = document.getElementById('appointment-department');
                    if (deptInput && doctor) {
                        deptInput.value = doctor.department;
                    }
                }
            });

            doctorSelect.addEventListener('change', () => {
                const doctors = Storage.get('staff').filter(s => s.role === 'Doctor');
                const doctor = doctors.find(d => d.id === doctorSelect.value);
                const deptInput = document.getElementById('appointment-department');
                if (deptInput && doctor) {
                    deptInput.value = doctor.department;
                }
            });
        }
    },

    populateSelects() {
        // Patients
        const patientSelect = document.getElementById('appointment-patient');
        if (patientSelect) {
            const patients = Storage.get('patients');
            patientSelect.innerHTML = '<option value="">Select Patient</option>' +
                patients.map(p => `<option value="${p.id}">${p.name} (${p.id})</option>`).join('');
        }

        // Doctors
        const doctorSelect = document.getElementById('appointment-doctor');
        if (doctorSelect) {
            const doctors = Storage.get('staff').filter(s => s.role === 'Doctor');
            doctorSelect.innerHTML = '<option value="">Select Doctor</option>' +
                doctors.map(d => `<option value="${d.id}">${d.name} - ${d.department}</option>`).join('');
        }
    },

    renderTable() {
        const tableBody = document.getElementById('appointments-table-body');
        if (!tableBody) return;

        const searchQuery = document.getElementById('search-appointment')?.value || '';
        let appointments = Storage.search('appointments', searchQuery, ['patientName', 'doctorName', 'department', 'type']);

        // Sort by date (newest first)
        appointments.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (appointments.length === 0) {
            tableBody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <div class="empty-icon">📅</div>
              <h3>No Appointments Found</h3>
              <p>${searchQuery ? 'No appointments matching your search.' : 'Click "Book Appointment" to schedule one.'}</p>
            </div>
          </td>
        </tr>
      `;
            return;
        }

        tableBody.innerHTML = appointments.map(apt => `
      <tr class="fade-in">
        <td data-label="ID">${apt.id}</td>
        <td data-label="Patient">${apt.patientName}</td>
        <td data-label="Doctor">${apt.doctorName}</td>
        <td data-label="Department">${apt.department}</td>
        <td data-label="Date">${Storage.formatDate(apt.date)}</td>
        <td data-label="Time">${apt.time}</td>
        <td data-label="Status">${getStatusBadge(apt.status)}</td>
        <td data-label="Actions">
          <div class="action-btns">
            <button class="btn btn-sm btn-primary" onclick="AppointmentManager.editAppointment('${apt.id}')" title="Edit">✏️</button>
            <button class="btn btn-sm btn-danger" onclick="AppointmentManager.cancelAppointment('${apt.id}')" title="Cancel">❌</button>
            <button class="btn btn-sm btn-info" onclick="AppointmentManager.viewAppointment('${apt.id}')" title="View">👁️</button>
          </div>
        </td>
      </tr>
    `).join('');
    },

    addAppointment() {
        this.currentAppointmentId = null;
        this.resetForm();
        document.getElementById('appointment-modal-title').textContent = 'Book New Appointment';
        openModal('appointment-modal');
    },

    editAppointment(id) {
        const apt = Storage.getById('appointments', id);
        if (!apt) {
            showNotification('Appointment not found', 'error');
            return;
        }

        this.currentAppointmentId = id;
        document.getElementById('appointment-modal-title').textContent = 'Edit Appointment';

        document.getElementById('appointment-patient').value = apt.patientId || '';
        document.getElementById('appointment-doctor').value = apt.doctorId || '';
        document.getElementById('appointment-department').value = apt.department || '';
        document.getElementById('appointment-date').value = apt.date || '';
        document.getElementById('appointment-time').value = apt.time || '';
        document.getElementById('appointment-type').value = apt.type || '';
        document.getElementById('appointment-status').value = apt.status || 'Scheduled';
        document.getElementById('appointment-notes').value = apt.notes || '';

        openModal('appointment-modal');
    },

    saveAppointment() {
        const form = document.getElementById('appointment-form');
        if (!validateForm(form)) {
            showNotification('Please fill all required fields', 'warning');
            return;
        }

        const patientSelect = document.getElementById('appointment-patient');
        const doctorSelect = document.getElementById('appointment-doctor');
        const patients = Storage.get('patients');
        const doctors = Storage.get('staff').filter(s => s.role === 'Doctor');

        const patient = patients.find(p => p.id === patientSelect.value);
        const doctor = doctors.find(d => d.id === doctorSelect.value);

        const appointmentData = {
            patientId: patientSelect.value,
            patientName: patient ? patient.name : '',
            doctorId: doctorSelect.value,
            doctorName: doctor ? doctor.name : '',
            department: document.getElementById('appointment-department').value,
            date: document.getElementById('appointment-date').value,
            time: document.getElementById('appointment-time').value,
            type: document.getElementById('appointment-type').value,
            status: document.getElementById('appointment-status').value,
            notes: document.getElementById('appointment-notes').value.trim()
        };

        if (this.currentAppointmentId) {
            Storage.update('appointments', this.currentAppointmentId, appointmentData);
            showNotification('Appointment updated successfully!', 'success');
        } else {
            Storage.add('appointments', appointmentData);
            showNotification('Appointment booked successfully!', 'success');
        }

        closeModal('appointment-modal');
        this.renderTable();
        this.resetForm();
    },

    cancelAppointment(id) {
        const apt = Storage.getById('appointments', id);
        if (!apt) return;

        if (confirmAction(`Cancel appointment for ${apt.patientName} on ${apt.date}?`)) {
            Storage.update('appointments', id, { status: 'Cancelled' });
            showNotification('Appointment cancelled', 'warning');
            this.renderTable();
        }
    },

    viewAppointment(id) {
        const apt = Storage.getById('appointments', id);
        if (!apt) {
            showNotification('Appointment not found', 'error');
            return;
        }

        const detailsHtml = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
        <div><strong>Appointment ID:</strong><br>${apt.id}</div>
        <div><strong>Status:</strong><br>${getStatusBadge(apt.status)}</div>
        <div><strong>Patient:</strong><br>${apt.patientName}</div>
        <div><strong>Doctor:</strong><br>${apt.doctorName}</div>
        <div><strong>Department:</strong><br>${apt.department}</div>
        <div><strong>Date:</strong><br>${Storage.formatDate(apt.date)}</div>
        <div><strong>Time:</strong><br>${apt.time}</div>
        <div><strong>Type:</strong><br>${apt.type}</div>
      </div>
      <div>
        <strong>Notes:</strong><br>
        ${apt.notes || 'No notes'}
      </div>
    `;

        const viewModal = document.createElement('div');
        viewModal.className = 'modal-overlay active';
        viewModal.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h2>📅 Appointment Details</h2>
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

    resetForm() {
        const form = document.getElementById('appointment-form');
        if (form) form.reset();
        form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        form.querySelectorAll('.error-message').forEach(el => el.remove());
    }
};

document.addEventListener('DOMContentLoaded', () => AppointmentManager.init());
