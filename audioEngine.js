class AudioEngine {
    constructor() {
        this.synths = {};
        this.fx = {};
        this.isInitialized = false;
    }

    async init() {
        if (this.isInitialized) return;
        await Tone.start();
        
        // --- STEP 10: Audio Effects Pipeline ---
        this.fx.eq = new Tone.EQ3({ low: 2, mid: 0, high: 1 }).toDestination();
        this.fx.compressor = new Tone.Compressor({ threshold: -24, ratio: 4 }).connect(this.fx.eq);
        this.fx.limiter = new Tone.Limiter(-2).connect(this.fx.compressor);
        
        this.fx.reverb = new Tone.Reverb({ decay: 3, preDelay: 0.1 }).connect(this.fx.limiter);
        this.fx.delay = new Tone.PingPongDelay({ delayTime: "8n", feedback: 0.3 }).connect(this.fx.reverb);

        // --- STEP 7: Track Assignments (Synths acting as placeholders for Samplers) ---
        // In a full production environment, replace PolySynth with Tone.Sampler mapping to actual .wav files
        this.synths.Lead = new Tone.PolySynth(Tone.Synth, { oscillator: {type: "sawtooth"} }).connect(this.fx.delay);
        this.synths.Chords = new Tone.PolySynth(Tone.Synth, { oscillator: {type: "triangle"} }).connect(this.fx.reverb);
        this.synths.Pads = new Tone.PolySynth(Tone.Synth, { oscillator: {type: "sine"}, envelope: { attack: 2, release: 3 } }).connect(this.fx.reverb);
        this.synths.Bass = new Tone.MonoSynth({ oscillator: {type: "square"}, filter: {type: "lowpass", frequency: 150} }).connect(this.fx.compressor);
        
        // Drums
        this.synths.Kick = new Tone.MembraneSynth().connect(this.fx.compressor);
        this.synths.Snare = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.005, decay: 0.2, sustain: 0 } }).connect(this.fx.compressor);
        this.synths.Hat = new Tone.MetalSynth({ frequency: 200, envelope: { attack: 0.001, decay: 0.05, release: 0.01 }, harmonicity: 5.1 }).connect(this.fx.compressor);

        this.isInitialized = true;
    }

    schedulePlayback(composition) {
        this.stop(); // Clear previous
        Tone.Transport.bpm.value = composition.metadata.bpm;

        composition.events.forEach(ev => {
            const timeStr = `+${ev.time} * 4n`; // Convert beats to transport time
            Tone.Transport.schedule((time) => {
                const synth = this.synths[ev.track];
                if (!synth) return;

                if (ev.midi) {
                    const freqs = ev.midi.map(m => Tone.Frequency(m, "midi").toNote());
                    synth.triggerAttackRelease(freqs, ev.duration + " * 4n", time, ev.velocity);
                } else {
                    // Percussion
                    synth.triggerAttackRelease("16n", time, ev.velocity);
                }
            }, timeStr);
        });
    }

    // --- STEP 11: Fix Playback (No Hanging Notes) ---
    play() { Tone.Transport.start(); }
    
    pause() { 
        Tone.Transport.pause(); 
        this.releaseAllNotes();
    }
    
    stop() { 
        Tone.Transport.stop(); 
        Tone.Transport.cancel(); // Clears transport schedule
        this.releaseAllNotes();
    }

    releaseAllNotes() {
        // Prevents notes from sustaining endlessly when playback halts
        Object.values(this.synths).forEach(synth => {
            if (synth.releaseAll) synth.releaseAll();
            else if (synth.triggerRelease) synth.triggerRelease();
        });
    }
}