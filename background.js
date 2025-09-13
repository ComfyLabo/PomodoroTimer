class BackgroundTimer {
    constructor() {
        this.timerId = null;
        this.startTime = null;
        this.duration = 0;
        this.currentTask = '';
        this.isRunning = false;
        
        this.setupMessageListener();
        this.setupAlarmListener();
    }
    
    setupMessageListener() {
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            switch (message.type) {
                case 'startTimer':
                    this.startTimer(message.duration, message.task);
                    break;
                case 'pauseTimer':
                    this.pauseTimer();
                    break;
                case 'resetTimer':
                    this.resetTimer();
                    break;
                case 'getTimerStatus':
                    sendResponse({
                        isRunning: this.isRunning,
                        remainingTime: this.getRemainingTime(),
                        currentTask: this.currentTask
                    });
                    break;
            }
        });
    }
    
    setupAlarmListener() {
        chrome.alarms.onAlarm.addListener((alarm) => {
            if (alarm.name === 'pomodoroTimer') {
                this.handleTimerComplete();
            }
        });
    }
    
    startTimer(duration, task = '') {
        this.duration = duration;
        this.currentTask = task;
        this.startTime = Date.now();
        this.isRunning = true;
        
        // Clear any existing alarm
        chrome.alarms.clear('pomodoroTimer');
        
        // Create new alarm
        chrome.alarms.create('pomodoroTimer', {
            delayInMinutes: duration / 60
        });
        
        // Update badge
        this.updateBadge();
        
        // Start badge update interval
        this.timerId = setInterval(() => {
            this.updateBadge();
        }, 60000); // Update every minute
    }
    
    pauseTimer() {
        this.isRunning = false;
        
        // Clear alarm and interval
        chrome.alarms.clear('pomodoroTimer');
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
        
        // Clear badge
        chrome.action.setBadgeText({ text: '' });
    }
    
    resetTimer() {
        this.isRunning = false;
        this.startTime = null;
        this.duration = 0;
        this.currentTask = '';
        
        // Clear alarm and interval
        chrome.alarms.clear('pomodoroTimer');
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
        
        // Clear badge
        chrome.action.setBadgeText({ text: '' });
    }
    
    getRemainingTime() {
        if (!this.isRunning || !this.startTime) return 0;
        
        const elapsed = (Date.now() - this.startTime) / 1000;
        const remaining = Math.max(0, this.duration - elapsed);
        return Math.floor(remaining);
    }
    
    updateBadge() {
        if (!this.isRunning) return;
        
        const remaining = this.getRemainingTime();
        if (remaining <= 0) {
            chrome.action.setBadgeText({ text: '' });
            return;
        }
        
        const minutes = Math.floor(remaining / 60);
        chrome.action.setBadgeText({ text: minutes.toString() });
        chrome.action.setBadgeBackgroundColor({ color: '#ff6b6b' });
    }
    
    async handleTimerComplete() {
        this.isRunning = false;
        
        // Clear interval
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
        
        // Clear badge
        chrome.action.setBadgeText({ text: '' });
        
        // Check if sound is enabled
        const settings = await chrome.storage.local.get(['soundEnabled']);
        const soundEnabled = settings.soundEnabled !== false; // Default true
        
        // Show notification
        const notificationOptions = {
            type: 'basic',
            iconUrl: 'icons/icon48.png',
            title: '🍅 PomodoroTimer完了！',
            message: this.currentTask ? 
                `タスク「${this.currentTask}」が完了しました！お疲れ様でした。` : 
                'PomodoroTimerが完了しました！お疲れ様でした。',
            buttons: [
                { title: '休憩開始 (5分)' },
                { title: '次のPomodoroTimer開始' }
            ]
        };
        
        chrome.notifications.create('pomodoroComplete', notificationOptions);
        
        // Play sound if enabled (using notification sound)
        if (soundEnabled) {
            // Chrome will play the default notification sound
            // For custom sounds, we would need to use audio in a content script
        }
        
        // Send message to popup if it's open
        try {
            chrome.runtime.sendMessage({
                type: 'timerComplete'
            });
        } catch (error) {
            // Popup might not be open, which is fine
        }
        
        // Update stats
        this.updateStats();
    }
    
    async updateStats() {
        const result = await chrome.storage.local.get(['todayCount', 'totalCount', 'lastDate']);
        const today = new Date().toDateString();
        let todayCount = result.todayCount || 0;
        let totalCount = result.totalCount || 0;
        
        // Reset today count if it's a new day
        if (result.lastDate !== today) {
            todayCount = 0;
        }
        
        todayCount++;
        totalCount++;
        
        await chrome.storage.local.set({
            todayCount: todayCount,
            totalCount: totalCount,
            lastDate: today
        });
    }
}

// Handle notification button clicks
chrome.notifications.onButtonClicked.addListener((notificationId, buttonIndex) => {
    if (notificationId === 'pomodoroComplete') {
        chrome.notifications.clear(notificationId);
        
        if (buttonIndex === 0) {
            // Start 5-minute break
            chrome.runtime.sendMessage({
                type: 'startBreak',
                duration: 5
            });
        } else if (buttonIndex === 1) {
            // Start next pomodoro
            chrome.runtime.sendMessage({
                type: 'startNextPomodoro'
            });
        }
    }
});

// Handle notification clicks
chrome.notifications.onClicked.addListener((notificationId) => {
    if (notificationId === 'pomodoroComplete') {
        chrome.notifications.clear(notificationId);
        // Open popup
        chrome.action.openPopup();
    }
});

// Initialize background timer
const backgroundTimer = new BackgroundTimer();

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
    // Clear any existing alarms on startup
    chrome.alarms.clearAll();
    chrome.action.setBadgeText({ text: '' });
});

// Handle extension install
chrome.runtime.onInstalled.addListener(() => {
    // Clear any existing alarms on install
    chrome.alarms.clearAll();
    chrome.action.setBadgeText({ text: '' });
    
    // Set default settings
    chrome.storage.local.set({
        soundEnabled: true,
        breakEnabled: true,
        todayCount: 0,
        totalCount: 0,
        lastDate: new Date().toDateString()
    });
});
