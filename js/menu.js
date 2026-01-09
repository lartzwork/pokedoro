class MenuController {
    constructor(menuContainer) {
        this.container = menuContainer;
        this.menuGrid = menuContainer.querySelector('.menu-grid');
        this.controlsGrid = menuContainer.querySelector('.controls-grid');
        this.state = MENU_STATES.SELECTION;
        this.selectedMode = 'pomodoro';
        this.selectedBreakMode = 'short-break';
        
        this.modeButtons = {};
        this.actionButtons = {};
        
        this.onModeSelect = null;
        this.onTimerAction = null;
        
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initializeElements() {
        const modeButtonElements = this.menuGrid.querySelectorAll('.mode-button');
        modeButtonElements.forEach(button => {
            const mode = button.dataset.mode;
            this.modeButtons[mode] = button;
        });
        
        this.actionButtons.start = document.getElementById('start-button');
        this.actionButtons.pause = document.getElementById('pause-button');
        this.actionButtons.reset = document.getElementById('reset-button');
        
    }
    
    bindEvents() {
        Object.entries(this.modeButtons).forEach(([mode, button]) => {
            button.addEventListener('click', (e) => {
                this.selectMode(mode);
                this.addClickEffect(button);
            });
            
        });
        
        this.actionButtons.start.addEventListener('click', (e) => {
            this.handleTimerAction('start');
            this.addClickEffect(this.actionButtons.start);
        });
        
        this.actionButtons.pause.addEventListener('click', (e) => {
            const label = this.actionButtons.pause.querySelector('.button-label');
            const action = label.textContent === 'RESUME' ? 'start' : 'pause';
            this.handleTimerAction(action);
            this.addClickEffect(this.actionButtons.pause);
        });
        
        this.actionButtons.reset.addEventListener('click', (e) => {
            this.handleTimerAction('reset');
            this.addClickEffect(this.actionButtons.reset);
        });
        
        const allButtons = [...Object.values(this.modeButtons), ...Object.values(this.actionButtons)];
        allButtons.forEach(button => {
        });
        
        this.bindKeyboardEvents();
        
    }
    
    bindKeyboardEvents() {
        document.addEventListener('keydown', (e) => {
            if (this.state !== MENU_STATES.SELECTION) return;
            
            switch (e.key) {
                case 'ArrowLeft':
                case 'ArrowRight':
                    e.preventDefault();
                    this.navigateHorizontal(e.key === 'ArrowRight');
                    break;
                case 'ArrowUp':
                case 'ArrowDown':
                    e.preventDefault();
                    this.navigateVertical(e.key === 'ArrowDown');
                    break;
                case 'Enter':
                case ' ':
                    e.preventDefault();
                    this.activateSelected();
                    break;
            }
        });
    }
    
    navigateHorizontal(right = true) {
        const modes = ['pomodoro', 'short-break'];
        const currentIndex = modes.indexOf(this.selectedMode);
        
        if (right && currentIndex < modes.length - 1) {
            this.selectMode(modes[currentIndex + 1]);
        } else if (!right && currentIndex > 0) {
            this.selectMode(modes[currentIndex - 1]);
        }
    }
    
    navigateVertical(down = true) {
        if (down) {
            if (this.selectedMode === 'pomodoro') {
                this.selectMode('long-break');
            } else if (this.selectedMode === 'short-break') {
                this.focusStartButton();
            }
        } else {
            if (this.selectedMode === 'long-break') {
                this.selectMode('pomodoro');
            }
        }
    }
    
    activateSelected() {
        if (this.selectedMode) {
            this.handleModeSelect();
        } else {
            this.handleTimerAction('start');
        }
    }
    
    focusStartButton() {
        this.actionButtons.start.focus();
    }
    
    selectMode(mode) {
        if (!getTimerModes()[mode]) {
            return;
        }
        
        if (mode === 'short-break' || mode === 'long-break') {
            const previousBreak = this.selectedBreakMode;
            this.selectedBreakMode = mode;
            
            this.updateModeSelection();
            
            
            return;
        }
        
        if (mode === 'pomodoro') {
            return;
        }
    }
    
    updateModeSelection() {
        Object.values(this.modeButtons).forEach(button => {
            button.classList.remove('selected');
        });
        
        if (this.modeButtons[this.selectedMode]) {
            this.modeButtons[this.selectedMode].classList.add('selected');
        }
        
        if (this.modeButtons[this.selectedBreakMode]) {
            this.modeButtons[this.selectedBreakMode].classList.add('selected');
        }
    }
    
    handleTimerAction(action) {
        
        if (this.onTimerAction) {
            this.onTimerAction(action);
        }
        
    }
    
    handleModeSelect() {
        
        if (this.onModeSelect) {
            this.onModeSelect(this.selectedMode);
        }
    }
    
    setState(newState) {
        if (newState === this.state) return;
        
        const previousState = this.state;
        this.state = newState;
        
        
        this.updateDisplay();
        this.updateContainerClass();
    }
    
    updateDisplay() {
        switch (this.state) {
            case MENU_STATES.SELECTION:
                this.showSelectionMenu();
                break;
            case MENU_STATES.CONTROLS:
                this.showControlsMenu();
                break;
        }
    }
    
    showSelectionMenu() {
        this.menuGrid.classList.remove('hidden');
        this.controlsGrid.classList.add('hidden');
        
        Object.entries(this.modeButtons).forEach(([mode, button]) => {
            const timeSpan = button.querySelector('.button-time');
            if (timeSpan) {
                timeSpan.textContent = getTimerModes()[mode].displayTime;
            }
        });
    }
    
    showControlsMenu() {
        this.menuGrid.classList.add('hidden');
        this.controlsGrid.classList.remove('hidden');
    }
    
    updateContainerClass() {
        this.container.classList.remove('timer-running', 'timer-stopped');
        
        if (this.state === MENU_STATES.CONTROLS) {
            this.container.classList.add('timer-running');
        } else {
            this.container.classList.add('timer-stopped');
        }
    }
    
    updatePauseButton(isPaused) {
        const pauseButton = this.actionButtons.pause;
        const label = pauseButton.querySelector('.button-label');
        
        if (label) {
            label.textContent = isPaused ? 'RESUME' : 'PAUSE';
        }
        
    }
    
    addClickEffect(button) {
        button.classList.add('clicked');
        setTimeout(() => {
            button.classList.remove('clicked');
        }, 200);
    }
    
    
    getSelectedMode() {
        return this.selectedMode;
    }
    
    getSelectedBreakMode() {
        return this.selectedBreakMode;
    }
    
    getState() {
        return this.state;
    }
    
    setCallbacks(callbacks) {
        if (callbacks.onModeSelect) this.onModeSelect = callbacks.onModeSelect;
        if (callbacks.onTimerAction) this.onTimerAction = callbacks.onTimerAction;
        
    }
    
    setButtonEnabled(buttonType, enabled) {
        let button;
        
        if (this.actionButtons[buttonType]) {
            button = this.actionButtons[buttonType];
        } else if (this.modeButtons[buttonType]) {
            button = this.modeButtons[buttonType];
        }
        
        if (button) {
            button.disabled = !enabled;
        }
    }
    
    destroy() {
        this.setState(MENU_STATES.SELECTION);
        this.selectMode('pomodoro');
    }
}