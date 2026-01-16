// Student Dashboard Logic
class StudentApp {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Sidebar navigation
        document.querySelectorAll('#student-view .sidebar-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchSection(e.currentTarget.dataset.section);
            });
        });

        // Semester change - load subjects
        document.getElementById('semester').addEventListener('change', (e) => {
            this.loadSubjects(e.target.value);
        });

        // Subject selection logic
        document.getElementById('predefined-subject').addEventListener('change', (e) => {
            if (e.target.value) {
                document.getElementById('custom-subject').value = '';
                document.getElementById('custom-subject').disabled = true;
            } else {
                document.getElementById('custom-subject').disabled = false;
            }
        });

        document.getElementById('custom-subject').addEventListener('input', (e) => {
            if (e.target.value) {
                document.getElementById('predefined-subject').value = '';
                document.getElementById('predefined-subject').disabled = true;
            } else {
                document.getElementById('predefined-subject').disabled = false;
            }
        });

        // Star rating
        document.querySelectorAll('.star-rating input').forEach(input => {
            input.addEventListener('change', (e) => {
                const rating = e.target.value;
                const ratingText = ['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
                document.getElementById('rating-text').textContent = ratingText[rating - 1];
            });
        });

        // Feedback form submission
        document.getElementById('feedback-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitFeedback();
        });
    }

    switchSection(section) {
        // Update sidebar buttons
        document.querySelectorAll('#student-view .sidebar-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`#student-view [data-section="${section}"]`).classList.add('active');

        // Update content sections
        document.querySelectorAll('#student-view .content-section').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        // Load data for the section
        if (section === 'feedback-history') {
            this.loadFeedbackHistory();
        }
    }

    loadUserData() {
        const sessionData = sessionStorage.getItem('currentUser');
        if (sessionData) {
            this.currentUser = JSON.parse(sessionData);
        }
    }

    loadSubjects(semester) {
        const subjectSelect = document.getElementById('predefined-subject');
        subjectSelect.innerHTML = '<option value="">Select from predefined subjects</option>';

        if (semester) {
            const subjects = dataStore.getSubjectsBySemester(semester);
            subjects.forEach(subject => {
                const option = document.createElement('option');
                option.value = subject;
                option.textContent = subject;
                subjectSelect.appendChild(option);
            });
        }
    }

    submitFeedback() {
        const academicYear = document.getElementById('academic-year').value;
        const semester = document.getElementById('semester').value;
        const predefinedSubject = document.getElementById('predefined-subject').value;
        const customSubject = document.getElementById('custom-subject').value;
        const facultyName = document.getElementById('faculty-name').value;
        const rating = document.querySelector('.star-rating input:checked')?.value;
        const comments = document.getElementById('comments').value;

        // Determine which subject to use
        const subject = predefinedSubject || customSubject;

        if (!subject) {
            alert('Please select or enter a subject name');
            return;
        }

        if (!rating) {
            alert('Please select a rating');
            return;
        }

        const feedbackData = {
            userId: this.currentUser.id,
            userName: this.currentUser.name,
            usn: this.currentUser.usn,
            academicYear,
            semester,
            subject,
            facultyName,
            rating: parseInt(rating),
            comments
        };

        dataStore.addFeedback(feedbackData);

        // Show success message
        window.app.showMessage('feedback-success', 'Feedback submitted successfully!', 'success');

        // Reset form
        document.getElementById('feedback-form').reset();
        document.getElementById('predefined-subject').disabled = false;
        document.getElementById('custom-subject').disabled = false;
        document.getElementById('rating-text').textContent = 'Select a rating';
    }

    loadFeedbackHistory() {
        const historyList = document.getElementById('history-list');
        const feedback = dataStore.getFeedbackByUser(this.currentUser.id);

        if (feedback.length === 0) {
            historyList.innerHTML = '<p style="color: var(--muted-text); text-align: center;">No feedback submitted yet.</p>';
            return;
        }

        // Sort by submission date (newest first)
        feedback.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

        historyList.innerHTML = feedback.map(f => `
            <div class="feedback-card">
                <div class="feedback-header">
                    <div>
                        <div class="feedback-subject">${f.subject}</div>
                        <div class="feedback-meta">
                            <span>Faculty: ${f.facultyName}</span>
                            <span>•</span>
                            <span>Semester ${f.semester}</span>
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
}

// Initialize student app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.studentApp = new StudentApp();
});
