const Theory = {
    notes: ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"],
    scales: {
        major: [0, 2, 4, 5, 7, 9, 11],
        minor: [0, 2, 3, 5, 7, 8, 10],
        dorian: [0, 2, 3, 5, 7, 9, 10],
        pentatonic: [0, 3, 5, 7, 10]
    },
    progressions: {
        epic: [[0, 5, 3, 4], [0, 5, 7, 4]],
        sad: [[0, 3, 4, 5], [5, 4, 0, 0]], 
        happy: [[0, 3, 4, 0], [0, 5, 3, 4]], 
        cyberpunk: [[0, 0, 7, 3], [0, 2, 0, 5]]
    },
    rhythms: [0.25, 0.5, 1, 2], // 16th, 8th, quarter, half notes

    getMidi: (note, octave) => Theory.notes.indexOf(note) + (octave + 1) * 12,
    
    getChord: (degree, rootMidi, scale) => {
        let chord = [];
        for (let i = 0; i < 3; i++) {
            let scaleIdx = (degree + (i * 2)) % scale.length;
            let octaveShift = Math.floor((degree + (i * 2)) / scale.length) * 12;
            chord.push(rootMidi + scale[scaleIdx] + octaveShift);
        }
        return chord;
    }
};