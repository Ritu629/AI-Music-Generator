class AIComposer {
    constructor() {
        this.composition = {
            metadata: {},
            structure: [],
            events: []
        };
    }

    analyzePrompt(prompt) {
        const p = prompt.toLowerCase();
        const meta = {
            genre: p.includes('cyber') ? 'Electronic' : p.includes('piano') ? 'Classical' : 'Orchestral',
            mood: p.includes('sad') || p.includes('relax') ? 'sad' : p.includes('epic') || p.includes('battle') ? 'epic' : 'happy',
            bpm: p.includes('epic') ? 140 : p.includes('relax') ? 75 : p.includes('cyber') ? 120 : 100,
            key: Theory.notes[Math.floor(Math.random() * Theory.notes.length)],
        };
        meta.scaleType = (meta.mood === 'happy') ? 'major' : 'minor';
        this.composition.metadata = meta;
        return meta;
    }

    generateMotif(scaleDef) {
        let motif = [];
        let timeAcc = 0;
        
        while (timeAcc < 4) { 
            if (Math.random() > 0.3) { 
                let duration = Theory.rhythms[Math.floor(Math.random() * Theory.rhythms.length)];
                if (timeAcc + duration > 4) duration = 4 - timeAcc; 
                
                motif.push({
                    timeOffset: timeAcc,
                    duration: duration,
                    scaleDegree: scaleDef[Math.floor(Math.random() * scaleDef.length)]
                });
            }
            timeAcc += 0.5; 
        }
        return motif;
    }

    humanize(value, variance) {
        return value + (Math.random() * variance - (variance / 2));
    }

    compose(prompt) {
        const meta = this.analyzePrompt(prompt);
        const rootMidi = Theory.getMidi(meta.key, 4);
        const scale = Theory.scales[meta.scaleType];
        const progChoices = Theory.progressions[meta.mood];
        
        this.composition.events = [];
        let globalTime = 0; 

        const phraseA = this.generateMotif(Theory.scales.pentatonic); 
        const phraseB = this.generateMotif(Theory.scales.pentatonic); 

        const structure = [
            { name: "Intro", bars: 4, energy: 0.3, motif: null },
            { name: "Verse", bars: 8, energy: 0.5, motif: phraseA },
            { name: "Chorus", bars: 8, energy: 1.0, motif: phraseB },
            { name: "Bridge", bars: 4, energy: 0.7, motif: phraseA },
            { name: "Outro", bars: 4, energy: 0.2, motif: null }
        ];

        this.composition.structure = structure;

        structure.forEach(section => {
            let progression = progChoices[Math.floor(Math.random() * progChoices.length)];
            
            for (let b = 0; b < section.bars; b++) {
                let barStart = globalTime;
                let chordDegree = progression[b % progression.length];
                
                let chordMidi = Theory.getChord(chordDegree, rootMidi - 12, scale); 
                
                // Chords
                this.composition.events.push({
                    track: 'Chords',
                    time: this.humanize(barStart, 0.05),
                    midi: chordMidi,
                    duration: 4, 
                    velocity: this.humanize(section.energy * 0.7, 0.1)
                });

                // Pads
                this.composition.events.push({
                    track: 'Pads',
                    time: barStart,
                    midi: [chordMidi[0], chordMidi[2]],
                    duration: 4,
                    velocity: section.energy * 0.5
                });

                // Bass
                if (section.energy > 0.3) {
                    let bassPattern = meta.genre === 'Electronic' ? 8 : 4; 
                    let step = 4 / bassPattern;
                    
                    for (let i = 0; i < bassPattern; i++) {
                        this.composition.events.push({
                            track: 'Bass',
                            time: this.humanize(barStart + (i * step), 0.02),
                            midi: [chordMidi[0] - 12], 
                            duration: step * 0.8,
                            velocity: this.humanize(0.8, 0.1)
                        });
                    }
                }

                // Drums
                if (section.energy >= 0.5) {
                    for (let i = 0; i < 4; i++) { 
                        let beatTime = barStart + i;
                        if (i % 2 === 0 || meta.genre === 'Electronic') {
                            this.composition.events.push({ track: 'Kick', time: beatTime, velocity: section.energy });
                        }
                        if (i % 2 !== 0 && section.energy > 0.6) {
                            this.composition.events.push({ track: 'Snare', time: this.humanize(beatTime, 0.05), velocity: section.energy * 0.9 });
                        }
                        for (let h = 0; h < 4; h++) {
                            this.composition.events.push({ track: 'Hat', time: this.humanize(beatTime + (h * 0.25), 0.03), velocity: section.energy * 0.4 });
                        }
                    }
                }

                // Lead
                if (section.motif) {
                    let currentMotif = (b % 2 === 0) ? section.motif : (b % 4 === 3 ? phraseB : phraseA);
                    
                    currentMotif.forEach(note => {
                        let t = barStart + note.timeOffset;
                        let melodyNote = chordMidi[0] + 12 + note.scaleDegree;
                        
                        this.composition.events.push({
                            track: 'Lead',
                            time: this.humanize(t, 0.05), 
                            midi: [melodyNote],
                            duration: note.duration,
                            velocity: this.humanize(section.energy * 0.9, 0.15) 
                        });
                    });
                }
                
                globalTime += 4; 
            }
        });

        this.composition.metadata.totalBeats = globalTime;
        return this.composition;
    }
}