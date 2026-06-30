document.addEventListener('DOMContentLoaded', () => {
    const ai = new AIComposer();
    const audio = new AudioEngine();
    let currentComp = null;
    let animFrame = null;
    let timeInterval = null; // Track timer to prevent memory leaks

    const btnGen = document.getElementById('btnGenerate');
    const btnPlay = document.getElementById('btnPlay');
    const btnStop = document.getElementById('btnStop');
    const canvas = document.getElementById('visualizerCanvas');
    const ctx = canvas.getContext('2d');
    const tbody = document.getElementById('noteTableBody');

    btnGen.addEventListener('click', async () => {
        await audio.init();
        const prompt = document.getElementById('promptInput').value || "Default Track";
        
        btnGen.innerText = "Composing...";
        
        setTimeout(() => {
            currentComp = ai.compose(prompt);
            audio.schedulePlayback(currentComp);
            updateUI(currentComp);
            btnGen.innerText = "Generate Composition";
        }, 800);
    });

    function updateUI(comp) {
        document.getElementById('aiReport').classList.remove('hidden');
        
        // Pointing to metadata correctly
        document.getElementById('repGenre').innerText = comp.metadata.genre;
        document.getElementById('repMood').innerText = comp.metadata.mood;
        document.getElementById('repKey').innerText = comp.metadata.key + " " + comp.metadata.scaleType;
        document.getElementById('repBpm').innerText = comp.metadata.bpm;

        // Safely map notes, accounting for drum tracks with no midi arrays
        tbody.innerHTML = comp.events.map(ev => {
            let notesString = ev.midi ? ev.midi.map(m => Tone.Frequency(m, "midi").toNote()).join(', ') : 'Percussion';
            let durString = ev.duration ? `${ev.duration} beats` : '1 hit';

            return `
            <tr>
                <td>Beat ${ev.time.toFixed(1)}</td>
                <td><span style="color: #6366f1; font-weight: bold;">${ev.track}</span></td>
                <td>${notesString}</td>
                <td>${durString}</td>
                <td>${Math.round(ev.velocity * 100)}</td>
            </tr>
            `;
        }).join('');
    }

    btnPlay.addEventListener('click', async () => {
        if (!currentComp) return;
        await Tone.start();
        audio.play();
        drawVisualizer();
        
        clearInterval(timeInterval);
        timeInterval = setInterval(() => {
            let secs = Math.floor(Tone.Transport.seconds);
            let mins = Math.floor(secs / 60);
            document.getElementById('timeDisplay').innerText = `${mins.toString().padStart(2, '0')}:${(secs % 60).toString().padStart(2, '0')}`;
        }, 1000);
    });

    btnStop.addEventListener('click', () => { 
        audio.stop(); 
        cancelAnimationFrame(animFrame); 
        clearInterval(timeInterval);
        document.getElementById('timeDisplay').innerText = "00:00";
    });
    
    document.getElementById('btnPause').addEventListener('click', () => {
        audio.pause();
        clearInterval(timeInterval);
    });

    document.getElementById('btnExportJson').addEventListener('click', () => {
        if(currentComp) ExportEngine.downloadJSON(currentComp, "MelodyGen_Project");
    });
    
    document.getElementById('btnExportMidi').addEventListener('click', () => {
        if(currentComp) ExportEngine.downloadMIDI(currentComp, "MelodyGen_Track");
    });

    function drawVisualizer() {
        animFrame = requestAnimationFrame(drawVisualizer);
        if (!audio.analyzer) return;
        
        canvas.width = canvas.clientWidth; canvas.height = canvas.clientHeight;
        const wave = audio.analyzer.getValue();
        
        ctx.clearRect(0,0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.strokeStyle = "#6366f1";
        ctx.lineWidth = 2;
        
        for(let i=0; i<wave.length; i++) {
            let x = (i/wave.length) * canvas.width;
            let y = ((wave[i]+1)/2) * canvas.height;
            if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
        }
        ctx.stroke();
    }
});