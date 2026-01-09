class AudioController {
    constructor() {
        this.sounds = {};
        this.bgm = null;
        this.bgmBreak = null;
        this.muted = false;
        this.volume = AUDIO_CONFIG.volume;
        this.isInitialized = false;
        
    }
    
    async initialize() {
        if (this.isInitialized) {
            return true;
        }
        
        try {
            if (typeof Howl === 'undefined') {
                return false;
            }
            
            await this.loadSounds();
            this.loadBackgroundMusic();
            this.loadPreferences();
            
            this.isInitialized = true;
            return true;
            
        } catch (error) {
            return false;
        }
    }
    
    async loadSounds() {
        const soundPromises = [];
        
        const soundDefinitions = {
            pika: {
                src: [AUDIO_CONFIG.files.pika],
                volume: this.volume.sfx,
                preload: true
            },
            beep: {
                src: [AUDIO_CONFIG.files.beep],
                volume: this.volume.sfx * 0.7,
                preload: true
            },
            select: {
                src: [AUDIO_CONFIG.files.select],
                volume: this.volume.sfx,
                preload: true
            },
            complete: {
                src: [AUDIO_CONFIG.files.complete],
                volume: this.volume.sfx * 1.2,
                preload: true
            }
        };
        
        for (const [name, config] of Object.entries(soundDefinitions)) {
            try {
                this.sounds[name] = new Howl(config);
            } catch (error) {
                this.sounds[name] = {
                    play: () => {},
                    volume: () => {},
                    stop: () => {}
                };
            }
        }
        
    }
    
    loadBackgroundMusic() {
        try {
            this.bgm = new Howl({
                src: [AUDIO_CONFIG.files.bgm],
                volume: this.volume.bgm,
                loop: true,
                preload: false,
                html5: true
            });
            
            this.bgmBreak = new Howl({
                src: [AUDIO_CONFIG.files.bgmBreak],
                volume: this.volume.bgm,
                loop: true,
                preload: false,
                html5: true
            });
            
        } catch (error) {
            this.bgm = null;
            this.bgmBreak = null;
        }
    }
    
    playSound(soundName) {
        if (this.muted || !this.isInitialized) {
            return;
        }
        
        if (this.sounds[soundName]) {
            try {
                this.sounds[soundName].play();
            } catch (error) {
            }
        } else {
        }
    }
    
    playPikaSound() {
        this.playSound('pika');
    }
    
    playBeepSound() {
        this.playSound('beep');
    }
    
    playSelectSound() {
        this.playSound('select');
    }
    
    playCompleteSound() {
        this.playSound('complete');
    }
    
    playBackgroundMusic(mode = 'pomodoro') {
        if (this.muted || !this.isInitialized) {
            return;
        }
        
        this.stopBackgroundMusic();
        
        try {
            const musicToPlay = (mode === 'pomodoro') ? this.bgm : this.bgmBreak;
            
            if (musicToPlay && !musicToPlay.playing()) {
                musicToPlay.play();
            }
        } catch (error) {
        }
    }
    
    stopBackgroundMusic() {
        if (this.bgm && this.bgm.playing()) {
            this.bgm.stop();
        }
        if (this.bgmBreak && this.bgmBreak.playing()) {
            this.bgmBreak.stop();
        }
    }
    
    pauseBackgroundMusic() {
        if (this.bgm && this.bgm.playing()) {
            this.bgm.pause();
        }
    }
    
    resumeBackgroundMusic() {
        if (this.bgm && !this.muted) {
            this.bgm.play();
        }
    }
    
    toggleMute() {
        this.muted = !this.muted;
        
        if (this.muted) {
            this.stopBackgroundMusic();
        }
        this.savePreferences();
        
        
        return this.muted;
    }
    
    isMuted() {
        return this.muted;
    }
    
    setVolume(sfxVolume, bgmVolume) {
        if (sfxVolume !== undefined) {
            this.volume.sfx = Math.max(0, Math.min(1, sfxVolume));
            
            Object.values(this.sounds).forEach(sound => {
                if (sound.volume) {
                    sound.volume(this.volume.sfx);
                }
            });
        }
        
        if (bgmVolume !== undefined) {
            this.volume.bgm = Math.max(0, Math.min(1, bgmVolume));
            
            if (this.bgm && this.bgm.volume) {
                this.bgm.volume(this.volume.bgm);
            }
        }
        
        this.savePreferences();
    }
    
    getVolume() {
        return { ...this.volume };
    }
    
    loadPreferences() {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.preferences);
            if (saved) {
                const preferences = JSON.parse(saved);
                this.muted = preferences.muted || false;
                
                if (preferences.volume) {
                    this.volume.sfx = preferences.volume.sfx || AUDIO_CONFIG.volume.sfx;
                    this.volume.bgm = preferences.volume.bgm || AUDIO_CONFIG.volume.bgm;
                }
                
            }
        } catch (error) {
        }
    }
    
    savePreferences() {
        try {
            const preferences = {
                muted: this.muted,
                volume: this.volume
            };
            
            localStorage.setItem(STORAGE_KEYS.preferences, JSON.stringify(preferences));
        } catch (error) {
        }
    }
    
    checkAudioSupport() {
        if (typeof Audio === 'undefined') {
            return false;
        }
        
        if (typeof Howl === 'undefined') {
            return false;
        }
        
        return true;
    }
    
    setupAutoInitialization() {
        const initializeOnce = async () => {
            await this.initialize();
            document.removeEventListener('click', initializeOnce);
            document.removeEventListener('keydown', initializeOnce);
            document.removeEventListener('touchstart', initializeOnce);
        };
        
        document.addEventListener('click', initializeOnce, { once: true });
        document.addEventListener('keydown', initializeOnce, { once: true });
        document.addEventListener('touchstart', initializeOnce, { once: true });
        
    }
    
    getState() {
        return {
            initialized: this.isInitialized,
            muted: this.muted,
            volume: this.volume,
            bgmPlaying: this.bgm ? this.bgm.playing() : false
        };
    }
    
    destroy() {
        this.stopBackgroundMusic();
        
        Object.values(this.sounds).forEach(sound => {
            if (sound.stop) {
                sound.stop();
            }
        });
        
        this.sounds = {};
        this.bgm = null;
        this.isInitialized = false;
        
    }
}