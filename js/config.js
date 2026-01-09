
const TIMER_MODES = {
    pomodoro: {
        duration: 1500,
        label: 'POMODORO',
        displayTime: '25:00'
    },
    'short-break': {
        duration: 300,
        label: 'SHORT BREAK',
        displayTime: '05:00'
    },
    'long-break': {
        duration: 900,
        label: 'LONG BREAK',
        displayTime: '15:00'
    }
};

const PIKACHU_STATES = {
    IDLE: 'idle',
    FOCUSED: 'focused',
    TIRED: 'tired',
    CELEBRATE: 'celebrate',
    REST: 'rest'
};

const TIMER_STATES = {
    STOPPED: 'stopped',
    RUNNING: 'running',
    PAUSED: 'paused',
    COMPLETED: 'completed'
};

const MENU_STATES = {
    SELECTION: 'selection',
    CONTROLS: 'controls'
};

const AUDIO_CONFIG = {
    volume: {
        sfx: 0.7,
        bgm: 0.3
    },
    files: {
        pika: 'assets/sounds/pika.mp3',
        beep: 'assets/sounds/beep.mp3',
        select: 'assets/sounds/select.mp3',
        complete: 'assets/sounds/complete.mp3',
        bgm: 'assets/sounds/lofi-bgm.mp3',
        bgmBreak: 'assets/sounds/lofi-break.mp3'
    }
};

const ANIMATION_CONFIG = {
    idleDuration: 4000,
    idleFrameDuration: 800,
    crossfadeDuration: 100,
    celebrateDuration: 2000,
    transitionDuration: 400,
    warningThreshold: 300
};

const MESSAGES = {
    timerComplete: {
        pomodoro: 'Time for a break! 🎉',
        'short-break': 'Break is over! Time to focus! ⚡',
        'long-break': 'Ready to get back to work! 💪'
    },
    modeSelected: {
        pomodoro: 'Pikachu is ready to focus!',
        'short-break': 'Time for a quick break!',
        'long-break': 'Enjoy your long break!'
    }
};

const STORAGE_KEYS = {
    preferences: 'pokedoro_preferences',
    lastMode: 'pokedoro_last_mode',
    settings: 'pokedoro_settings'
};

const CYCLE_CONFIG = {
    min: 1,
    max: 12,
    default: 4
};

const DEFAULT_PREFERENCES = {
    muted: false,
    lastMode: 'pomodoro',
    volume: 0.5,
    notificationsEnabled: true,
    cycles: CYCLE_CONFIG.default
};

const NOTIFICATION_CONFIG = {
    title: 'Pokedoro - Timer Complete!',
    icon: 'assets/sprites/pikachu_happy1.png',
    tag: 'pokedoro-timer',
    requireInteraction: false,
    silent: false
};

const SPRITE_MAP = {
    [PIKACHU_STATES.IDLE]: [
        'assets/sprites/pikachu/idle/pikachu-idle-1.png',
        'assets/sprites/pikachu/idle/pikachu-idle-2.png',
        'assets/sprites/pikachu/idle/pikachu-idle-3.png',
        'assets/sprites/pikachu/idle/pikachu-idle-4.png',
        'assets/sprites/pikachu/idle/pikachu-idle-5.png'
    ],
    [PIKACHU_STATES.FOCUSED]: [
        'assets/sprites/pikachu/idle/pikachu-idle-1.png',
        'assets/sprites/pikachu/idle/pikachu-idle-2.png',
        'assets/sprites/pikachu/idle/pikachu-idle-3.png',
        'assets/sprites/pikachu/idle/pikachu-idle-4.png',
        'assets/sprites/pikachu/idle/pikachu-idle-5.png'
    ],
    [PIKACHU_STATES.TIRED]: [
        'assets/sprites/pikachu/idle/pikachu-idle-1.png',
        'assets/sprites/pikachu/idle/pikachu-idle-2.png',
        'assets/sprites/pikachu/idle/pikachu-idle-3.png',
        'assets/sprites/pikachu/idle/pikachu-idle-4.png',
        'assets/sprites/pikachu/idle/pikachu-idle-5.png'
    ],
    [PIKACHU_STATES.CELEBRATE]: [
        'assets/sprites/pikachu/idle/pikachu-idle-1.png',
        'assets/sprites/pikachu/idle/pikachu-idle-2.png',
        'assets/sprites/pikachu/idle/pikachu-idle-3.png',
        'assets/sprites/pikachu/idle/pikachu-idle-4.png',
        'assets/sprites/pikachu/idle/pikachu-idle-5.png'
    ],
    [PIKACHU_STATES.REST]: [
        'assets/sprites/pikachu/idle/pikachu-idle-1.png',
        'assets/sprites/pikachu/idle/pikachu-idle-2.png',
        'assets/sprites/pikachu/idle/pikachu-idle-3.png',
        'assets/sprites/pikachu/idle/pikachu-idle-4.png',
        'assets/sprites/pikachu/idle/pikachu-idle-5.png'
    ]
};

const DEBUG_CONFIG = {
    enabled: true,
    fastMode: false,
    logLevel: 'debug'
};


function debugLog(level, message, data = null) {
    if (!DEBUG_CONFIG.enabled) return;
    
    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(DEBUG_CONFIG.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    
    if (messageLevelIndex >= currentLevelIndex) {
        const timestamp = new Date().toLocaleTimeString();
        const prefix = `[Pokedoro ${level.toUpperCase()}] ${timestamp}:`;
        
        if (data) {
            console[level](prefix, message, data);
        } else {
            console[level](prefix, message);
        }
    }
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function getTimerModes() {
    return TIMER_MODES;
}

if (typeof window !== 'undefined') {
    window.POKEDORO_CONFIG = {
        TIMER_MODES,
        PIKACHU_STATES,
        TIMER_STATES,
        MENU_STATES,
        AUDIO_CONFIG,
        ANIMATION_CONFIG,
        MESSAGES,
        STORAGE_KEYS,
        DEFAULT_PREFERENCES,
        NOTIFICATION_CONFIG,
        SPRITE_MAP,
        DEBUG_CONFIG,
        CYCLE_CONFIG,
        debugLog,
        formatTime,
        getTimerModes
    };
}