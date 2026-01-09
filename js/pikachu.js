class PikachuController {
    constructor(pikachuElement) {
        this.element = pikachuElement;
        this.currentState = null;
        this.animationId = null;
        this.celebrateTimeout = null;
        
        this.currentFrameIndex = 0;
        
        
        this.setState(PIKACHU_STATES.IDLE);
    }
    
    
    setState(newState, force = false) {
        if (newState === this.currentState && !force) {
            return;
        }
        
        const previousState = this.currentState;
        this.currentState = newState;
        
        this.stopAnimations();
        
        this.element.className = this.element.className.replace(/pikachu-\w+/g, '');
        this.element.classList.add('pikachu');
        
        
        switch (newState) {
            case PIKACHU_STATES.IDLE:
                this.startAnimation(PIKACHU_STATES.IDLE);
                this.element.classList.add('pikachu-idle');
                break;
                
            case PIKACHU_STATES.FOCUSED:
                this.startAnimation(PIKACHU_STATES.FOCUSED);
                this.element.classList.add('pikachu-focused');
                break;
                
            case PIKACHU_STATES.TIRED:
                this.startAnimation(PIKACHU_STATES.TIRED);
                this.element.classList.add('pikachu-tired');
                break;
                
            case PIKACHU_STATES.CELEBRATE:
                this.startCelebrationAnimation();
                break;
                
            case PIKACHU_STATES.REST:
                this.startAnimation(PIKACHU_STATES.REST);
                this.element.classList.add('pikachu-rest');
                break;
                
            default:
                this.setState(PIKACHU_STATES.IDLE, true);
                return;
        }
        
        this.element.classList.add('state-transition');
        setTimeout(() => {
            this.element.classList.remove('state-transition');
        }, ANIMATION_CONFIG.transitionDuration);
    }
    
    startAnimation(state) {
        const frames = SPRITE_MAP[state];
        this.currentFrameIndex = 0;
        
        if (!frames || frames.length === 0) {
            return;
        }
        
        this.updateFrame(frames);
        
        if (frames.length === 1) {
            return;
        }
        
        const frameDuration = ANIMATION_CONFIG.idleFrameDuration;
        
        this.animationId = setInterval(() => {
            this.currentFrameIndex = (this.currentFrameIndex + 1) % frames.length;
            this.updateFrame(frames);
        }, frameDuration);
        
    }
    
    
    updateFrame(frames) {
        if (frames && frames[this.currentFrameIndex]) {
            const currentSprite = frames[this.currentFrameIndex];
            this.crossfadeToSprite(currentSprite);
            
        }
    }
    
    
    
    crossfadeToSprite(newSpriteUrl) {
        this.element.style.setProperty('--next-sprite', `url('${newSpriteUrl}')`);
        
        this.element.classList.add('crossfading');
        
        setTimeout(() => {
            this.element.style.backgroundImage = `url('${newSpriteUrl}')`;
            
            this.element.classList.remove('crossfading');
            
            this.element.style.removeProperty('--next-sprite');
            
        }, ANIMATION_CONFIG.crossfadeDuration);
    }
    
    startCelebrationAnimation() {
        this.startAnimation(PIKACHU_STATES.CELEBRATE);
        this.element.classList.add('pikachu-celebrate');
        
        this.element.classList.add('celebrate-bounce');
        
        
        this.celebrateTimeout = setTimeout(() => {
            this.element.classList.remove('celebrate-bounce');
            this.setState(PIKACHU_STATES.IDLE);
        }, ANIMATION_CONFIG.celebrateDuration);
    }
    
    setStaticSprite(spriteConfig) {
        if (Array.isArray(spriteConfig)) {
            spriteConfig = spriteConfig[0];
        }
        
        if (typeof spriteConfig === 'string') {
            this.element.style.backgroundImage = `url('${spriteConfig}')`;
            this.element.style.backgroundPosition = 'center center';
            this.element.style.backgroundSize = 'contain';
        }
    }
    
    stopAnimations() {
        if (this.animationId) {
            clearInterval(this.animationId);
            this.animationId = null;
        }
        
        if (this.celebrateTimeout) {
            clearTimeout(this.celebrateTimeout);
            this.celebrateTimeout = null;
        }
        
        this.element.classList.remove(
            'pikachu-idle',
            'pikachu-celebrate', 
            'celebrate-bounce'
        );
        
    }
    
    updateStateFromTimer(timerState, timeRemaining, mode) {
        let newState = this.currentState;
        
        switch (timerState) {
            case TIMER_STATES.STOPPED:
                newState = PIKACHU_STATES.IDLE;
                break;
                
            case TIMER_STATES.RUNNING:
                if (mode === 'pomodoro') {
                    if (timeRemaining <= ANIMATION_CONFIG.warningThreshold) {
                        newState = PIKACHU_STATES.TIRED;
                    } else {
                        newState = PIKACHU_STATES.FOCUSED;
                    }
                } else {
                    newState = PIKACHU_STATES.REST;
                }
                break;
                
            case TIMER_STATES.PAUSED:
                break;
                
            case TIMER_STATES.COMPLETED:
                newState = PIKACHU_STATES.CELEBRATE;
                break;
                
            default:
                newState = PIKACHU_STATES.IDLE;
        }
        
        
        this.setState(newState);
    }
    
    getCurrentState() {
        return this.currentState;
    }
    
    isAnimating() {
        return this.animationId !== null || this.celebrateTimeout !== null;
    }
    
    refresh() {
        this.setState(this.currentState, true);
    }
    
    addSparkles() {
        const sparklesContainer = document.createElement('div');
        sparklesContainer.classList.add('sparkles');
        
        for (let i = 0; i < 8; i++) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');
            sparkle.style.left = `${Math.random() * 100}%`;
            sparkle.style.animationDelay = `${Math.random() * 2}s`;
            sparklesContainer.appendChild(sparkle);
        }
        
        this.element.parentElement.appendChild(sparklesContainer);
        
        setTimeout(() => {
            if (sparklesContainer.parentElement) {
                sparklesContainer.parentElement.removeChild(sparklesContainer);
            }
        }, 2000);
        
    }
    
    enableHoverEffects() {
        this.element.addEventListener('mouseenter', () => {
            if (this.currentState === PIKACHU_STATES.IDLE) {
                this.element.style.transform = 'scale(1.05)';
            }
        });
        
        this.element.addEventListener('mouseleave', () => {
            this.element.style.transform = '';
        });
        
        this.element.addEventListener('click', () => {
            if (this.currentState === PIKACHU_STATES.IDLE) {
                this.addSparkles();
            }
        });
        
    }
    
    destroy() {
        this.stopAnimations();
        this.element.className = 'pikachu';
        this.element.style.backgroundImage = '';
        this.element.style.transform = '';
    }
}