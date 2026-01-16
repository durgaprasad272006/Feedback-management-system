class FacultyApp {
    constructor() {
        this.currentFilters = {
            academicYear: '',
            semester: '',
            subject: ''
        };
        this.charts = {}; // Store chart instances
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSubjectOptions();
    }

    setupEventListeners() {
        // Apply filters button
        document.getElementById('apply-filters').addEventListener('click', () => {
            this.applyFilters();
        });
    }

    loadSubjectOptions() {
        const subjectSelect = document.getElementById('filter-subject');
        const allSubjects = dataStore.getAllSubjects();

        subjectSelect.innerHTML = '<option value="">All Subjects</option>';
        allSubjects.forEach(subject => {
            const option = document.createElement('option');
            option.value = subject;
            option.textContent = subject;
            subjectSelect.appendChild(option);
        });
    }

    applyFilters() {
        this.currentFilters = {
            academicYear: document.getElementById('filter-year').value,
            semester: document.getElementById('filter-semester').value,
            subject: document.getElementById('filter-subject').value
        };
        this.loadReports();
    }

    loadReports() {
        const feedback = dataStore.getFeedbackFiltered(this.currentFilters);

        // Update statistics
        this.updateStatistics(feedback);

        // Render charts
        this.renderCharts(feedback);

        // Display feedback reports
        this.displayReports(feedback);
    }

    updateStatistics(feedback) {
        const totalFeedback = feedback.length;
        const avgRating = totalFeedback > 0
            ? (feedback.reduce((sum, f) => sum + f.rating, 0) / totalFeedback).toFixed(1)
            : '0.0';
        const uniqueSubjects = new Set(feedback.map(f => f.subject)).size;

        document.getElementById('total-feedback').textContent = totalFeedback;
        document.getElementById('avg-rating').textContent = avgRating;
        document.getElementById('total-subjects').textContent = uniqueSubjects;
    }

    displayReports(feedback) {
        const reportsList = document.getElementById('feedback-reports');

        if (feedback.length === 0) {
            reportsList.innerHTML = '<p style="color: var(--muted-text); text-align: center; padding: 2rem;">No feedback found for the selected filters.</p>';
            return;
        }

        // Group feedback by subject and faculty
        const grouped = this.groupFeedback(feedback);

        reportsList.innerHTML = Object.entries(grouped).map(([key, items]) => {
            const [subject, faculty] = key.split('|||');
            const avgRating = (items.reduce((sum, f) => sum + f.rating, 0) / items.length).toFixed(1);
            const ratingDistribution = this.getRatingDistribution(items);

            return `
                <div class="feedback-card">
                    <div class="feedback-header">
                        <div>
                            <div class="feedback-subject">${subject}</div>
                            <div class="feedback-meta">
                                <span>Faculty: ${faculty}</span>
                                <span>•</span>
                                <span>${items.length} feedback(s)</span>
                            </div>
                        </div>
                        <div>
                            <div class="feedback-rating" style="font-size: 1.5rem;">${'★'.repeat(Math.round(avgRating))}${'☆'.repeat(5 - Math.round(avgRating))}</div>
                            <div style="text-align: center; color: var(--muted-text); font-size: 0.9rem;">${avgRating} / 5.0</div>
                        </div>
                    </div>
                    
                    <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--glass-border);">
                        <div style="font-weight: 500; margin-bottom: 0.5rem;">Rating Distribution:</div>
                        <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                            ${ratingDistribution.map((count, index) => `
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <span style="color: #fbbf24;">${index + 1}★</span>
                                    <span style="color: var(--muted-text);">${count}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    ${this.renderComments(items)}
                </div>
            `;
        }).join('');
    }

    groupFeedback(feedback) {
        const grouped = {};
        feedback.forEach(f => {
            const key = `${f.subject}|||${f.facultyName}`;
            if (!grouped[key]) {
                grouped[key] = [];
            }
            grouped[key].push(f);
        });
        return grouped;
    }

    getRatingDistribution(items) {
        const distribution = [0, 0, 0, 0, 0];
        items.forEach(f => {
            distribution[f.rating - 1]++;
        });
        return distribution;
    }

    renderComments(items) {
        const withComments = items.filter(f => f.comments);
        if (withComments.length === 0) return '';

        return `
            <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--glass-border);">
                <div style="font-weight: 500; margin-bottom: 0.5rem;">Student Comments:</div>
                <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                    ${withComments.slice(0, 3).map(f => `
                        <div style="background: var(--dark-card); padding: 0.75rem; border-radius: var(--radius-sm); font-size: 0.9rem;">
                            <div style="color: var(--light-text);">"${f.comments}"</div>
                            <div style="color: var(--muted-text); font-size: 0.8rem; margin-top: 0.25rem;">
                                - ${f.userName} (${f.usn})
                            </div>
                        </div>
                    `).join('')}
                    ${withComments.length > 3 ? `<div style="color: var(--muted-text); font-size: 0.85rem;">+${withComments.length - 3} more comments</div>` : ''}
                </div>
            </div>
        `;
    }

    renderCharts(feedback) {
        if (feedback.length === 0) return;

        Object.values(this.charts).forEach(chart => { if (chart) chart.destroy(); });

        const colors = {
            purple: 'rgba(102, 126, 234, 0.8)', pink: 'rgba(245, 87, 108, 0.8)',
            blue: 'rgba(79, 172, 254, 0.8)', green: 'rgba(52, 211, 153, 0.8)',
            yellow: 'rgba(251, 191, 36, 0.8)', purpleBorder: '#667eea',
            pinkBorder: '#f5576c', blueBorder: '#4facfe', greenBorder: '#34d399', yellowBorder: '#fbbf24'
        };

        const opts = {
            responsive: true, maintainAspectRatio: true,
            plugins: { legend: { labels: { color: '#e4e4e7', font: { family: 'Inter', size: 12 } } } },
            scales: {
                y: { ticks: { color: '#a1a1aa', font: { family: 'Inter' } }, grid: { color: 'rgba(255,255,255,0.1)' } },
                x: { ticks: { color: '#a1a1aa', font: { family: 'Inter' } }, grid: { color: 'rgba(255,255,255,0.1)' } }
            }
        };

        const ratingDist = [0, 0, 0, 0, 0];
        feedback.forEach(f => ratingDist[f.rating - 1]++);
        this.charts.rating = new Chart(document.getElementById('ratingChart'), {
            type: 'bar',
            data: {
                labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
                datasets: [{
                    label: 'Ratings', data: ratingDist,
                    backgroundColor: [colors.pink, 'rgba(251,146,60,0.8)', colors.yellow, colors.blue, colors.green],
                    borderColor: [colors.pinkBorder, '#fb923c', colors.yellowBorder, colors.blueBorder, colors.greenBorder],
                    borderWidth: 2
                }]
            }, options: opts
        });

        const subRatings = {};
        feedback.forEach(f => {
            if (!subRatings[f.subject]) subRatings[f.subject] = { total: 0, count: 0 };
            subRatings[f.subject].total += f.rating; subRatings[f.subject].count++;
        });
        const subLabels = Object.keys(subRatings).slice(0, 10);
        const subAvgs = subLabels.map(s => (subRatings[s].total / subRatings[s].count).toFixed(2));
        this.charts.subject = new Chart(document.getElementById('subjectChart'), {
            type: 'bar',
            data: {
                labels: subLabels, datasets: [{
                    label: 'Avg Rating', data: subAvgs,
                    backgroundColor: colors.purple, borderColor: colors.purpleBorder, borderWidth: 2
                }]
            },
            options: { ...opts, indexAxis: 'y', scales: { x: { ...opts.scales.x, max: 5, ticks: { ...opts.scales.x.ticks, stepSize: 1 } }, y: opts.scales.y } }
        });

        const timeline = {};
        feedback.forEach(f => { const d = new Date(f.submittedAt).toLocaleDateString(); timeline[d] = (timeline[d] || 0) + 1; });
        const timeLabels = Object.keys(timeline).sort();
        const timeData = timeLabels.map(d => timeline[d]);
        this.charts.trend = new Chart(document.getElementById('trendChart'), {
            type: 'line',
            data: {
                labels: timeLabels, datasets: [{
                    label: 'Submissions', data: timeData,
                    backgroundColor: 'rgba(79,172,254,0.2)', borderColor: colors.blueBorder, borderWidth: 3, fill: true, tension: 0.4
                }]
            },
            options: opts
        });

        const facRatings = {};
        feedback.forEach(f => {
            if (!facRatings[f.facultyName]) facRatings[f.facultyName] = { total: 0, count: 0 };
            facRatings[f.facultyName].total += f.rating; facRatings[f.facultyName].count++;
        });
        const facLabels = Object.keys(facRatings).slice(0, 8);
        const facAvgs = facLabels.map(f => (facRatings[f].total / facRatings[f].count).toFixed(2));
        this.charts.faculty = new Chart(document.getElementById('facultyChart'), {
            type: 'radar',
            data: {
                labels: facLabels, datasets: [{
                    label: 'Avg Rating', data: facAvgs,
                    backgroundColor: 'rgba(102,126,234,0.2)', borderColor: colors.purpleBorder, borderWidth: 2,
                    pointBackgroundColor: colors.purpleBorder, pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff', pointHoverBorderColor: colors.purpleBorder
                }]
            },
            options: {
                ...opts, scales: {
                    r: {
                        angleLines: { color: 'rgba(255,255,255,0.1)' }, grid: { color: 'rgba(255,255,255,0.1)' },
                        pointLabels: { color: '#e4e4e7', font: { family: 'Inter', size: 11 } },
                        ticks: { color: '#a1a1aa', backdropColor: 'transparent', stepSize: 1, max: 5 }
                    }
                }
            }
        });
    }
}

// Initialize faculty app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.facultyApp = new FacultyApp();
});
