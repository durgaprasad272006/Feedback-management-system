// Data Store - JSON-based data persistence using LocalStorage
class DataStore {
    constructor() {
        this.STORAGE_KEYS = {
            USERS: 'college_feedback_users',
            FEEDBACK: 'college_feedback_data',
            SUBJECTS: 'college_feedback_subjects'
        };
        this.initializeData();
    }

    initializeData() {
        // Initialize users if not exists
        if (!localStorage.getItem(this.STORAGE_KEYS.USERS)) {
            const defaultUsers = [];
            this.saveUsers(defaultUsers);
        }

        // Initialize feedback if not exists
        if (!localStorage.getItem(this.STORAGE_KEYS.FEEDBACK)) {
            const defaultFeedback = [];
            this.saveFeedback(defaultFeedback);
        }

        // Initialize subjects with predefined data
        if (!localStorage.getItem(this.STORAGE_KEYS.SUBJECTS)) {
            const defaultSubjects = {
                "1": ["Mathematics-I", "Physics", "Chemistry", "Engineering Graphics", "Basic Electrical Engineering"],
                "2": ["Mathematics-II", "Electronics", "Programming in C", "Engineering Mechanics", "Environmental Studies"],
                "3": ["Data Structures", "Digital Electronics", "Computer Organization", "Discrete Mathematics", "Object Oriented Programming"],
                "4": ["Algorithms", "Database Management Systems", "Operating Systems", "Microprocessors", "Theory of Computation"],
                "5": ["Computer Networks", "Software Engineering", "Web Technologies", "Machine Learning", "Compiler Design"],
                "6": ["Cloud Computing", "Artificial Intelligence", "Mobile Application Development", "Information Security", "Big Data Analytics"],
                "7": ["Internet of Things", "Blockchain Technology", "Natural Language Processing", "Computer Vision", "Elective-I"],
                "8": ["Project Work", "Internship", "Seminar", "Elective-II", "Elective-III"]
            };
            this.saveSubjects(defaultSubjects);
        }
    }

    // User Management
    getUsers() {
        const data = localStorage.getItem(this.STORAGE_KEYS.USERS);
        return data ? JSON.parse(data) : [];
    }

    saveUsers(users) {
        localStorage.setItem(this.STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    addUser(user) {
        const users = this.getUsers();
        user.id = Date.now().toString();
        user.createdAt = new Date().toISOString();
        users.push(user);
        this.saveUsers(users);
        return user;
    }

    findUserByUsername(username) {
        const users = this.getUsers();
        return users.find(u => u.username === username);
    }

    authenticateUser(username, password) {
        const user = this.findUserByUsername(username);
        if (user && user.password === password) {
            return { ...user, password: undefined }; // Don't return password
        }
        return null;
    }

    // Feedback Management
    getFeedback() {
        const data = localStorage.getItem(this.STORAGE_KEYS.FEEDBACK);
        return data ? JSON.parse(data) : [];
    }

    saveFeedback(feedback) {
        localStorage.setItem(this.STORAGE_KEYS.FEEDBACK, JSON.stringify(feedback));
    }

    addFeedback(feedbackData) {
        const feedback = this.getFeedback();
        feedbackData.id = Date.now().toString();
        feedbackData.submittedAt = new Date().toISOString();
        feedback.push(feedbackData);
        this.saveFeedback(feedback);
        return feedbackData;
    }

    getFeedbackByUser(userId) {
        const feedback = this.getFeedback();
        return feedback.filter(f => f.userId === userId);
    }

    getFeedbackFiltered(filters) {
        let feedback = this.getFeedback();
        
        if (filters.academicYear) {
            feedback = feedback.filter(f => f.academicYear === filters.academicYear);
        }
        
        if (filters.semester) {
            feedback = feedback.filter(f => f.semester === filters.semester);
        }
        
        if (filters.subject) {
            feedback = feedback.filter(f => f.subject === filters.subject);
        }
        
        return feedback;
    }

    // Subject Management
    getSubjects() {
        const data = localStorage.getItem(this.STORAGE_KEYS.SUBJECTS);
        return data ? JSON.parse(data) : {};
    }

    saveSubjects(subjects) {
        localStorage.setItem(this.STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    }

    getSubjectsBySemester(semester) {
        const subjects = this.getSubjects();
        return subjects[semester] || [];
    }

    addSubject(semester, subjectName) {
        const subjects = this.getSubjects();
        if (!subjects[semester]) {
            subjects[semester] = [];
        }
        if (!subjects[semester].includes(subjectName)) {
            subjects[semester].push(subjectName);
            this.saveSubjects(subjects);
            return true;
        }
        return false;
    }

    deleteSubject(semester, subjectName) {
        const subjects = this.getSubjects();
        if (subjects[semester]) {
            subjects[semester] = subjects[semester].filter(s => s !== subjectName);
            this.saveSubjects(subjects);
            return true;
        }
        return false;
    }

    getAllSubjects() {
        const subjects = this.getSubjects();
        const allSubjects = new Set();
        Object.values(subjects).forEach(semesterSubjects => {
            semesterSubjects.forEach(subject => allSubjects.add(subject));
        });
        return Array.from(allSubjects).sort();
    }

    // Export data as JSON
    exportData() {
        return {
            users: this.getUsers(),
            feedback: this.getFeedback(),
            subjects: this.getSubjects(),
            exportedAt: new Date().toISOString()
        };
    }

    // Import data from JSON
    importData(data) {
        if (data.users) this.saveUsers(data.users);
        if (data.feedback) this.saveFeedback(data.feedback);
        if (data.subjects) this.saveSubjects(data.subjects);
    }

    // Clear all data (for testing)
    clearAllData() {
        localStorage.removeItem(this.STORAGE_KEYS.USERS);
        localStorage.removeItem(this.STORAGE_KEYS.FEEDBACK);
        localStorage.removeItem(this.STORAGE_KEYS.SUBJECTS);
        this.initializeData();
    }
}

// Initialize global data store
const dataStore = new DataStore();
