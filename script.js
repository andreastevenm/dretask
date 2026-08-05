// =========================================================
//  DreTask – Application Logic
// =========================================================

// Init Icons
lucide.createIcons();

// --- Data Structure & State ---
let storedData = localStorage.getItem('protask_premium_data');
let projects = [];
let activeProjectId = localStorage.getItem('dretask_active_project') || null;

// Streak Logic Data
let streakData = JSON.parse(localStorage.getItem('dretask_streak_data')) || {
    currentStreak: 0,
    lastActiveDate: null,
    longestStreak: 0
};

if (storedData === null) {
    // First time ever opening the app (not just 0 projects)
    const today = new Date().toISOString().split('T')[0];
    projects.push({
        id: 'welcome_1',
        name: 'Website Redesign',
        tasks: [
            {
                id: 't1',
                title: 'Design UI Mockups',
                completed: false,
                priority: 'high',
                dueDate: today,
                subtasks: [
                    { id: 'st1', title: 'Create wireframes', completed: true },
                    { id: 'st2', title: 'Choose color palette', completed: true },
                    { id: 'st3', title: 'Design high-fidelity pages', completed: false }
                ]
            },
            {
                id: 't2',
                title: 'Setup Domain & Hosting',
                completed: false,
                priority: 'medium',
                dueDate: '',
                subtasks: []
            }
        ]
    });
    activeProjectId = null; // Show overview by default
    saveData();
} else {
    projects = JSON.parse(storedData) || [];
}

// --- DOM Elements ---
const projectListEl = document.getElementById('project-list');
const projectCountBadge = document.getElementById('project-count-badge');
const addProjectForm = document.getElementById('add-project-form');
const newProjectInput = document.getElementById('new-project-input');
const showOverviewBtn = document.getElementById('show-overview-btn');

// Headers & Containers
const activeProjectHeader = document.getElementById('active-project-header');
const overviewHeader = document.getElementById('overview-header');
const overviewContent = document.getElementById('overview-content');
const tasksContainer = document.getElementById('tasks-container');
const emptyTasksState = document.getElementById('empty-tasks-state');

// Project Header Elements
const currentProjectTitle = document.getElementById('current-project-title');
const projectTaskStats = document.getElementById('project-task-stats');
const headerProjectProgress = document.getElementById('header-project-progress');
const deleteProjectBtn = document.getElementById('delete-project-btn');

// Mobile Navigation Elements
const sidebar = document.getElementById('sidebar');
const mobileOverlay = document.getElementById('mobile-overlay');
const openSidebarBtn = document.getElementById('open-sidebar-btn');
const closeSidebarBtn = document.getElementById('close-sidebar-btn');

// Add Task Form
const addTaskForm = document.getElementById('add-task-form');
const newTaskInput = document.getElementById('new-task-input');
const taskPriorityInput = document.getElementById('task-priority');
const taskDateInput = document.getElementById('task-date');

// Templates
const sidebarProjectTemplate = document.getElementById('sidebar-project-template');
const taskTemplate = document.getElementById('task-template');
const subtaskTemplate = document.getElementById('subtask-template');

// Streak Elements
const sidebarStreakCount = document.getElementById('sidebar-streak-count');
const mobileStreakCount = document.getElementById('mobile-streak-count');
const bannerStreakText = document.getElementById('banner-streak-text');
const bannerLongestStreak = document.getElementById('banner-longest-streak');

// Custom Confirm Logic
const confirmModal = document.getElementById('confirm-modal');
const confirmTitle = document.getElementById('confirm-modal-title');
const confirmText = document.getElementById('confirm-modal-text');
const confirmOk = document.getElementById('confirm-modal-ok');
const confirmCancel = document.getElementById('confirm-modal-cancel');
let pendingConfirmCallback = null;

function showConfirm(title, message, onConfirm) {
    confirmTitle.textContent = title;
    confirmText.textContent = message;
    pendingConfirmCallback = onConfirm;
    confirmModal.classList.remove('hidden');
    confirmModal.classList.add('flex');
    lucide.createIcons();
}

function hideConfirm() {
    confirmModal.classList.add('hidden');
    confirmModal.classList.remove('flex');
    pendingConfirmCallback = null;
}

confirmCancel.addEventListener('click', hideConfirm);
confirmOk.addEventListener('click', () => {
    if (pendingConfirmCallback) pendingConfirmCallback();
    hideConfirm();
});

// --- Utility Functions ---
function saveData() {
    localStorage.setItem('protask_premium_data', JSON.stringify(projects));
    if (activeProjectId) {
        localStorage.setItem('dretask_active_project', activeProjectId);
    } else {
        localStorage.removeItem('dretask_active_project');
    }
}

function generateId() {
    return Date.now().toString() + Math.random().toString(36).substr(2, 5);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    // English localization for dates
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Calculate percentages
function calculateTaskProgress(task) {
    if (task.subtasks.length === 0) {
        return task.completed ? 100 : 0;
    }
    const completed = task.subtasks.filter(st => st.completed).length;
    return Math.round((completed / task.subtasks.length) * 100);
}

function calculateProjectProgress(project) {
    if (project.tasks.length === 0) return 0;
    let totalPercentage = 0;
    project.tasks.forEach(task => {
        totalPercentage += calculateTaskProgress(task);
    });
    return Math.round(totalPercentage / project.tasks.length);
}

// --- Streak Processing ---
function processStreak() {
    const now = new Date();
    const todayStr = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(now.getDate() - 1);
    const yesterdayStr = new Date(yesterdayDate.getTime() - (yesterdayDate.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    if (!streakData.lastActiveDate) {
        streakData.currentStreak = 1;
        streakData.lastActiveDate = todayStr;
    } else if (streakData.lastActiveDate === yesterdayStr) {
        streakData.currentStreak += 1;
        streakData.lastActiveDate = todayStr;
    } else if (streakData.lastActiveDate !== todayStr && streakData.lastActiveDate < yesterdayStr) {
        streakData.currentStreak = 1;
        streakData.lastActiveDate = todayStr;
    }

    if (streakData.currentStreak > streakData.longestStreak) {
        streakData.longestStreak = streakData.currentStreak;
    }

    localStorage.setItem('dretask_streak_data', JSON.stringify(streakData));

    if (sidebarStreakCount) sidebarStreakCount.textContent = streakData.currentStreak;
    if (mobileStreakCount) mobileStreakCount.textContent = streakData.currentStreak;
    // English translation applied here
    if (bannerStreakText) bannerStreakText.textContent = `Daily Streak: ${streakData.currentStreak} Days!`;
    if (bannerLongestStreak) bannerLongestStreak.innerHTML = `${streakData.longestStreak} <span class="text-sm font-medium">Days</span>`;
}

// --- Mobile Sidebar Logic ---
function toggleSidebar() {
    const isOpen = !sidebar.classList.contains('-translate-x-full');
    if (isOpen) {
        sidebar.classList.add('-translate-x-full');
        mobileOverlay.classList.remove('opacity-100');
        mobileOverlay.classList.add('opacity-0');
        setTimeout(() => mobileOverlay.classList.add('hidden'), 300);
    } else {
        sidebar.classList.remove('-translate-x-full');
        mobileOverlay.classList.remove('hidden');
        setTimeout(() => {
            mobileOverlay.classList.remove('opacity-0');
            mobileOverlay.classList.add('opacity-100');
        }, 10);
    }
}

function closeSidebarOnMobile() {
    if (window.innerWidth < 768 && !sidebar.classList.contains('-translate-x-full')) {
        toggleSidebar();
    }
}

if (openSidebarBtn) openSidebarBtn.addEventListener('click', toggleSidebar);
if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', toggleSidebar);
if (mobileOverlay) mobileOverlay.addEventListener('click', toggleSidebar);

// Render Overview Dashboard
function renderOverview() {
    activeProjectHeader.classList.add('hidden');
    tasksContainer.classList.add('hidden');
    emptyTasksState.classList.add('hidden');

    overviewHeader.classList.remove('hidden');
    overviewContent.classList.remove('hidden');

    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    // English localization for current date display
    const todayDate = new Date().toLocaleDateString('en-US', dateOptions);
    document.getElementById('current-date-display').textContent = `Today is ${todayDate}. Here is your project overview.`;

    let totalProjects = projects.length;
    let completedTasks = 0;
    let pendingTasks = 0;
    let urgentTasks = [];

    projects.forEach(p => {
        p.tasks.forEach(t => {
            const prog = calculateTaskProgress(t);
            if (prog === 100) {
                completedTasks++;
            } else {
                pendingTasks++;
                if (t.priority === 'high') {
                    urgentTasks.push({ ...t, projectName: p.name });
                }
            }
        });
    });

    document.getElementById('stat-total-projects').textContent = totalProjects;
    document.getElementById('stat-completed-tasks').textContent = completedTasks;
    document.getElementById('stat-pending-tasks').textContent = pendingTasks;

    const urgentList = document.getElementById('urgent-tasks-list');
    const noUrgent = document.getElementById('no-urgent-tasks');
    urgentList.innerHTML = '';

    if (urgentTasks.length === 0) {
        urgentList.classList.add('hidden');
        noUrgent.classList.remove('hidden');
    } else {
        urgentList.classList.remove('hidden');
        noUrgent.classList.add('hidden');

        urgentTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
        }).slice(0, 5).forEach(task => {
            const li = document.createElement('li');
            li.className = "flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors gap-3";

            let dateHtml = '';
            if (task.dueDate) {
                const isOverdue = task.dueDate < new Date().toISOString().split('T')[0];
                dateHtml = `<span class="text-xs font-medium px-2.5 py-1.5 rounded-md ${isOverdue ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-white text-slate-500 border border-slate-200'} flex items-center gap-1.5">
                    <i data-lucide="calendar" class="w-3 h-3"></i> ${formatDate(task.dueDate)}
                </span>`;
            }

            li.innerHTML = `
                <div class="flex items-start gap-3">
                    <div class="mt-1.5 w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] flex-shrink-0"></div>
                    <div>
                        <h4 class="text-sm font-bold text-slate-800">${task.title}</h4>
                        <p class="text-xs text-slate-500 mt-1">Project: <span class="font-semibold text-slate-700">${task.projectName}</span></p>
                    </div>
                </div>
                <div>
                    ${dateHtml}
                </div>
            `;
            urgentList.appendChild(li);
        });
    }

    showOverviewBtn.classList.add('bg-brand-900', 'text-white', 'border-brand-500');
    showOverviewBtn.classList.remove('bg-brand-900/50', 'text-brand-100', 'border-brand-800/50');

    lucide.createIcons();
}

function renderProjects() {
    projectListEl.innerHTML = '';
    projectCountBadge.textContent = projects.length;

    projects.forEach(project => {
        const node = sidebarProjectTemplate.content.cloneNode(true);
        const btn = node.querySelector('.project-btn');
        const nameEl = node.querySelector('.project-name');
        const iconEl = node.querySelector('.project-icon');
        const percentEl = node.querySelector('.project-percentage');
        const miniBar = node.querySelector('.project-mini-progress');
        const activeBg = node.querySelector('.active-bg');

        const progress = calculateProjectProgress(project);

        nameEl.textContent = project.name;
        percentEl.textContent = `${progress}%`;
        miniBar.style.width = `${progress}%`;

        if (progress === 100) {
            percentEl.classList.add('text-green-400');
            miniBar.classList.replace('bg-brand-400', 'bg-green-500');
        } else {
            percentEl.classList.add('text-brand-300');
        }

        if (project.id === activeProjectId) {
            activeBg.classList.remove('opacity-0');
            btn.classList.add('text-white', 'border-brand-500/50', 'shadow-lg', 'shadow-brand-500/20');
            btn.classList.remove('text-brand-100/70', 'border-transparent');
            iconEl.setAttribute('data-lucide', 'folder-open');
            iconEl.classList.add('text-brand-300');

            showOverviewBtn.classList.remove('bg-brand-900', 'text-white', 'border-brand-500');
            showOverviewBtn.classList.add('bg-brand-900/50', 'text-brand-100', 'border-brand-800/50');
        } else {
            btn.classList.add('text-brand-100/70', 'hover:text-white', 'border-transparent');
            btn.classList.remove('text-white', 'border-brand-500/50');
            iconEl.classList.add('text-brand-100/50');
        }

        btn.addEventListener('click', () => {
            activeProjectId = project.id;
            saveData();
            renderApp();
            closeSidebarOnMobile();
        });

        projectListEl.appendChild(node);
    });
    lucide.createIcons();
}

function renderMainArea() {
    if (!activeProjectId) {
        renderOverview();
        return;
    }

    const project = projects.find(p => p.id === activeProjectId);
    if (!project) return;

    overviewHeader.classList.add('hidden');
    overviewContent.classList.add('hidden');
    activeProjectHeader.classList.remove('hidden');
    tasksContainer.classList.remove('hidden');

    currentProjectTitle.textContent = project.name;
    const projProgress = calculateProjectProgress(project);
    headerProjectProgress.textContent = `${projProgress}% Done`;
    projectTaskStats.textContent = `${project.tasks.length} tasks total`;

    if (projProgress === 100 && project.tasks.length > 0) {
        headerProjectProgress.className = "bg-green-500 text-white shadow-md shadow-green-500/30 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wide";
    } else {
        headerProjectProgress.className = "bg-brand-100 text-brand-700 text-xs font-bold px-2.5 py-1 rounded-md";
    }

    tasksContainer.innerHTML = '';

    if (project.tasks.length === 0) {
        emptyTasksState.classList.remove('hidden');
    } else {
        emptyTasksState.classList.add('hidden');

        const sortedTasks = [...project.tasks].sort((a, b) => {
            const aProg = calculateTaskProgress(a);
            const bProg = calculateTaskProgress(b);
            if (aProg === 100 && bProg < 100) return 1;
            if (aProg < 100 && bProg === 100) return -1;
            return 0;
        });

        sortedTasks.forEach(task => {
            const node = taskTemplate.content.cloneNode(true);
            const wrapper = node.querySelector('.group\\/task');

            const titleEl = node.querySelector('.task-title');
            const checkbox = node.querySelector('.task-checkbox');
            const deleteBtn = node.querySelector('.delete-task-btn');

            const priorityBadge = node.querySelector('.task-priority-badge');
            const dateBadge = node.querySelector('.task-date-badge');
            const dateText = node.querySelector('.date-text');

            const progressBar = node.querySelector('.progress-bar-fill');
            const percentText = node.querySelector('.task-progress-percent');
            const fractionText = node.querySelector('.task-progress-text');

            const subtaskList = node.querySelector('.subtask-list');
            const addSubForm = node.querySelector('.add-subtask-form');
            const subInput = addSubForm.querySelector('input');

            titleEl.textContent = task.title;
            const taskProgress = calculateTaskProgress(task);
            checkbox.checked = taskProgress === 100;

            if (taskProgress === 100) wrapper.classList.add('task-completed', 'opacity-70', 'hover:opacity-100', 'transition-opacity');

            const prio = task.priority || 'medium';
            priorityBadge.textContent = prio;
            if (prio === 'high') priorityBadge.classList.add('bg-red-50', 'text-red-600', 'border-red-200');
            else if (prio === 'medium') priorityBadge.classList.add('bg-orange-50', 'text-orange-600', 'border-orange-200');
            else priorityBadge.classList.add('bg-blue-50', 'text-blue-600', 'border-blue-200');

            if (task.dueDate) {
                dateText.textContent = formatDate(task.dueDate);
                const today = new Date().toISOString().split('T')[0];
                if (task.dueDate < today && taskProgress < 100) {
                    dateBadge.classList.replace('bg-slate-50', 'bg-red-50');
                    dateBadge.classList.replace('text-slate-500', 'text-red-600');
                    dateBadge.classList.replace('border-slate-200', 'border-red-200');
                }
            } else {
                dateBadge.classList.add('hidden');
            }

            progressBar.style.width = `${taskProgress}%`;
            percentText.textContent = `${taskProgress}%`;

            const completedSub = task.subtasks.filter(st => st.completed).length;
            const totalSub = task.subtasks.length;

            if (totalSub > 0) {
                fractionText.textContent = `${completedSub}/${totalSub} steps`;
            } else {
                fractionText.textContent = taskProgress === 100 ? 'Done' : 'No steps';
            }

            if (taskProgress === 100) {
                progressBar.classList.replace('bg-brand-500', 'bg-green-500');
                percentText.classList.replace('text-slate-700', 'text-green-600');
            }

            task.subtasks.forEach(sub => {
                const subNode = subtaskTemplate.content.cloneNode(true);
                const subLi = subNode.querySelector('li');
                const subCheck = subNode.querySelector('.subtask-checkbox');
                const subTitle = subNode.querySelector('.task-title');
                const subDelBtn = subNode.querySelector('.delete-subtask-btn');

                subTitle.textContent = sub.title;
                subCheck.checked = sub.completed;
                if (sub.completed) {
                    subTitle.classList.add('line-through', 'text-slate-400');
                    subLi.classList.replace('bg-white', 'bg-slate-50');
                }

                subCheck.addEventListener('change', (e) => {
                    sub.completed = e.target.checked;
                    saveData();
                    renderApp();
                });

                subDelBtn.addEventListener('click', () => {
                    task.subtasks = task.subtasks.filter(st => st.id !== sub.id);
                    saveData();
                    renderApp();
                });

                subtaskList.appendChild(subNode);
            });

            checkbox.addEventListener('change', (e) => {
                const isDone = e.target.checked;
                task.completed = isDone;
                task.subtasks.forEach(st => st.completed = isDone);
                saveData();
                renderApp();
            });

            deleteBtn.addEventListener('click', () => {
                // English localization for Confirm Modal
                showConfirm('Delete Task', 'Are you sure you want to delete this task? This action cannot be undone.', () => {
                    project.tasks = project.tasks.filter(t => t.id !== task.id);
                    saveData();
                    renderApp();
                });
            });

            addSubForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const val = subInput.value.trim();
                if (val) {
                    task.subtasks.push({
                        id: generateId(),
                        title: val,
                        completed: false
                    });
                    task.completed = false;
                    saveData();
                    renderApp();
                }
            });

            tasksContainer.appendChild(node);
        });
    }
    lucide.createIcons();
}

function renderApp() {
    renderProjects();
    renderMainArea();
}

// Show Overview Btn
showOverviewBtn.addEventListener('click', () => {
    activeProjectId = null;
    saveData();
    renderApp();
    closeSidebarOnMobile();
});

// Add Project
addProjectForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = newProjectInput.value.trim();
    if (name) {
        const newProject = {
            id: generateId(),
            name: name,
            tasks: []
        };
        projects.push(newProject);
        activeProjectId = newProject.id;
        newProjectInput.value = '';
        saveData();
        renderApp();
    }
});

// Add Task
addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!activeProjectId) return;

    const title = newTaskInput.value.trim();
    const priority = taskPriorityInput.value;
    const date = taskDateInput.value;

    if (title) {
        const project = projects.find(p => p.id === activeProjectId);
        project.tasks.unshift({
            id: generateId(),
            title: title,
            completed: false,
            priority: priority,
            dueDate: date,
            subtasks: []
        });

        newTaskInput.value = '';
        taskPriorityInput.value = 'medium';
        taskDateInput.value = '';

        saveData();
        renderApp();
    }
});

// Delete Project
deleteProjectBtn.addEventListener('click', () => {
    if (!activeProjectId) return;
    const project = projects.find(p => p.id === activeProjectId);

    // English localization for Confirm Modal
    showConfirm('Delete Project', `Delete project "${project.name}" and all its tasks? This action cannot be undone.`, () => {
        projects = projects.filter(p => p.id !== activeProjectId);
        activeProjectId = null;
        saveData();
        renderApp();
    });
});

const todayStr = new Date().toISOString().split('T')[0];
taskDateInput.setAttribute('min', todayStr);

window.addEventListener('storage', (e) => {
    if (e.key === 'protask_premium_data') {
        projects = JSON.parse(e.newValue) || [];
        renderApp();
    } else if (e.key === 'dretask_active_project') {
        activeProjectId = e.newValue;
        renderApp();
    } else if (e.key === 'dretask_streak_data') {
        streakData = JSON.parse(e.newValue) || streakData;
        if (sidebarStreakCount) sidebarStreakCount.textContent = streakData.currentStreak;
        if (mobileStreakCount) mobileStreakCount.textContent = streakData.currentStreak;
        // English translation applied here for cross-tab sync
        if (bannerStreakText) bannerStreakText.textContent = `Daily Streak: ${streakData.currentStreak} Days!`;
        if (bannerLongestStreak) bannerLongestStreak.innerHTML = `${streakData.longestStreak} <span class="text-sm font-medium">Days</span>`;
    }
});

// Initialize App & Streak
processStreak();
renderApp();

// Loading Screen Logic
window.addEventListener('load', () => {
    const loadingScreen = document.getElementById('loading-screen');
    // Wait 1 second (1000ms), then fade out
    setTimeout(() => {
        loadingScreen.style.opacity = '0';
        // Wait for the CSS transition to finish before hiding from DOM
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }, 1000);
});
