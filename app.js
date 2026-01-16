// Main Application Logic
class FeedbackApp {
    constructor() {
        this.currentUser = null;
        this.currentView = 'auth';
        this.init();
    }

    init() {
        this.checkSession();
        this.setupEventListeners();
    }

    checkSession() {
        const sessionData = sessionStorage.getItem('currentUser');
        if (sessionData) {
            this.currentUser = JSON.parse(sessionData);
            this.showDashboard(this.currentUser.role);
        }
    }

    setupEventListeners() {
        // Auth tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form
        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Role selection for conditional fields
        document.getElementById('reg-role').addEventListener('change', (e) => {
            const studentFields = document.getElementById('student-fields');
            if (e.target.value === 'student') {
                studentFields.classList.add('active');
                document.getElementById('reg-usn').required = true;
            } else {
                studentFields.classList.remove('active');
                document.getElementById('reg-usn').required = false;
            }
        });

        // Logout buttons
        document.getElementById('student-logout').addEventListener('click', () => this.logout());
        document.getElementById('faculty-logout').addEventListener('click', () => this.logout());
        document.getElementById('admin-logout').addEventListener('click', () => this.logout());
    }

    switchTab(tab) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tab}-tab`).classList.add('active');
    }

    handleLogin() {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        const errorDiv = document.getElementById('login-error');

        const user = dataStore.authenticateUser(username, password);

        if (user) {
            this.currentUser = user;
            sessionStorage.setItem('currentUser', JSON.stringify(user));
            this.showDashboard(user.role);
            errorDiv.classList.remove('show');
        } else {
            errorDiv.textContent = 'Invalid username or password';
            errorDiv.classList.add('show');
        }
    }

    handleRegister() {
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;
        const name = document.getElementById('reg-name').value;
        const role = document.getElementById('reg-role').value;
        const usn = document.getElementById('reg-usn').value;
        const errorDiv = document.getElementById('register-error');

        // Check if username already exists
        if (dataStore.findUserByUsername(username)) {
            errorDiv.textContent = 'Username already exists';
            errorDiv.classList.add('show');
            return;
        }

        // Validate student USN
        if (role === 'student' && !usn) {
            errorDiv.textContent = 'USN is required for students';
            errorDiv.classList.add('show');
            return;
        }

        const userData = {
            username,
            password,
            name,
            role,
            ...(role === 'student' && { usn })
        };

        const user = dataStore.addUser(userData);

        // Auto login after registration
        this.currentUser = { ...user, password: undefined };
        sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.showDashboard(user.role);
    }

    showDashboard(role) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Show appropriate dashboard
        switch (role) {
            case 'student':
                document.getElementById('student-view').classList.add('active');
                document.getElementById('student-name').textContent = this.currentUser.name;
                if (window.studentApp) {
                    window.studentApp.loadUserData();
                }
                break;
            case 'faculty':
                document.getElementById('faculty-view').classList.add('active');
                document.getElementById('faculty-name').textContent = this.currentUser.name;
                if (window.facultyApp) {
                    window.facultyApp.loadReports();
                }
                break;
            case 'admin':
                document.getElementById('admin-view').classList.add('active');
                document.getElementById('admin-name').textContent = this.currentUser.name;
                if (window.adminApp) {
                    window.adminApp.loadSubjects();
                }
                break;
        }
    }

    logout() {
        this.currentUser = null;
        sessionStorage.removeItem('currentUser');

        // Reset forms
        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();

        // Show auth view
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById('auth-view').classList.add('active');
    }

    showMessage(elementId, message, type = 'success') {
        const element = document.getElementById(elementId);
        element.textContent = message;
        element.classList.add('show');

        setTimeout(() => {
            element.classList.remove('show');
        }, 3000);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FeedbackApp();
});
