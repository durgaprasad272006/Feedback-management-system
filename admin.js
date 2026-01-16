// Admin Dashboard Logic
class AdminApp {
    constructor() {
        this.currentSemester = '1';
        this.charts = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Sidebar navigation
        document.querySelectorAll('#admin-view .sidebar-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchSection(e.currentTarget.dataset.section);
            });
        });

        // Add subject form
        document.getElementById('add-subject-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addSubject();
        });

        // Semester tabs
        document.querySelectorAll('.semester-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchSemester(e.currentTarget.dataset.semester);
            });
        });
    }

    switchSection(section) {
        // Update sidebar buttons
        document.querySelectorAll('#admin-view .sidebar-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`#admin-view [data-section="${section}"]`).classList.add('active');

        // Update content sections
        document.querySelectorAll('#admin-view .content-section').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        // Load data for the section
        if (section === 'manage-subjects') {
            this.loadSubjects();
        } else if (section === 'view-all-feedback') {
            this.loadAllFeedback();
        } else if (section === 'performance-analytics') {
            this.loadAnalytics();
        }
    }

    addSubject() {
        const semester = document.getElementById('subject-semester').value;
        const subjectName = document.getElementById('subject-name').value.trim();
        const successDiv = document.getElementById('add-subject-success');

        if (!semester || !subjectName) {
            alert('Please fill in all fields');
            return;
        }

        const added = dataStore.addSubject(semester, subjectName);

        if (added) {
            window.app.showMessage('add-subject-success', 'Subject added successfully!', 'success');
            document.getElementById('add-subject-form').reset();

            // Reload subjects if viewing the same semester
            if (this.currentSemester === semester) {
                this.displaySubjects(semester);
            }

            // Update faculty filter options
            if (window.facultyApp) {
                window.facultyApp.loadSubjectOptions();
            }
        } else {
            alert('Subject already exists in this semester');
        }
    }

    switchSemester(semester) {
        this.currentSemester = semester;

        // Update tab buttons
        document.querySelectorAll('.semester-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-semester="${semester}"]`).classList.add('active');

        // Display subjects for this semester
        this.displaySubjects(semester);
    }

    loadSubjects() {
        this.displaySubjects(this.currentSemester);
    }

    displaySubjects(semester) {
        const subjectsDisplay = document.getElementById('subjects-display');
        const subjects = dataStore.getSubjectsBySemester(semester);

        if (subjects.length === 0) {
            subjectsDisplay.innerHTML = '<p style="color: var(--muted-text); text-align: center; padding: 2rem;">No subjects added for this semester yet.</p>';
            return;
        }

        subjectsDisplay.innerHTML = subjects.map(subject => `
            <div class="subject-item">
                <span class="subject-name">${subject}</span>
                <button class="delete-subject" onclick="window.adminApp.deleteSubject('${semester}', '${subject}')" title="Delete subject">
                    ✕
                </button>
            </div>
        `).join('');
    }

    deleteSubject(semester, subjectName) {
        if (confirm(`Are you sure you want to delete "${subjectName}"?`)) {
            dataStore.deleteSubject(semester, subjectName);
            this.displaySubjects(semester);

            // Update faculty filter options
            if (window.facultyApp) {
                window.facultyApp.loadSubjectOptions();
            }
        }
    }

    loadAllFeedback() {
        const feedbackList = document.getElementById('admin-feedback-list');
        const allFeedback = dataStore.getFeedback();

        if (allFeedback.length === 0) {
            feedbackList.innerHTML = '<p style="color: var(--muted-text); text-align: center; padding: 2rem;">No feedback submitted yet.</p>';
            return;
        }

        // Sort by submission date (newest first)
        allFeedback.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

        feedbackList.innerHTML = allFeedback.map(f => `
            <div class="feedback-card">
                <div class="feedback-header">
                    <div>
                        <div class="feedback-subject">${f.subject}</div>
                        <div class="feedback-meta">
                            <span>${f.userName} (${f.usn})</span>
                            <span>•</span>
                            <span>Faculty: ${f.facultyName}</span>
                            <span>•</span>
                            <span>Sem ${f.semester}</span>
                            <span>•</span>
                            <span>${f.academicYear}</span>
                        </div>
                    </div>
                    <div class="feedback-rating">${'★'.repeat(f.rating)}${'☆'.repeat(5 - f.rating)}</div>
                </div>
                ${f.comments ? `<div class="feedback-comments">${f.comments}</div>` : ''}
                <div style="color: var(--muted-text); font-size: 0.85rem; margin-top: 0.5rem;">
                    Submitted: ${new Date(f.submittedAt).toLocaleString()}
                </div>
            </div>
        `).join('');
    }

    loadAnalytics() {
        const users = dataStore.getUsers();
        const feedback = dataStore.getFeedback();

        const students = users.filter(u => u.role === 'student').length;
        const faculty = users.filter(u => u.role === 'faculty').length;
        const avgRating = feedback.length > 0 ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : '0.0';

        document.getElementById('admin-total-students').textContent = students;
        document.getElementById('admin-total-faculty').textContent = faculty;
        document.getElementById('admin-total-feedback').textContent = feedback.length;
        document.getElementById('admin-avg-rating').textContent = avgRating;

        this.renderAdminCharts(feedback);
    }

    renderAdminCharts(feedback) {
        if (feedback.length === 0) return;
        Object.values(this.charts).forEach(c => { if (c) c.destroy(); });

        const colors = { purple: 'rgba(102,126,234,0.8)', pink: 'rgba(245,87,108,0.8)', blue: 'rgba(79,172,254,0.8)', green: 'rgba(52,211,153,0.8)', yellow: 'rgba(251,191,36,0.8)' };
        const opts = { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: '#e4e4e7', font: { family: 'Inter', size: 12 } } } }, scales: { y: { ticks: { color: '#a1a1aa' }, grid: { color: 'rgba(255,255,255,0.1)' } }, x: { ticks: { color: '#a1a1aa' }, grid: { color: 'rgba(255,255,255,0.1)' } } } };

        const semDist = {};
        feedback.forEach(f => semDist[f.semester] = (semDist[f.semester] || 0) + 1);
        this.charts.semester = new Chart(document.getElementById('adminSemesterChart'), {
            type: 'bar', data: { labels: Object.keys(semDist).map(s => `Sem ${s}`), datasets: [{ label: 'Feedback Count', data: Object.values(semDist), backgroundColor: colors.blue, borderColor: '#4facfe', borderWidth: 2 }] }, options: opts
        });

        const ratingDist = [0, 0, 0, 0, 0];
        feedback.forEach(f => ratingDist[f.rating - 1]++);
        this.charts.rating = new Chart(document.getElementById('adminRatingChart'), {
            type: 'doughnut', data: { labels: ['1★', '2★', '3★', '4★', '5★'], datasets: [{ data: ratingDist, backgroundColor: [colors.pink, 'rgba(251,146,60,0.8)', colors.yellow, colors.blue, colors.green] }] }, options: { ...opts, scales: {} }
        });

        const subRatings = {};
        feedback.forEach(f => { if (!subRatings[f.subject]) subRatings[f.subject] = { total: 0, count: 0 }; subRatings[f.subject].total += f.rating; subRatings[f.subject].count++; });
        const topSubs = Object.entries(subRatings).map(([s, v]) => ({ sub: s, avg: v.total / v.count })).sort((a, b) => b.avg - a.avg).slice(0, 10);
        this.charts.topSubjects = new Chart(document.getElementById('adminTopSubjectsChart'), {
            type: 'bar', data: { labels: topSubs.map(s => s.sub), datasets: [{ label: 'Avg Rating', data: topSubs.map(s => s.avg.toFixed(2)), backgroundColor: colors.green, borderColor: '#34d399', borderWidth: 2 }] }, options: { ...opts, indexAxis: 'y', scales: { x: { ...opts.scales.x, max: 5 }, y: opts.scales.y } }
        });

        const timeline = {};
        feedback.forEach(f => { const d = new Date(f.submittedAt).toLocaleDateString(); timeline[d] = (timeline[d] || 0) + 1; });
        const timeLabels = Object.keys(timeline).sort();
        this.charts.timeline = new Chart(document.getElementById('adminTimelineChart'), {
            type: 'line', data: { labels: timeLabels, datasets: [{ label: 'Submissions', data: timeLabels.map(d => timeline[d]), backgroundColor: 'rgba(102,126,234,0.2)', borderColor: '#667eea', borderWidth: 3, fill: true, tension: 0.4 }] }, options: opts
        });
    }
}

// Initialize admin app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.adminApp = new AdminApp();
});
