const state = {
    activities: JSON.parse(localStorage.getItem('activities')) || [],
    dailyGoal: parseInt(localStorage.getItem('dailyGoal')) || 500,
    charts: {}
};

const views = {
    dashboard: document.getElementById('dashboard'),
    log: document.getElementById('log'),
    history: document.getElementById('history')
};

const navItems = document.querySelectorAll('.nav-links li');
const form = document.getElementById('activity-form');
const quickAddBtn = document.getElementById('quick-add-btn');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const currentDateEl = document.getElementById('current-date');
const toast = document.getElementById('toast');

const totalCaloriesEl = document.getElementById('total-calories');
const totalWorkoutsEl = document.getElementById('total-workouts');
const totalDurationEl = document.getElementById('total-duration');

const goalsMonthlyEl = document.getElementById('goals-monthly');
const goalsYearlyEl = document.getElementById('goals-yearly');
const calsWeekEl = document.getElementById('cals-week');
const calsMonthEl = document.getElementById('cals-month');
const calsYearEl = document.getElementById('cals-year');
const monthlyRing = document.getElementById('monthly-ring');

document.addEventListener('DOMContentLoaded', () => {
    updateDate();
    renderDashboard();
    setupEventListeners();
});

function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = new Date().toLocaleDateString('en-US', options);
}

function setupEventListeners() {
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tab = item.dataset.tab;
            if (tab === 'goals') {
                document.getElementById('goals-modal').classList.remove('hidden');
                return;
            }
            switchView(tab);
        });
    });

    quickAddBtn.addEventListener('click', () => {
        switchView('log');
    });

    form.addEventListener('submit', handleFormSubmit);

    clearHistoryBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all history?')) {
            state.activities = [];
            saveData();
            renderDashboard();
            renderHistory();
            showToast('History cleared');
        }
    });

    document.getElementById('save-goals-btn').addEventListener('click', () => {
        const goal = document.getElementById('goal-calories').value;
        state.dailyGoal = parseInt(goal);
        localStorage.setItem('dailyGoal', state.dailyGoal);
        document.getElementById('goals-modal').classList.add('hidden');
        renderDashboard();
        showToast('Goal updated!');
    });

    document.getElementById('close-modal-btn').addEventListener('click', () => {
        document.getElementById('goals-modal').classList.add('hidden');
    });
}

function switchView(viewName) {
    navItems.forEach(item => {
        if (item.dataset.tab === viewName) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    Object.keys(views).forEach(key => {
        if (key === viewName) {
            views[key].classList.add('active');
        } else {
            views[key].classList.remove('active');
        }
    });

    if (viewName === 'dashboard') renderDashboard();
    if (viewName === 'history') renderHistory();
}

function handleFormSubmit(e) {
    e.preventDefault();

    const date = document.getElementById('activity-date').value;
    const type = document.getElementById('activity-type').value;
    const duration = parseInt(document.getElementById('activity-duration').value);
    const calories = parseInt(document.getElementById('activity-calories').value);
    const notes = document.getElementById('activity-notes').value;

    const newActivity = {
        id: Date.now(),
        date,
        type,
        duration,
        calories,
        notes,
        timestamp: new Date().toISOString()
    };

    state.activities.unshift(newActivity);
    saveData();

    form.reset();
    showToast('Activity Logged!');
    switchView('dashboard');
}

function saveData() {
    localStorage.setItem('activities', JSON.stringify(state.activities));
}

function renderDashboard() {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const todaysActivities = state.activities.filter(a => a.date === todayStr);

    const totalCalories = todaysActivities.reduce((sum, a) => sum + a.calories, 0);
    const totalDuration = todaysActivities.reduce((sum, a) => sum + a.duration, 0);
    const totalWorkouts = todaysActivities.length;

    totalCaloriesEl.textContent = `${totalCalories} kcal`;
    totalWorkoutsEl.textContent = totalWorkouts;
    totalDurationEl.textContent = `${totalDuration} min`;

    if (totalCalories >= state.dailyGoal) {
        totalCaloriesEl.style.color = '#10B981';
    } else {
        totalCaloriesEl.style.color = '#111827';
    }


    const getStartOfWeek = (d) => {
        const date = new Date(d);
        const day = date.getDay();
        const diff = date.getDate() - day + (day === 0 ? -6 : 1);
        return new Date(date.setDate(diff)).setHours(0, 0, 0, 0);
    };

    const startOfWeek = getStartOfWeek(now);

    let calsWeek = 0;
    let calsMonth = 0;
    let calsYear = 0;

    const dailyAggregates = {};

    state.activities.forEach(a => {
        const activityDate = new Date(a.date);
        const activityTime = activityDate.getTime();

        if (activityDate.getFullYear() === currentYear) {
            calsYear += a.calories;

            if (activityDate.getMonth() === currentMonth) {
                calsMonth += a.calories;
            }

            if (activityTime >= startOfWeek) {
                calsWeek += a.calories;
            }
        }


        if (!dailyAggregates[a.date]) dailyAggregates[a.date] = 0;
        dailyAggregates[a.date] += a.calories;
    });

    // Calculate Goals Met
    let goalsMetMonth = 0;
    let goalsMetYear = 0;

    Object.entries(dailyAggregates).forEach(([dateStr, cals]) => {
        if (cals >= state.dailyGoal) {
            const d = new Date(dateStr);
            if (d.getFullYear() === currentYear) {
                goalsMetYear++;
                if (d.getMonth() === currentMonth) {
                    goalsMetMonth++;
                }
            }
        }
    });


    if (calsWeekEl) calsWeekEl.textContent = `${calsWeek} kcal`;
    if (calsMonthEl) calsMonthEl.textContent = `${calsMonth} kcal`;
    if (calsYearEl) calsYearEl.textContent = `${calsYear} kcal`;
    if (goalsMonthlyEl) goalsMonthlyEl.textContent = goalsMetMonth;
    if (goalsYearlyEl) goalsYearlyEl.textContent = goalsMetYear;


    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const progressPercent = Math.min((goalsMetMonth / daysInMonth) * 100, 100);
    if (monthlyRing) {
        monthlyRing.style.setProperty('--progress', progressPercent);
        monthlyRing.style.display = 'block';
    }

    renderCharts();
}

function renderHistory() {
    const listContainer = document.getElementById('history-list');
    listContainer.innerHTML = '';

    if (state.activities.length === 0) {
        listContainer.innerHTML = `
            <div class="empty-state" style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                <i class="fa-solid fa-notebook" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>No activities logged yet.</p>
            </div>
        `;
        return;
    }

    state.activities.forEach(activity => {
        const item = document.createElement('div');
        item.className = 'history-item';


        let iconClass = 'fa-person-running';
        if (activity.type === 'Cycling') iconClass = 'fa-bicycle';
        if (activity.type === 'Swimming') iconClass = 'fa-person-swimming';
        if (activity.type === 'Weightlifting') iconClass = 'fa-dumbbell';
        if (activity.type === 'Yoga') iconClass = 'fa-leaf';

        item.innerHTML = `
            <div class="history-info">
                <div class="history-icon" style="background-color: #E0E7FF; color: #4F46E5;">
                    <i class="fa-solid ${iconClass}"></i>
                </div>
                <div class="history-details">
                    <h4>${activity.type}</h4>
                    <p>${activity.duration} min • ${activity.date}</p>
                </div>
            </div>
            <div class="history-stats">
                <span class="history-calories">${activity.calories} kcal</span>
                <button class="btn text-btn" onclick="deleteActivity(${activity.id})" style="color: #EF4444; padding: 0.25rem;">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;
        listContainer.appendChild(item);
    });
}


window.deleteActivity = function (id) {
    if (confirm('Delete this record?')) {
        state.activities = state.activities.filter(a => a.id !== id);
        saveData();
        renderHistory();
        showToast('Activity deleted');
        renderDashboard();
    }
}

function renderCharts() {

    const ctxWeekly = document.getElementById('weeklyChart').getContext('2d');


    const labels = [];
    const dataPoints = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

        labels.push(dayName);


        const dayCalories = state.activities
            .filter(a => a.date === dateStr)
            .reduce((sum, a) => sum + a.calories, 0);

        dataPoints.push(dayCalories);
    }

    if (state.charts.weekly) state.charts.weekly.destroy();

    state.charts.weekly = new Chart(ctxWeekly, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Calories Burned',
                data: dataPoints,
                backgroundColor: '#4F46E5',
                borderRadius: 4,
                barThickness: 'flex',
                maxBarThickness: 30
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { borderDash: [5, 5] },
                    ticks: {
                        callback: function (value) { return value + ' kcal'; }
                    }
                },
                x: { grid: { display: false } }
            }
        }
    });


    const ctxType = document.getElementById('typeChart').getContext('2d');


    const typeCounts = {};
    state.activities.forEach(a => {
        typeCounts[a.type] = (typeCounts[a.type] || 0) + 1;
    });

    if (state.charts.type) state.charts.type.destroy();

    state.charts.type = new Chart(ctxType, {
        type: 'doughnut',
        data: {
            labels: Object.keys(typeCounts),
            datasets: [{
                data: Object.values(typeCounts),
                backgroundColor: [
                    '#4F46E5', '#EC4899', '#10B981', '#F59E0B', '#6366F1'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } }
            }
        }
    });
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}
