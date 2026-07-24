/* ============================================================
   Hospital Management System - Local Storage Module
   Description: Handles all local storage operations for the app
   ============================================================ */

const Storage = {
    // Initialize sample data on first run
    init() {
        if (!localStorage.getItem('hms_initialized')) {
            const sampleData = this.getSampleData();
            for (const [key, value] of Object.entries(sampleData)) {
                localStorage.setItem(key, JSON.stringify(value));
            }
            localStorage.setItem('hms_initialized', 'true');
        }
    },

    // Reset data to sample
    resetData() {
        const sampleData = this.getSampleData();
        for (const [key, value] of Object.entries(sampleData)) {
            localStorage.setItem(key, JSON.stringify(value));
        }
    },

    // Get all items of a type
    get(type) {
        const data = localStorage.getItem(`hms_${type}`);
        return data ? JSON.parse(data) : [];
    },

    // Save all items of a type
    set(type, data) {
        localStorage.setItem(`hms_${type}`, JSON.stringify(data));
    },

    // Add a single item
    add(type, item) {
        const items = this.get(type);
        item.id = this.generateId(type);
        item.createdAt = new Date().toISOString();
        items.push(item);
        this.set(type, items);
        this.logActivity(`New ${type.slice(0, -1)} added: ${item.name || item.patientName || item.title}`, 'add');
        return item;
    },

    // Update a single item
    update(type, id, updates) {
        const items = this.get(type);
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
            this.set(type, items);
            this.logActivity(`${type.slice(0, -1).charAt(0).toUpperCase() + type.slice(1, -1)} updated: ${items[index].name || items[index].patientName || items[index].title}`, 'update');
            return items[index];
        }
        return null;
    },

    // Delete a single item
    delete(type, id) {
        const items = this.get(type);
        const filtered = items.filter(item => item.id !== id);
        if (filtered.length < items.length) {
            this.set(type, filtered);
            this.logActivity(`${type.slice(0, -1).charAt(0).toUpperCase() + type.slice(1, -1)} deleted (ID: ${id})`, 'delete');
            return true;
        }
        return false;
    },

    // Get a single item by ID
    getById(type, id) {
        const items = this.get(type);
        return items.find(item => item.id === id) || null;
    },

    // Search items
    search(type, query, fields) {
        const items = this.get(type);
        if (!query || !query.trim()) return items;
        query = query.toLowerCase().trim();
        return items.filter(item => {
            return fields.some(field => {
                const value = String(item[field] || '').toLowerCase();
                return value.includes(query);
            });
        });
    },

    // Generate unique ID
    generateId(type) {
        const prefix = type === 'patients' ? 'PAT' :
            type === 'staff' ? 'STF' :
                type === 'appointments' ? 'APT' :
                    type === 'departments' ? 'DEP' : 'ACT';
        const timestamp = Date.now().toString(36).toUpperCase();
        const random = Math.random().toString(36).substring(2, 5).toUpperCase();
        return `${prefix}-${timestamp}-${random}`;
    },

    // Log activity
    logActivity(description, type = 'info') {
        const activities = this.get('activities');
        const icons = {
            add: '➕',
            update: '✏️',
            delete: '🗑️',
            info: 'ℹ️',
            warning: '⚠️',
            success: '✅'
        };
        activities.unshift({
            id: this.generateId('activities'),
            description,
            type,
            icon: icons[type] || 'ℹ️',
            timestamp: new Date().toISOString(),
            timeAgo: 'Just now'
        });
        // Keep only last 50 activities
        if (activities.length > 50) activities.length = 50;
        this.set('activities', activities);
    },

    // Format date
    formatDate(dateStr) {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    // Format time ago
    timeAgo(dateStr) {
        const now = new Date();
        const date = new Date(dateStr);
        const seconds = Math.floor((now - date) / 1000);

        if (seconds < 60) return 'Just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        if (days < 30) return `${days}d ago`;
        return this.formatDate(dateStr);
    },

    // Get count of items
    count(type) {
        return this.get(type).length;
    },

    // Get sample data for initialization
    getSampleData() {
        return {
            hms_patients: [
                {
                    id: 'PAT-001',
                    name: 'John Doe',
                    email: 'john.doe@email.com',
                    phone: '(555) 123-4567',
                    gender: 'Male',
                    age: 45,
                    bloodGroup: 'A+',
                    address: '123 Main Street, New York, NY 10001',
                    disease: 'Hypertension',
                    doctorId: 'STF-001',
                    doctorName: 'Dr. Sarah Wilson',
                    status: 'Active',
                    lastVisit: '2026-07-20',
                    registeredDate: '2026-01-15',
                    notes: 'Regular checkup required every month',
                    createdAt: '2026-01-15T08:00:00.000Z'
                },
                {
                    id: 'PAT-002',
                    name: 'Emily Johnson',
                    email: 'emily.j@email.com',
                    phone: '(555) 234-5678',
                    gender: 'Female',
                    age: 32,
                    bloodGroup: 'O+',
                    address: '456 Oak Avenue, Los Angeles, CA 90001',
                    disease: 'Diabetes Type 2',
                    doctorId: 'STF-002',
                    doctorName: 'Dr. Michael Chen',
                    status: 'Active',
                    lastVisit: '2026-07-18',
                    registeredDate: '2026-02-20',
                    notes: 'Monitoring blood sugar levels',
                    createdAt: '2026-02-20T09:30:00.000Z'
                },
                {
                    id: 'PAT-003',
                    name: 'Robert Williams',
                    email: 'r.williams@email.com',
                    phone: '(555) 345-6789',
                    gender: 'Male',
                    age: 58,
                    bloodGroup: 'B-',
                    address: '789 Pine Road, Chicago, IL 60007',
                    disease: 'Coronary Artery Disease',
                    doctorId: 'STF-001',
                    doctorName: 'Dr. Sarah Wilson',
                    status: 'Critical',
                    lastVisit: '2026-07-22',
                    registeredDate: '2026-03-10',
                    notes: 'Scheduled for angiography',
                    createdAt: '2026-03-10T10:00:00.000Z'
                },
                {
                    id: 'PAT-004',
                    name: 'Sophia Martinez',
                    email: 'sophia.m@email.com',
                    phone: '(555) 456-7890',
                    gender: 'Female',
                    age: 28,
                    bloodGroup: 'AB+',
                    address: '321 Elm Street, Houston, TX 77001',
                    disease: 'Asthma',
                    doctorId: 'STF-003',
                    doctorName: 'Dr. James Rodriguez',
                    status: 'Active',
                    lastVisit: '2026-07-15',
                    registeredDate: '2026-04-05',
                    notes: 'Uses inhaler regularly',
                    createdAt: '2026-04-05T11:00:00.000Z'
                },
                {
                    id: 'PAT-005',
                    name: 'David Brown',
                    email: 'david.b@email.com',
                    phone: '(555) 567-8901',
                    gender: 'Male',
                    age: 65,
                    bloodGroup: 'A-',
                    address: '654 Maple Drive, Phoenix, AZ 85001',
                    disease: 'Arthritis',
                    doctorId: 'STF-002',
                    doctorName: 'Dr. Michael Chen',
                    status: 'Active',
                    lastVisit: '2026-07-10',
                    registeredDate: '2026-01-28',
                    notes: 'Physical therapy twice a week',
                    createdAt: '2026-01-28T13:00:00.000Z'
                }
            ],
            hms_staff: [
                {
                    id: 'STF-001',
                    name: 'Dr. Sarah Wilson',
                    email: 'sarah.wilson@hospital.com',
                    phone: '(555) 111-2222',
                    role: 'Doctor',
                    department: 'Cardiology',
                    specialization: 'Interventional Cardiology',
                    qualification: 'MD, DM Cardiology',
                    experience: 15,
                    gender: 'Female',
                    status: 'Active',
                    joinDate: '2020-06-01',
                    shift: 'Morning',
                    address: '100 Medical Center Blvd, NY',
                    createdAt: '2020-06-01T08:00:00.000Z'
                },
                {
                    id: 'STF-002',
                    name: 'Dr. Michael Chen',
                    email: 'michael.chen@hospital.com',
                    phone: '(555) 222-3333',
                    role: 'Doctor',
                    department: 'General Medicine',
                    specialization: 'Internal Medicine',
                    qualification: 'MD, Internal Medicine',
                    experience: 12,
                    gender: 'Male',
                    status: 'Active',
                    joinDate: '2021-03-15',
                    shift: 'Morning',
                    address: '200 Health Avenue, LA',
                    createdAt: '2021-03-15T08:00:00.000Z'
                },
                {
                    id: 'STF-003',
                    name: 'Dr. James Rodriguez',
                    email: 'james.r@hospital.com',
                    phone: '(555) 333-4444',
                    role: 'Doctor',
                    department: 'Pediatrics',
                    specialization: 'Child Health',
                    qualification: 'MD, Pediatrics',
                    experience: 10,
                    gender: 'Male',
                    status: 'Active',
                    joinDate: '2021-09-01',
                    shift: 'Evening',
                    address: '150 Child Care Road, Houston',
                    createdAt: '2021-09-01T08:00:00.000Z'
                },
                {
                    id: 'STF-004',
                    name: 'Nurse Emily Parker',
                    email: 'emily.parker@hospital.com',
                    phone: '(555) 444-5555',
                    role: 'Nurse',
                    department: 'Emergency',
                    specialization: 'Critical Care',
                    qualification: 'B.Sc Nursing',
                    experience: 8,
                    gender: 'Female',
                    status: 'Active',
                    joinDate: '2022-01-10',
                    shift: 'Rotating',
                    address: '75 Care Lane, Chicago',
                    createdAt: '2022-01-10T08:00:00.000Z'
                },
                {
                    id: 'STF-005',
                    name: 'Lisa Thompson',
                    email: 'lisa.t@hospital.com',
                    phone: '(555) 555-6666',
                    role: 'Receptionist',
                    department: 'Front Desk',
                    specialization: 'Hospital Administration',
                    qualification: 'BBA Healthcare',
                    experience: 5,
                    gender: 'Female',
                    status: 'Active',
                    joinDate: '2023-02-20',
                    shift: 'Morning',
                    address: '20 Main Plaza, NY',
                    createdAt: '2023-02-20T08:00:00.000Z'
                },
                {
                    id: 'STF-006',
                    name: 'Mark Johnson',
                    email: 'mark.j@hospital.com',
                    phone: '(555) 666-7777',
                    role: 'Pharmacist',
                    department: 'Pharmacy',
                    specialization: 'Clinical Pharmacy',
                    qualification: 'Pharm.D',
                    experience: 7,
                    gender: 'Male',
                    status: 'Active',
                    joinDate: '2022-06-15',
                    shift: 'Morning',
                    address: '55 Pharmacy Street, Boston',
                    createdAt: '2022-06-15T08:00:00.000Z'
                }
            ],
            hms_appointments: [
                {
                    id: 'APT-001',
                    patientId: 'PAT-001',
                    patientName: 'John Doe',
                    doctorId: 'STF-001',
                    doctorName: 'Dr. Sarah Wilson',
                    department: 'Cardiology',
                    date: '2026-07-25',
                    time: '09:00 AM',
                    type: 'Checkup',
                    status: 'Scheduled',
                    notes: 'Regular blood pressure check',
                    createdAt: '2026-07-20T10:00:00.000Z'
                },
                {
                    id: 'APT-002',
                    patientId: 'PAT-002',
                    patientName: 'Emily Johnson',
                    doctorId: 'STF-002',
                    doctorName: 'Dr. Michael Chen',
                    department: 'General Medicine',
                    date: '2026-07-25',
                    time: '10:30 AM',
                    type: 'Follow-up',
                    status: 'Scheduled',
                    notes: 'Diabetes follow-up',
                    createdAt: '2026-07-19T14:00:00.000Z'
                },
                {
                    id: 'APT-003',
                    patientId: 'PAT-003',
                    patientName: 'Robert Williams',
                    doctorId: 'STF-001',
                    doctorName: 'Dr. Sarah Wilson',
                    department: 'Cardiology',
                    date: '2026-07-24',
                    time: '02:00 PM',
                    type: 'Procedure',
                    status: 'Completed',
                    notes: 'Angiography procedure',
                    createdAt: '2026-07-18T09:00:00.000Z'
                },
                {
                    id: 'APT-004',
                    patientId: 'PAT-004',
                    patientName: 'Sophia Martinez',
                    doctorId: 'STF-003',
                    doctorName: 'Dr. James Rodriguez',
                    department: 'Pediatrics',
                    date: '2026-07-26',
                    time: '11:00 AM',
                    type: 'Consultation',
                    status: 'Scheduled',
                    notes: 'Asthma consultation',
                    createdAt: '2026-07-22T11:00:00.000Z'
                },
                {
                    id: 'APT-005',
                    patientId: 'PAT-005',
                    patientName: 'David Brown',
                    doctorId: 'STF-002',
                    doctorName: 'Dr. Michael Chen',
                    department: 'General Medicine',
                    date: '2026-07-23',
                    time: '03:30 PM',
                    type: 'Checkup',
                    status: 'Cancelled',
                    notes: 'Patient cancelled due to emergency',
                    createdAt: '2026-07-15T16:00:00.000Z'
                }
            ],
            hms_departments: [
                {
                    id: 'DEP-001',
                    name: 'Cardiology',
                    hod: 'Dr. Sarah Wilson',
                    description: 'Heart and cardiovascular system diagnosis and treatment',
                    rooms: 25,
                    beds: 50,
                    availableBeds: 12,
                    phone: 'Ext. 2101',
                    location: 'Floor 2, East Wing',
                    status: 'Active',
                    createdAt: '2026-01-01T08:00:00.000Z'
                },
                {
                    id: 'DEP-002',
                    name: 'General Medicine',
                    hod: 'Dr. Michael Chen',
                    description: 'Comprehensive adult healthcare and internal medicine',
                    rooms: 35,
                    beds: 70,
                    availableBeds: 20,
                    phone: 'Ext. 2102',
                    location: 'Floor 3, West Wing',
                    status: 'Active',
                    createdAt: '2026-01-01T08:00:00.000Z'
                },
                {
                    id: 'DEP-003',
                    name: 'Pediatrics',
                    hod: 'Dr. James Rodriguez',
                    description: 'Medical care for infants, children, and adolescents',
                    rooms: 20,
                    beds: 40,
                    availableBeds: 15,
                    phone: 'Ext. 2103',
                    location: 'Floor 4, East Wing',
                    status: 'Active',
                    createdAt: '2026-01-01T08:00:00.000Z'
                },
                {
                    id: 'DEP-004',
                    name: 'Emergency',
                    hod: 'Dr. Lisa Park',
                    description: '24/7 emergency medical services and trauma care',
                    rooms: 15,
                    beds: 30,
                    availableBeds: 5,
                    phone: 'Ext. 2999',
                    location: 'Ground Floor',
                    status: 'Active',
                    createdAt: '2026-01-01T08:00:00.000Z'
                },
                {
                    id: 'DEP-005',
                    name: 'Orthopedics',
                    hod: 'Dr. Robert Taylor',
                    description: 'Diagnosis and treatment of musculoskeletal conditions',
                    rooms: 18,
                    beds: 36,
                    availableBeds: 8,
                    phone: 'Ext. 2105',
                    location: 'Floor 5, South Wing',
                    status: 'Active',
                    createdAt: '2026-01-01T08:00:00.000Z'
                }
            ],
            hms_activities: [
                {
                    id: 'ACT-001',
                    description: 'System initialized with sample data',
                    type: 'success',
                    icon: '✅',
                    timestamp: new Date().toISOString(),
                    timeAgo: 'Just now'
                },
                {
                    id: 'ACT-002',
                    description: 'Hospital Management System ready',
                    type: 'info',
                    icon: 'ℹ️',
                    timestamp: new Date(Date.now() - 60000).toISOString(),
                    timeAgo: '1m ago'
                }
            ]
        };
    }
};

// Initialize storage on script load
Storage.init();
