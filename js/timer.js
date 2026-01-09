class PokodoroTimer {
    constructor() {
        this.timeRemaining = 0;
        this.currentMode = 'pomodoro';
        this.state = TIMER_STATES.STOPPED;
        this.intervalId = null;
        this.startTime = null;
        this.pausedTime = 0;
        
        this.onTick = null;
        this.onComplete = null;
        this.onStateChange = null;
        this.onModeChange = null;
        
        this.setMode('pomodoro');
        
    }
    
    setMode(mode) {
        if (!getTimerModes()[mode]) {
            return false;
        }
        
        if (this.state === TIMER_STATES.RUNNING) {
            this.stop();
        }
        
        const previousMode = this.currentMode;
        this.currentMode = mode;
        this.timeRemaining = getTimerModes()[mode].duration;
        this.state = TIMER_STATES.STOPPED;
        
        
        if (this.onModeChange && previousMode !== mode) {
            this.onModeChange(mode, previousMode);
        }
        
        if (this.onStateChange) {
            this.onStateChange(this.state, this.timeRemaining);
        }
        
        return true;
    }
    
    start() {
        if (this.state === TIMER_STATES.RUNNING) {
            return false;
        }
        
        if (this.state === TIMER_STATES.PAUSED) {
            const totalTime = getTimerModes()[this.currentMode].duration;
            const elapsedTime = totalTime - this.timeRemaining;
            this.startTime = Date.now() - (elapsedTime * 1000);
        } else {
            this.startTime = Date.now();
            this.pausedTime = 0;
        }
        
        this.state = TIMER_STATES.RUNNING;
        this.intervalId = setInterval(() => this.tick(), 1000);
        
        
        if (this.onStateChange) {
            this.onStateChange(this.state, this.timeRemaining);
        }
        
        this.tick();
        
        return true;
    }
    
    pause() {
        if (this.state !== TIMER_STATES.RUNNING) {
            return false;
        }
        
        this.state = TIMER_STATES.PAUSED;
        this.pausedTime = Date.now() - this.startTime;
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        
        if (this.onStateChange) {
            this.onStateChange(this.state, this.timeRemaining);
        }
        
        return true;
    }
    
    stop() {
        const previousState = this.state;
        this.state = TIMER_STATES.STOPPED;
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        this.timeRemaining = getTimerModes()[this.currentMode].duration;
        this.startTime = null;
        this.pausedTime = 0;
        
        
        if (this.onStateChange) {
            this.onStateChange(this.state, this.timeRemaining);
        }
        
        return true;
    }
    
    tick() {
        if (this.state !== TIMER_STATES.RUNNING) {
            return;
        }
        
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const newTimeRemaining = Math.max(0, getTimerModes()[this.currentMode].duration - elapsed);
        
        if (newTimeRemaining !== this.timeRemaining) {
            this.timeRemaining = newTimeRemaining;
            
            if (this.onTick) {
                this.onTick(this.timeRemaining, this.currentMode);
            }
            
        }
        
        if (this.timeRemaining <= 0) {
            this.complete();
        }
    }
    
    complete() {
        this.state = TIMER_STATES.COMPLETED;
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        
        if (this.onComplete) {
            this.onComplete(this.currentMode);
        }
        
        if (this.onStateChange) {
            this.onStateChange(this.state, 0);
        }
        
        setTimeout(() => {
            if (this.state === TIMER_STATES.COMPLETED) {
                this.stop();
            }
        }, 3000);
    }
    
    getFormattedTime() {
        return formatTime(this.timeRemaining);
    }
    
    getCurrentModeInfo() {
        return getTimerModes()[this.currentMode];
    }
    
    isInWarningPhase() {
        return this.currentMode === 'pomodoro' && 
               this.timeRemaining <= ANIMATION_CONFIG.warningThreshold &&
               this.timeRemaining > 0;
    }
    
    getProgress() {
        const totalTime = getTimerModes()[this.currentMode].duration;
        const elapsed = totalTime - this.timeRemaining;
        return Math.round((elapsed / totalTime) * 100);
    }
    
    getState() {
        return this.state;
    }
    
    isRunning() {
        return this.state === TIMER_STATES.RUNNING;
    }
    
    isPaused() {
        return this.state === TIMER_STATES.PAUSED;
    }
    
    isStopped() {
        return this.state === TIMER_STATES.STOPPED;
    }
    
    isCompleted() {
        return this.state === TIMER_STATES.COMPLETED;
    }
    
    setCallbacks(callbacks) {
        if (callbacks.onTick) this.onTick = callbacks.onTick;
        if (callbacks.onComplete) this.onComplete = callbacks.onComplete;
        if (callbacks.onStateChange) this.onStateChange = callbacks.onStateChange;
        if (callbacks.onModeChange) this.onModeChange = callbacks.onModeChange;
        
    }
    
    clearCallbacks() {
        this.onTick = null;
        this.onComplete = null;
        this.onStateChange = null;
        this.onModeChange = null;
        
    }
    
    destroy() {
        this.stop();
        this.clearCallbacks();
    }
}