class PokodoroApp {
    constructor() {
        this.timer = null;
        this.pikachu = null;
        this.menu = null;
        this.audio = null;
        this.notification = null;
        
        this.currentCycles = CYCLE_CONFIG.default;
        this.completedPomodoros = 0;
        this.currentCycleCount = 0;
        this.isInCycleMode = false;
        
        this.isInitialized = false;
        
    }
    
    async initialize() {
        if (this.isInitialized) {
            return;
        }
        
        try {
            this.checkRequiredElements();
            
            this.initializeTimer();
            this.initializePikachu();
            this.initializeMenu();
            this.initializeAudio();
            this.initializeNotifications();
            this.initializeUI();
            
            this.connectComponents();
            this.loadSavedState();
            this.setupGlobalEvents();
            
            this.isInitialized = true;
            
            this.updateDisplay();
            
        } catch (error) {
            this.showErrorMessage('Failed to initialize Pokedoro. Please refresh the page.');
        }
    }
    
    checkRequiredElements() {
        const required = [
            '#pikachu',
            '#timer',
            '.menu-container',
            '#mute-toggle',
            '#fullscreen-toggle',
            '#cycle-count',
            '#notification'
        ];
        
        for (const selector of required) {
            if (!document.querySelector(selector)) {
                throw new Error(`Required element not found: ${selector}`);
            }
        }
        
    }
    
    initializeTimer() {
        this.timer = new PokodoroTimer();
    }
    
    initializePikachu() {
        const pikachuElement = document.getElementById('pikachu');
        this.pikachu = new PikachuController(pikachuElement);
        this.pikachu.enableHoverEffects();
    }
    
    initializeMenu() {
        const menuContainer = document.querySelector('.menu-container');
        this.menu = new MenuController(menuContainer);
    }
    
    initializeAudio() {
        this.audio = new AudioController();
        this.audio.setupAutoInitialization();
    }
    
    initializeNotifications() {
        this.notification = document.getElementById('notification');
        
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
            });
        }
        
    }
    
    initializeUI() {
        const muteButton = document.getElementById('mute-toggle');
        muteButton.addEventListener('click', () => {
            this.toggleMute();
        });
        
        const fullscreenButton = document.getElementById('fullscreen-toggle');
        fullscreenButton.addEventListener('click', () => {
            this.toggleFullscreen();
        });
        
        this.updateMuteButton();
        this.updateFullscreenButton();
        
        document.addEventListener('fullscreenchange', () => {
            this.updateFullscreenButton();
        });
        document.addEventListener('webkitfullscreenchange', () => {
            this.updateFullscreenButton();
        });
        document.addEventListener('mozfullscreenchange', () => {
            this.updateFullscreenButton();
        });
        document.addEventListener('MSFullscreenChange', () => {
            this.updateFullscreenButton();
        });
        
        const cycleArrows = document.querySelectorAll('.cycle-arrow');
        cycleArrows.forEach(arrow => {
            arrow.addEventListener('click', (e) => {
                this.handleCycleChange(e.target.dataset.action);
            });
        });
        
    }
    
    connectComponents() {
        this.timer.setCallbacks({
            onTick: (timeRemaining, mode) => {
                this.handleTimerTick(timeRemaining, mode);
            },
            onComplete: (mode) => {
                this.handleTimerComplete(mode);
            },
            onStateChange: (state, timeRemaining) => {
                this.handleTimerStateChange(state, timeRemaining);
            },
            onModeChange: (mode, previousMode) => {
                this.handleModeChange(mode, previousMode);
            }
        });
        
        this.menu.setCallbacks({
            onModeSelect: (mode) => {
                this.handleModeSelect(mode);
            },
            onTimerAction: (action) => {
                this.handleTimerAction(action);
            }
        });
        
    }
    
    loadSavedState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.preferences);
            if (saved) {
                const preferences = JSON.parse(saved);
                if (preferences.cycles) {
                    this.currentCycles = Math.max(CYCLE_CONFIG.min, Math.min(CYCLE_CONFIG.max, preferences.cycles));
                }
            }
            
            this.timer.setMode('pomodoro');
            this.menu.selectMode('pomodoro');
            this.updateCycleDisplay();
            this.updateTimerDisplay();
            
        } catch (error) {
        }
    }
    
    setupGlobalEvents() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
            } else {
                this.updateDisplay();
            }
        });
        
        window.addEventListener('beforeunload', () => {
            this.saveState();
        });
        
        this.setupEasterEggs();
        
    }
    
    setupEasterEggs() {
        let konami = [];
        const konamiCode = [
            'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
            'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
            'KeyB', 'KeyA'
        ];
        
        document.addEventListener('keydown', (e) => {
            konami.push(e.code);
            konami = konami.slice(-konamiCode.length);
            
            if (JSON.stringify(konami) === JSON.stringify(konamiCode)) {
                this.activateKonamiCode();
            }
        });
    }
    
    activateKonamiCode() {
        this.pikachu.addSparkles();
        this.audio.playPikaSound();
        this.showNotification('Pikachu power activated! ⚡', 2000);
        
        setTimeout(() => {
            DEBUG_CONFIG.fastMode = !DEBUG_CONFIG.fastMode;
            this.showNotification(
                DEBUG_CONFIG.fastMode ? 'Fast mode ON' : 'Fast mode OFF',
                1500
            );
        }, 1000);
    }
    
    handleTimerTick(timeRemaining, mode) {
        this.updateTimerDisplay(timeRemaining);
        this.updatePikachuState();
        
        if (this.timer.isInWarningPhase()) {
            this.addWarningEffect();
        } else {
            this.removeWarningEffect();
        }
    }
    
    handleTimerComplete(mode) {
        
        this.audio.stopBackgroundMusic();
        this.audio.playCompleteSound();
        
        const message = MESSAGES.timerComplete[mode];
        this.showNotification(message, 4000);
        this.showDesktopNotification(message);
        
        this.pikachu.addSparkles();
        
        if (mode === 'pomodoro') {
            this.completedPomodoros++;
            this.currentCycleCount++;
            
            
            setTimeout(() => {
                if (this.currentCycleCount >= this.currentCycles) {
                    this.timer.setMode('long-break');
                    this.timer.start();
                    this.updateCycleDisplay(); 
                    this.showNotification(`🎉 ${this.currentCycles} cycles completed! Time for a long break!`, 5000);
                } else {
                    this.timer.setMode('short-break');
                    this.timer.start();
                    this.updateCycleDisplay();
                    this.showNotification(`Break time! Cycle ${this.currentCycleCount}/${this.currentCycles} completed`, 3000);
                }
            }, 3000);
            
        } else if (mode === 'short-break') {
            setTimeout(() => {
                this.timer.setMode('pomodoro');
                this.timer.start();
                this.updateCycleDisplay();
                this.showNotification(`Starting Pomodoro ${this.currentCycleCount + 1}/${this.currentCycles}`, 3000);
            }, 3000);
            
        } else if (mode === 'long-break') {
            setTimeout(() => {
                this.resetCycles();
                this.timer.setMode('pomodoro');
                this.menu.setState(MENU_STATES.SELECTION);
                this.menu.selectMode('pomodoro');
                this.updateTimerDisplay();
                this.updateCycleDisplay();
                this.showNotification('Long break completed! Ready for new cycles?', 3000);
            }, 3000);
        }
    }
    
    handleTimerStateChange(state, timeRemaining) {
        
        if (state === TIMER_STATES.RUNNING) {
            this.menu.setState(MENU_STATES.CONTROLS);
        } else if (state === TIMER_STATES.STOPPED) {
            this.menu.setState(MENU_STATES.SELECTION);
        }
        
        this.menu.updatePauseButton(state === TIMER_STATES.PAUSED);
        
        this.updatePikachuState();
        this.updateCycleDisplay();
        
        this.manageBackgroundMusic(state);
    }
    
    handleModeChange(mode, previousMode) {
        
        this.updateTimerDisplay();
        this.saveState();
        
    }
    
    handleModeSelect(mode) {
        if (mode === 'pomodoro') {
            this.timer.setMode(mode);
            this.audio.playBeepSound();
        }
    }
    
    handleTimerAction(action) {
        switch (action) {
            case 'start':
                if (!this.audio.isInitialized) {
                    this.audio.initialize().then(() => {
                        this.startTimer();
                    });
                } else {
                    this.startTimer();
                }
                break;
                
            case 'pause':
                this.timer.pause();
                this.audio.playBeepSound();
                break;
                
            case 'reset':
                this.resetCycles();
                this.timer.stop();
                this.timer.setMode('pomodoro');
                this.menu.setState(MENU_STATES.SELECTION);
                this.menu.selectMode('pomodoro');
                this.updateTimerDisplay();
                this.audio.playBeepSound();
                break;
        }
    }
    
    startTimer() {
        if (this.timer.isPaused()) {
            this.timer.start();
        } else {
            this.timer.setMode('pomodoro');
            this.timer.start();
            this.initializeCycles();
        }
        this.audio.playSelectSound();
    }
    
    updateTimerDisplay(timeRemaining = null) {
        const timerElement = document.getElementById('timer');
        const time = timeRemaining !== null ? timeRemaining : this.timer.timeRemaining;
        timerElement.textContent = formatTime(time);
    }
    
    updatePikachuState() {
        this.pikachu.updateStateFromTimer(
            this.timer.getState(),
            this.timer.timeRemaining,
            this.timer.currentMode
        );
    }
    
    manageBackgroundMusic(timerState) {
        if (timerState === TIMER_STATES.RUNNING) {
                const currentMode = this.timer.currentMode;
            const musicMode = (currentMode === 'pomodoro') ? 'pomodoro' : 'break';
            this.audio.playBackgroundMusic(musicMode);
        } else if (timerState === TIMER_STATES.PAUSED) {
            this.audio.pauseBackgroundMusic();
        } else if (timerState === TIMER_STATES.STOPPED || timerState === TIMER_STATES.COMPLETED) {
            this.audio.stopBackgroundMusic();
        }
    }
    
    addWarningEffect() {
        const timerElement = document.getElementById('timer');
        timerElement.classList.add('warning');
    }
    
    removeWarningEffect() {
        const timerElement = document.getElementById('timer');
        timerElement.classList.remove('warning');
    }
    
    toggleMute() {
        const muted = this.audio.toggleMute();
        this.updateMuteButton();
        
        if (!muted) {
            this.audio.playSelectSound();
        }
        
        this.showNotification(
            muted ? 'Audio muted' : 'Audio enabled',
            1000
        );
    }
    
    updateMuteButton() {
        const button = document.getElementById('mute-toggle');
        
        if (this.audio.isMuted()) {
            button.classList.add('muted');
        } else {
            button.classList.remove('muted');
        }
    }
    
    toggleFullscreen() {
        try {
            if (!document.fullscreenElement && 
                !document.webkitFullscreenElement && 
                !document.mozFullScreenElement && 
                !document.msFullscreenElement) {
                const element = document.documentElement;
                
                if (element.requestFullscreen) {
                    element.requestFullscreen();
                } else if (element.webkitRequestFullscreen) {
                    element.webkitRequestFullscreen();
                } else if (element.mozRequestFullScreen) {
                    element.mozRequestFullScreen();
                } else if (element.msRequestFullscreen) {
                    element.msRequestFullscreen();
                } else {
                    this.showNotification('Fullscreen not supported by browser', 2000);
                    return;
                }
                
                this.showNotification('Fullscreen enabled', 1000);
                
            } else {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                } else if (document.mozCancelFullScreen) {
                    document.mozCancelFullScreen();
                } else if (document.msExitFullscreen) {
                    document.msExitFullscreen();
                }
                
                this.showNotification('Fullscreen disabled', 1000);
            }
        } catch (error) {
            this.showNotification('Fullscreen error occurred', 2000);
        }
    }
    
    updateFullscreenButton() {
        const button = document.getElementById('fullscreen-toggle');
        
        const isFullscreen = !!(
            document.fullscreenElement || 
            document.webkitFullscreenElement || 
            document.mozFullScreenElement || 
            document.msFullscreenElement
        );
        
        if (isFullscreen) {
            button.classList.add('active');
        } else {
            button.classList.remove('active');
        }
        
    }
    
    handleCycleChange(action) {
        if (action === 'increase') {
            if (this.currentCycles < CYCLE_CONFIG.max) {
                this.currentCycles++;
                this.audio.playBeepSound();
            }
        } else if (action === 'decrease') {
            if (this.currentCycles > CYCLE_CONFIG.min) {
                this.currentCycles--;
                this.audio.playBeepSound();
            }
        }
        
        this.updateCycleDisplay();
        this.saveState();
        
    }
    
    updateCycleDisplay() {
        const cycleElement = document.getElementById('cycle-count');
        const decreaseBtn = document.querySelector('.cycle-arrow[data-action="decrease"]');
        const increaseBtn = document.querySelector('.cycle-arrow[data-action="increase"]');
        
        if (this.isInCycleMode && (this.timer.isRunning() || this.timer.isPaused())) {
            let displayCycle = this.currentCycleCount;
            
            if (this.timer.currentMode === 'pomodoro') {
                displayCycle = this.currentCycleCount + 1;
            } else {
                displayCycle = this.currentCycleCount;
            }
            
            cycleElement.textContent = `${displayCycle}/${this.currentCycles}`;
            
            
            decreaseBtn.style.opacity = '0.3';
            increaseBtn.style.opacity = '0.3';
            decreaseBtn.style.pointerEvents = 'none';
            increaseBtn.style.pointerEvents = 'none';
        } else {
            cycleElement.textContent = this.currentCycles;
            decreaseBtn.style.opacity = this.currentCycles <= CYCLE_CONFIG.min ? '0.3' : '0.7';
            increaseBtn.style.opacity = this.currentCycles >= CYCLE_CONFIG.max ? '0.3' : '0.7';
            decreaseBtn.style.pointerEvents = this.currentCycles <= CYCLE_CONFIG.min ? 'none' : 'auto';
            increaseBtn.style.pointerEvents = this.currentCycles >= CYCLE_CONFIG.max ? 'none' : 'auto';
        }
    }

    initializeCycles() {
        this.completedPomodoros = 0;
        this.currentCycleCount = 0;
        this.isInCycleMode = true;
    }
    
    resetCycles() {
        this.completedPomodoros = 0;
        this.currentCycleCount = 0;
        this.isInCycleMode = false;
    }
    
    updateCycleProgress() {
    }
    
    showNotification(message, duration = 3000) {
        const notification = this.notification;
        const textElement = notification.querySelector('.notification-text');
        
        textElement.textContent = message;
        notification.classList.remove('hidden');
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.classList.add('hidden');
            }, 300);
        }, duration);
        
    }
    
    showDesktopNotification(message) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(NOTIFICATION_CONFIG.title, {
                body: message,
                icon: NOTIFICATION_CONFIG.icon,
                tag: NOTIFICATION_CONFIG.tag,
                requireInteraction: NOTIFICATION_CONFIG.requireInteraction,
                silent: NOTIFICATION_CONFIG.silent
            });
            
            setTimeout(() => notification.close(), 5000);
            
        }
    }
    
    showErrorMessage(message) {
        this.showNotification(`Error: ${message}`, 5000);
    }
    
    saveState() {
        try {
            localStorage.setItem(STORAGE_KEYS.lastMode, this.timer.currentMode);
            
            const saved = localStorage.getItem(STORAGE_KEYS.preferences) || '{}';
            const preferences = JSON.parse(saved);
            preferences.cycles = this.currentCycles;
            localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences));
            
        } catch (error) {
        }
    }
    
    updateDisplay() {
        this.updateTimerDisplay();
        this.updatePikachuState();
        this.updateMuteButton();
        this.updateFullscreenButton();
        this.updateCycleDisplay();
        this.updateCycleProgress();
    }
    
    destroy() {
        this.saveState();
        
        if (this.timer) this.timer.destroy();
        if (this.pikachu) this.pikachu.destroy();
        if (this.menu) this.menu.destroy();
        if (this.audio) this.audio.destroy();
        
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    
    window.pokodoroApp = new PokodoroApp();
    await window.pokodoroApp.initialize();
    
});

window.addEventListener('beforeunload', () => {
    if (window.pokodoroApp) {
        window.pokodoroApp.destroy();
    }
});