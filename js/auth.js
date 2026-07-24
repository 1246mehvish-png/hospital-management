/* ============================================================
   Hospital Management System - Authentication Module
   Description: Handles login, registration, and session management
   ============================================================ */

const Auth = {
    // Current logged in user
    currentUser: null,

    // Initialize auth
    init() {
        this.currentUser = this.getSession();
    },

    // Register a new user
    register(name, email, password, role = 'Admin') {
        const users = Storage.get('users');

        // Check if email already exists
        if (users.some(u => u.email === email)) {
            return { success: false, message: 'An account with this email already exists.' };
        }

        const user = {
            id: Storage.generateId('users'),
            name,
            email,
            password: this.hashPassword(password),
            role,
            avatar: name.charAt(0).toUpperCase(),
            createdAt: new Date().toISOString()
        };

        users.push(user);
        Storage.set('users', users);

        Storage.logActivity(`New user registered: ${name}`, 'success');
        return { success: true, message: 'Account created successfully! Please login.' };
    },

    // Login user
    login(email, password) {
        const users = Storage.get('users');
        const user = users.find(u => u.email === email && u.password === this.hashPassword(password));

        if (!user) {
            return { success: false, message: 'Invalid email or password.' };
        }

        this.setSession(user);
        Storage.logActivity(`User logged in: ${user.name}`, 'info');
        return { success: true, user };
    },

    // Logout user
    logout() {
        if (this.currentUser) {
            Storage.logActivity(`User logged out: ${this.currentUser.name}`, 'info');
        }
        localStorage.removeItem('hms_current_user');
        this.currentUser = null;
    },

    // Set session
    setSession(user) {
        const session = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar || user.name.charAt(0).toUpperCase()
        };
        localStorage.setItem('hms_current_user', JSON.stringify(session));
        this.currentUser = session;
    },

    // Get current session
    getSession() {
        const data = localStorage.getItem('hms_current_user');
        return data ? JSON.parse(data) : null;
    },

    // Check if user is logged in
    isLoggedIn() {
        return this.currentUser !== null;
    },

    // Simple hash function (for demo purposes)
    hashPassword(password) {
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return 'hashed_' + Math.abs(hash).toString(16);
    },

    // Redirect to login if not authenticated
    requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }
        return true;
    },

    // Get current user
    getUser() {
        return this.currentUser;
    },

    // Add a default admin account if none exists
    ensureDefaultAdmin() {
        const users = Storage.get('users');
        if (users.length === 0) {
            this.register('Admin User', 'admin@hospital.com', 'admin123', 'Admin');
        }
    }
};

// Initialize authentication
Auth.init();
Auth.ensureDefaultAdmin();
