const ExportEngine = {
    downloadJSON: (data, filename) => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = `${filename}.json`; a.click();
    },
    
    downloadMIDI: (composition, filename) => {
        if(!window.MidiWriter) return alert("MidiWriterJS not loaded.");
        const tracks = {};
        const midiWriter = new MidiWriter.Track();
        midiWriter.addEvent(new MidiWriter.ProgramChangeEvent({instrument: 1}));
        
        composition.events.forEach(ev => {
            let noteEvent = new MidiWriter.NoteEvent({
                pitch: ev.midi,
                duration: `T${ev.duration * 128}`, // Convert to ticks
                startTick: ev.time * 128,
                velocity: ev.velocity * 100
            });
            midiWriter.addEvent(noteEvent);
        });

        const write = new MidiWriter.Writer([midiWriter]);
        const a = document.createElement("a");
        a.href = write.dataUri(); a.download = `${filename}.mid`; a.click();
    }
};