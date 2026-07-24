# 🏥 MediCare - Hospital Management System

A modern, professional, and fully responsive **Hospital Management System** website built with **HTML5, CSS3, and Vanilla JavaScript**. Enables complete management of patients, hospital staff, appointments, and departments with a clean medical-themed UI.

## ✨ Features

### 🏠 Public Pages
- Professional hospital logo and responsive navigation
- Hero section with hospital information
- About section with hospital statistics
- 6 medical service cards (Cardiology, Neurology, Orthopedics, Pediatrics, Emergency, Laboratory)
- 24/7 Emergency contact section with ambulance hotline
- Footer with quick links, departments, contact info, and social media

### 📊 Admin Dashboard
- 6 animated statistics cards (Patients, Doctors, Staff, Appointments, Critical Patients, Today's Appointments)
- Recent activity feed (tracks all add/edit/delete operations)
- Today's appointments quick-view list
- Quick action buttons for common tasks
- One-click data reset to sample data

### 👤 Patient Management
- Add, edit, delete, and view patient records
- Search by name, email, disease, or doctor
- Doctor assignment from staff database
- Patient status tracking (Active, Critical, Discharged, Inactive)
- Medical notes and visit history

### 👨‍⚕️ Staff Management
- Add, edit, delete, and view staff members
- Role filtering (Doctor, Nurse, Receptionist, Pharmacist, Lab Technician)
- Role-based badge display
- Track specialization, qualification, experience, and shift

### 📅 Appointment Management
- Book appointments linked to patients and doctors
- Auto-fill doctor/department when patient is selected
- Status tracking (Scheduled, Confirmed, Completed, Cancelled, Pending)
- Cancel appointments with confirmation dialog

### 🏢 Department Management
- Department cards with icons, HOD info, and descriptions
- Room/bed statistics with color-coded availability
- Bed occupancy summary table with percentage rates

### 🎨 Design
- Professional blue (#1a73e8) and white medical theme
- Fully responsive (desktop, tablet, mobile)
- Animated number counters on dashboard
- Toast notifications for all actions
- Modal forms with validation
- Mobile hamburger menu and card-style tables

## 🚀 Getting Started

Simply open **`index.html`** in any modern web browser.

### Demo Credentials
- **Email:** `admin@hospital.com`
- **Password:** `admin123`

### Sample Data
The system comes pre-loaded with:
- 5 Patients
- 6 Staff Members (3 Doctors, 1 Nurse, 1 Receptionist, 1 Pharmacist)
- 5 Appointments
- 5 Departments

## 🛠️ Technology

- **HTML5** - Semantic markup
- **CSS3** - Variables, flexbox, grid, animations, media queries
- **Vanilla JavaScript** - ES6+, LocalStorage, DOM manipulation
- **No frameworks or backend** - Pure front-end solution

## 📁 Project Structure

```
hospital-management/
├── assets/
│   └── logo.svg
├── css/
│   ├── style.css
│   ├── dashboard.css
│   └── responsive.css
├── js/
│   ├── storage.js
│   ├── auth.js
│   ├── main.js
│   ├── dashboard.js
│   ├── patients.js
│   ├── staff.js
│   ├── appointments.js
│   └── departments.js
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── patients.html
├── staff.html
├── appointments.html
└── departments.html
```

## 📄 License

This project is open source and available for educational purposes.
