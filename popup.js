class PomodoroTimer {
    constructor() {
        this.currentTime = 25 * 60; // Default 25 minutes in seconds
        this.originalTime = 25 * 60;
        this.isRunning = false;
        this.isPaused = false;
        this.interval = null;
        this.currentTask = '';
        
        this.initializeElements();
        this.loadSettings();
        this.loadStats();
        this.setupEventListeners();
        this.updateDisplay();
        this.updateProgressRing();
    }
    
    initializeElements() {
        // Timer elements
        this.timeDisplay = document.getElementById('timeDisplay');
        this.progressRing = document.querySelector('.progress-ring-circle');
        this.timerDisplay = document.querySelector('.timer-display');
        
        // Control buttons
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        // Preset buttons
        this.presetBtns = document.querySelectorAll('.preset-btn');
        
        // Task elements
        this.taskInput = document.getElementById('taskInput');
        this.currentTaskDiv = document.getElementById('currentTask');
        
        // Stats elements
        this.todayCount = document.getElementById('todayCount');
        this.totalCount = document.getElementById('totalCount');
        
        // Settings
        this.soundToggle = document.getElementById('soundToggle');
        this.breakToggle = document.getElementById('breakToggle');
        
        // History
        this.historyBtn = document.getElementById('historyBtn');
        this.historyList = document.getElementById('historyList');
    }
    
    setupEventListeners() {
        // Control buttons
        this.startBtn.addEventListener('click', () => this.startTimer());
        this.pauseBtn.addEventListener('click', () => this.pauseTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());
        
        // Preset buttons
        this.presetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (!this.isRunning) {
                    this.setTime(parseInt(e.target.dataset.minutes));
                    this.updateActivePreset(e.target);
                }
            });
        });
        
        // Task input
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.setCurrentTask();
            }
        });
        
        this.taskInput.addEventListener('blur', () => {
            this.setCurrentTask();
        });
        
        // Settings
        this.soundToggle.addEventListener('change', () => this.saveSettings());
        this.breakToggle.addEventListener('change', () => this.saveSettings());
        
        // History toggle
        this.historyBtn.addEventListener('click', () => this.toggleHistory());
        
        // Listen for background script messages
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.type === 'timerComplete') {
                this.handleTimerComplete();
            }
        });
    }
    
    setTime(minutes) {
        this.currentTime = minutes * 60;
        this.originalTime = minutes * 60;
        this.updateDisplay();
        this.updateProgressRing();
    }
    
    updateActivePreset(activeBtn) {
        this.presetBtns.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }
    
    startTimer() {
        if (this.currentTime <= 0) return;
        
        this.isRunning = true;
        this.isPaused = false;
        this.startBtn.classList.add('hidden');
        this.pauseBtn.classList.remove('hidden');
        this.timerDisplay.classList.add('running');
        
        // Send message to background script to start timer
        chrome.runtime.sendMessage({
            type: 'startTimer',
            duration: this.currentTime,
            task: this.currentTask
        });
        
        this.interval = setInterval(() => {
            this.currentTime--;
            this.updateDisplay();
            this.updateProgressRing();
            
            if (this.currentTime <= 0) {
                this.handleTimerComplete();
            }
        }, 1000);
    }
    
    pauseTimer() {
        this.isRunning = false;
        this.isPaused = true;
        this.startBtn.classList.remove('hidden');
        this.pauseBtn.classList.add('hidden');
        this.timerDisplay.classList.remove('running');
        
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        
        // Send message to background script to pause timer
        chrome.runtime.sendMessage({
            type: 'pauseTimer'
        });
    }
    
    resetTimer() {
        this.isRunning = false;
        this.isPaused = false;
        this.currentTime = this.originalTime;
        this.startBtn.classList.remove('hidden');
        this.pauseBtn.classList.add('hidden');
        this.timerDisplay.classList.remove('running');
        
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        
        this.updateDisplay();
        this.updateProgressRing();
        
        // Send message to background script to reset timer
        chrome.runtime.sendMessage({
            type: 'resetTimer'
        });
    }
    
    handleTimerComplete() {
        this.isRunning = false;
        this.isPaused = false;
        this.startBtn.classList.remove('hidden');
        this.pauseBtn.classList.add('hidden');
        this.timerDisplay.classList.remove('running');
        
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        
        // Update stats
        this.updateStats();
        
        // Add to history
        this.addToHistory();
        
        // Reset timer for next session
        this.currentTime = this.originalTime;
        this.updateDisplay();
        this.updateProgressRing();
        
        // Auto break if enabled
        if (this.breakToggle.checked) {
            setTimeout(() => {
                this.setTime(5); // 5 minute break
                this.updateActivePreset(document.querySelector('[data-minutes="5"]'));
            }, 1000);
        }
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.currentTime / 60);
        const seconds = this.currentTime % 60;
        this.timeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    updateProgressRing() {
        const circumference = 2 * Math.PI * 54; // radius = 54
        const progress = (this.originalTime - this.currentTime) / this.originalTime;
        const offset = circumference - (progress * circumference);
        this.progressRing.style.strokeDashoffset = offset;
    }
    
    setCurrentTask() {
        const task = this.taskInput.value.trim();
        if (task) {
            this.currentTask = task;
            this.currentTaskDiv.textContent = task;
            this.currentTaskDiv.classList.remove('hidden');
            this.taskInput.classList.add('hidden');
        } else {
            this.currentTask = '';
            this.currentTaskDiv.classList.add('hidden');
            this.taskInput.classList.remove('hidden');
        }
        this.saveCurrentTask();
    }
    
    updateStats() {
        chrome.storage.local.get(['todayCount', 'totalCount', 'lastDate'], (result) => {
            const today = new Date().toDateString();
            let todayCount = result.todayCount || 0;
            let totalCount = result.totalCount || 0;
            
            // Reset today count if it's a new day
            if (result.lastDate !== today) {
                todayCount = 0;
            }
            
            todayCount++;
            totalCount++;
            
            chrome.storage.local.set({
                todayCount: todayCount,
                totalCount: totalCount,
                lastDate: today
            });
            
            this.todayCount.textContent = todayCount;
            this.totalCount.textContent = totalCount;
        });
    }
    
    loadStats() {
        chrome.storage.local.get(['todayCount', 'totalCount', 'lastDate'], (result) => {
            const today = new Date().toDateString();
            let todayCount = result.todayCount || 0;
            
            // Reset today count if it's a new day
            if (result.lastDate !== today) {
                todayCount = 0;
                chrome.storage.local.set({ todayCount: 0, lastDate: today });
            }
            
            this.todayCount.textContent = todayCount;
            this.totalCount.textContent = result.totalCount || 0;
        });
    }
    
    addToHistory() {
        if (!this.currentTask) return;
        
        const historyItem = {
            task: this.currentTask,
            duration: Math.floor(this.originalTime / 60),
            completedAt: new Date().toLocaleString('ja-JP')
        };
        
        chrome.storage.local.get(['history'], (result) => {
            const history = result.history || [];
            history.unshift(historyItem);
            
            // Keep only last 20 items
            if (history.length > 20) {
                history.splice(20);
            }
            
            chrome.storage.local.set({ history: history });
        });
    }
    
    toggleHistory() {
        if (this.historyList.classList.contains('hidden')) {
            this.loadHistory();
            this.historyList.classList.remove('hidden');
            this.historyBtn.textContent = '履歴を隠す';
        } else {
            this.historyList.classList.add('hidden');
            this.historyBtn.textContent = '履歴を表示';
        }
    }
    
    loadHistory() {
        chrome.storage.local.get(['history'], (result) => {
            const history = result.history || [];
            this.historyList.innerHTML = '';
            
            if (history.length === 0) {
                this.historyList.innerHTML = '<div style="text-align: center; color: #666; padding: 20px;">履歴がありません</div>';
                return;
            }
            
            history.forEach(item => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="task-name">${item.task}</div>
                    <div class="task-time">${item.duration}分 - ${item.completedAt}</div>
                `;
                this.historyList.appendChild(historyItem);
            });
        });
    }
    
    saveSettings() {
        chrome.storage.local.set({
            soundEnabled: this.soundToggle.checked,
            breakEnabled: this.breakToggle.checked
        });
    }
    
    loadSettings() {
        chrome.storage.local.get(['soundEnabled', 'breakEnabled', 'currentTask'], (result) => {
            this.soundToggle.checked = result.soundEnabled !== false; // Default true
            this.breakToggle.checked = result.breakEnabled !== false; // Default true
            
            if (result.currentTask) {
                this.currentTask = result.currentTask;
                this.taskInput.value = result.currentTask;
                this.setCurrentTask();
            }
        });
    }
    
    saveCurrentTask() {
        chrome.storage.local.set({ currentTask: this.currentTask });
    }
}

// Initialize the timer when the popup loads
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});

// Handle clicking on current task to edit
document.addEventListener('click', (e) => {
    if (e.target.id === 'currentTask') {
        const taskInput = document.getElementById('taskInput');
        const currentTaskDiv = document.getElementById('currentTask');
        
        taskInput.value = currentTaskDiv.textContent;
        taskInput.classList.remove('hidden');
        currentTaskDiv.classList.add('hidden');
        taskInput.focus();
    }
});
