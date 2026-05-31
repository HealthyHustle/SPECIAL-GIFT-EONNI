/* ==========================================================================
   PARTICLE ENGINE (CANVAS SYSTEM)
   ========================================================================== */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let animationId = null;
let currentSlide = 1;

// Resizing Canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Particle Class
class Particle {
    constructor(slideNum) {
        this.reset(slideNum, true);
    }

    reset(slideNum, isInit = false) {
        this.slide = slideNum;
        this.x = Math.random() * canvas.width;
        
        // Define positioning depending on slide
        if (isInit) {
            this.y = Math.random() * canvas.height;
        } else {
            // New particles enter from off-screen
            if (this.slide === 4) {
                // Rise from bottom in Slide 4 (Hearts/Stars)
                this.y = canvas.height + 20;
            } else {
                // Fall from top in Slide 1/3 (Petals)
                this.y = -20;
            }
        }

        // Particle type based on slide
        if (this.slide === 1) {
            this.type = 'petal';
            this.size = Math.random() * 8 + 6;
            this.speedX = Math.random() * 1 - 0.5 + 0.2; // slight drift
            this.speedY = Math.random() * 0.8 + 0.5; // slow drift down
            this.color = this.getRandomColor(['#ffd3e0', '#fce4ec', '#f3e8fc', '#ffffff']);
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        } else if (this.slide === 2) {
            // Soft glowing light particles rising slowly
            this.type = 'sparkle';
            this.size = Math.random() * 4 + 2;
            this.speedX = Math.random() * 0.6 - 0.3;
            this.speedY = -(Math.random() * 0.4 + 0.2); // rising
            this.color = this.getRandomColor(['rgba(255,211,224,0.6)', 'rgba(232,213,245,0.6)', 'rgba(255,255,255,0.7)']);
            this.glow = true;
        } else if (this.slide === 3) {
            // Mix of petals and small twinkling stars
            this.type = Math.random() > 0.4 ? 'petal' : 'star';
            this.size = this.type === 'petal' ? Math.random() * 6 + 4 : Math.random() * 3 + 2;
            this.speedX = Math.random() * 0.8 - 0.4;
            this.speedY = this.type === 'petal' ? Math.random() * 0.7 + 0.4 : Math.random() * 0.3 + 0.1;
            this.color = this.type === 'petal' ? 
                this.getRandomColor(['#ffd3e0', '#ffffff', '#e8d5f5']) : 
                this.getRandomColor(['#ffe082', '#fff59d', '#ffffff']);
            this.rotation = Math.random() * Math.PI * 2;
            this.rotationSpeed = (Math.random() - 0.5) * 0.01;
        } else { // Slide 4
            // Hearts, petals, and stars
            const rand = Math.random();
            if (rand < 0.35) {
                this.type = 'heart';
                this.size = Math.random() * 8 + 6;
                this.speedY = -(Math.random() * 0.8 + 0.4); // floating upwards
                this.speedX = Math.sin(Math.random()) * 0.4;
                this.color = this.getRandomColor(['#ff8fa3', '#ffd3e0', '#f48fb1', '#e8d5f5']);
            } else if (rand < 0.7) {
                this.type = 'star';
                this.size = Math.random() * 4 + 2;
                this.speedY = -(Math.random() * 0.5 + 0.3);
                this.speedX = Math.random() * 0.6 - 0.3;
                this.color = this.getRandomColor(['#ffe082', '#ffffff', '#e8d5f5', '#fff9db']);
            } else {
                this.type = 'petal';
                this.size = Math.random() * 8 + 5;
                this.speedY = -(Math.random() * 0.6 + 0.3);
                this.speedX = Math.random() * 0.4 - 0.2;
                this.color = this.getRandomColor(['#ffd3e0', '#ffffff', '#e8d5f5']);
                this.rotation = Math.random() * Math.PI * 2;
                this.rotationSpeed = (Math.random() - 0.5) * 0.02;
            }
        }

        this.alpha = isInit ? Math.random() * 0.8 + 0.2 : 0;
        this.fadeInSpeed = 0.02;
    }

    getRandomColor(colors) {
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update(slideNum) {
        // If the particle belongs to another slide, fade it out first
        if (this.slide !== slideNum) {
            this.alpha -= 0.02;
            if (this.alpha <= 0) {
                this.reset(slideNum);
            }
        } else {
            // Fade in if newly created
            if (this.alpha < 0.8) {
                this.alpha += this.fadeInSpeed;
            }
        }

        // Apply velocities
        this.x += this.speedX;
        this.y += this.speedY;

        // Apply rotation
        if (this.rotation !== undefined) {
            this.rotation += this.rotationSpeed;
        }

        // Screen wrap or reset boundary check
        if (this.slide === 4 || this.type === 'sparkle') {
            // Floating upwards
            if (this.y < -20 || this.x < -20 || this.x > canvas.width + 20) {
                this.reset(slideNum);
            }
        } else {
            // Falling downwards
            if (this.y > canvas.height + 20 || this.x < -20 || this.x > canvas.width + 20) {
                this.reset(slideNum);
            }
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;

        if (this.type === 'petal') {
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);
            ctx.beginPath();
            // Draw cherry blossom petal shape
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-this.size, -this.size / 2, -this.size / 2, -this.size, 0, -this.size);
            ctx.bezierCurveTo(this.size / 2, -this.size, this.size, -this.size / 2, 0, 0);
            ctx.fillStyle = this.color;
            ctx.fill();
        } 
        else if (this.type === 'sparkle') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            if (this.glow) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = 'rgba(255, 182, 193, 0.8)';
            }
            ctx.fill();
        } 
        else if (this.type === 'star') {
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation || 0);
            ctx.beginPath();
            const spikes = 5;
            const outerRadius = this.size;
            const innerRadius = this.size / 2;
            let rot = Math.PI / 2 * 3;
            let cx = 0;
            let cy = 0;
            let x = cx;
            let y = cy;
            const step = Math.PI / spikes;

            ctx.moveTo(cx, cy - outerRadius);
            for (let i = 0; i < spikes; i++) {
                x = cx + Math.cos(rot) * outerRadius;
                y = cy + Math.sin(rot) * outerRadius;
                ctx.lineTo(x, y);
                rot += step;

                x = cx + Math.cos(rot) * innerRadius;
                y = cy + Math.sin(rot) * innerRadius;
                ctx.lineTo(x, y);
                rot += step;
            }
            ctx.lineTo(cx, cy - outerRadius);
            ctx.closePath();
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 6;
            ctx.shadowColor = this.color;
            ctx.fill();
        } 
        else if (this.type === 'heart') {
            ctx.translate(this.x, this.y);
            ctx.beginPath();
            const s = this.size;
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-s / 2, -s / 2, -s, -s / 3, -s, s / 3);
            ctx.bezierCurveTo(-s, s, 0, s * 1.4, 0, s * 1.7);
            ctx.bezierCurveTo(0, s * 1.4, s, s, s, s / 3);
            ctx.bezierCurveTo(s, -s / 3, s / 2, -s / 2, 0, 0);
            ctx.closePath();
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 12;
            ctx.shadowColor = 'rgba(255, 143, 163, 0.8)';
            ctx.fill();
        }

        ctx.restore();
    }
}

// Particle System Initialization
function initParticles() {
    particles = [];
    const count = 50; // balance performance and aesthetics
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(currentSlide));
    }
}

// Loop to render canvas frame-by-frame
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach(p => {
        p.update(currentSlide);
        p.draw();
    });

    animationId = requestAnimationFrame(animate);
}

// Initialize particles and run animation loop
initParticles();
animate();


/* ==========================================================================
   TYPING ANIMATION SYSTEM (SLIDE 2)
   ========================================================================== */
const messageText = "Terima kasih Eonni Febry atas 3 bulan perjalanan yang luar biasa selama mengabdi di Duta Inspirasi Indonesia Batch 20. Terima kasih atas dedikasi, semangat, perhatian, dan inspirasi yang telah diberikan. Banyak pelajaran, pengalaman, serta kenangan berharga yang akan selalu saya ingat. Semoga Eonni selalu diberikan kesehatan, kebahagiaan, dan kesuksesan dalam setiap langkah ke depannya.";
const typingEl = document.getElementById('typing-text');
let typingTimer = null;

function startTyping() {
    // Clear any active timers and empty element
    if (typingTimer) clearInterval(typingTimer);
    typingEl.textContent = '';
    
    let index = 0;
    typingTimer = setInterval(() => {
        if (index < messageText.length) {
            typingEl.textContent += messageText.charAt(index);
            index++;
            
            // Scroll down in message card if text overflows (on very small heights)
            const parent = typingEl.parentElement;
            if (parent) {
                parent.scrollTop = parent.scrollHeight;
            }
        } else {
            clearInterval(typingTimer);
            typingTimer = null;
        }
    }, 45); // Typing speed
}

function stopTyping() {
    if (typingTimer) {
        clearInterval(typingTimer);
        typingTimer = null;
    }
}


/* ==========================================================================
   SLIDE TRANSITIONS & NAVIGATION
   ========================================================================== */
const slides = document.querySelectorAll('.slide');
const nextBtns = document.querySelectorAll('.btn-next');
const backBtns = document.querySelectorAll('.btn-back');

// Delay subtitle on slide 1
setTimeout(() => {
    const subtitle = document.querySelector('#slide-1 .sub-title');
    if (subtitle) subtitle.classList.add('reveal');
}, 1500);

function changeSlide(targetSlideIndex) {
    const activeSlide = document.querySelector('.slide.active');
    if (activeSlide) activeSlide.classList.remove('active');

    // Update global slide index
    currentSlide = targetSlideIndex;

    const targetSlide = document.getElementById(`slide-${targetSlideIndex}`);
    if (targetSlide) {
        targetSlide.classList.add('active');
    }

    // Trigger slide-specific animations
    if (targetSlideIndex === 2) {
        startTyping();
    } else {
        stopTyping();
    }

    // Trigger audio activation on first slide transition if not already active
    tryPlayAudio();
}

// Add navigation button event listeners
nextBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const nextId = parseInt(btn.getAttribute('data-next'));
        changeSlide(nextId);
    });
});

backBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const prevId = parseInt(btn.getAttribute('data-prev'));
        changeSlide(prevId);
    });
});

// Interactive touch framing for mobile gallery
const photoFrames = document.querySelectorAll('.elegant-frame');
photoFrames.forEach(frame => {
    frame.addEventListener('click', () => {
        // Toggle touched class
        photoFrames.forEach(f => {
            if (f !== frame) f.classList.remove('touched');
        });
        frame.classList.toggle('touched');
    });
});


/* ==========================================================================
   WEB AUDIO API fallback synthesizer & AUDIO CONTROLLER
   ========================================================================== */
const musicBtn = document.getElementById('music-btn');
const bgMusicElement = document.getElementById('bg-music');

let isMuted = true;
let audioCtx = null;
let synthInterval = null;
let delayNode = null;
let currentChordIndex = 0;
let isSynthPlaying = false;
let userInteracted = false;

// Chord sequences: gentle progression in C major / F major pastel mood
const synthChords = [
    // Cmaj9: C3 (130.81), E3 (164.81), G3 (196.00), B3 (246.94), D4 (293.66)
    [130.81, 164.81, 196.00, 246.94, 293.66],
    // Fmaj9: F2 (87.31), A3 (220.00), C4 (261.63), E4 (329.63), G4 (392.00)
    [87.31, 220.00, 261.63, 329.63, 392.00],
    // Am9: A2 (110.00), C4 (261.63), E4 (329.63), G4 (392.00), B4 (493.88)
    [110.00, 261.63, 329.63, 392.00, 493.88],
    // G9: G2 (98.00), B3 (246.94), D4 (293.66), F4 (349.23), A4 (440.00)
    [98.00, 246.94, 293.66, 349.23, 440.00]
];

function initSynth() {
    if (audioCtx) return;
    
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Lowpass filter for smooth ambient warmth
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, audioCtx.currentTime); // very warm
    
    // Spacious Echo / Delay Effect
    delayNode = audioCtx.createDelay(1.0);
    delayNode.delayTime.setValueAtTime(0.5, audioCtx.currentTime);
    
    const feedback = audioCtx.createGain();
    feedback.gain.setValueAtTime(0.35, audioCtx.currentTime);
    
    const delayVolume = audioCtx.createGain();
    delayVolume.gain.setValueAtTime(0.25, audioCtx.currentTime);
    
    // Connect feedback loop
    delayNode.connect(feedback);
    feedback.connect(delayNode);
    
    // Connect main synth paths
    filter.connect(audioCtx.destination);
    filter.connect(delayNode);
    delayNode.connect(delayVolume);
    delayVolume.connect(audioCtx.destination);
    
    return filter;
}

function playNote(freq, startTime, duration, filterNode, type = 'triangle') {
    if (!audioCtx) return;
    
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    
    // Piano envelope: soft slide attack, long decay
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(type === 'sine' ? 0.08 : 0.04, startTime + 0.4);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    
    osc.connect(gainNode);
    gainNode.connect(filterNode);
    
    osc.start(startTime);
    osc.stop(startTime + duration);
}

function playSynthChord(chordIndex, filterNode) {
    if (!audioCtx || isMuted) return;
    
    const chord = synthChords[chordIndex];
    const now = audioCtx.currentTime;
    
    // 1. Root bass note (Sine wave for low hum)
    playNote(chord[0] / 2, now, 5.8, filterNode, 'sine');
    
    // 2. Chords mid-range harmony notes arpeggiated
    chord.slice(1).forEach((freq, idx) => {
        const strumDelay = idx * 0.2;
        playNote(freq, now + strumDelay, 5.2 - strumDelay, filterNode, 'triangle');
    });
    
    // 3. High register sparkles melody note
    const sparkleNotes = [2, 3, 4];
    const randomSparkleIndex = sparkleNotes[Math.floor(Math.random() * sparkleNotes.length)];
    const sparkleDelay = 2.2 + Math.random() * 2.0;
    playNote(chord[randomSparkleIndex] * 2, now + sparkleDelay, 2.5, filterNode, 'sine');
}

let activeFilterNode = null;

function startSynth() {
    if (isSynthPlaying) return;
    
    activeFilterNode = initSynth();
    if (!activeFilterNode) return;
    
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    
    isSynthPlaying = true;
    
    // Play immediately
    playSynthChord(currentChordIndex, activeFilterNode);
    currentChordIndex = (currentChordIndex + 1) % synthChords.length;
    
    // Set looping interval
    synthInterval = setInterval(() => {
        playSynthChord(currentChordIndex, activeFilterNode);
        currentChordIndex = (currentChordIndex + 1) % synthChords.length;
    }, 6000);
}

function stopSynth() {
    if (!isSynthPlaying) return;
    
    if (synthInterval) {
        clearInterval(synthInterval);
        synthInterval = null;
    }
    isSynthPlaying = false;
}

// Function to handle toggling and starting background music
function toggleAudio() {
    if (isMuted) {
        // Play music
        isMuted = false;
        musicBtn.classList.add('playing');
        
        // Try playing standard audio element first
        bgMusicElement.play()
            .then(() => {
                // Success! Standard MP3 is playing. Stop synth fallback.
                stopSynth();
            })
            .catch(error => {
                // Standard audio failed or not loaded (e.g. no music.mp3 file). Run synth fallback.
                console.log("Audio file fail or missing. Initiating synth fallback.");
                startSynth();
            });
    } else {
        // Mute music
        isMuted = true;
        musicBtn.classList.remove('playing');
        bgMusicElement.pause();
        stopSynth();
    }
}

// Proactive play audio on user click to unlock AudioContext on mobile
function tryPlayAudio() {
    if (!userInteracted) {
        userInteracted = true;
        // Start playing the music if it's currently silent
        if (isMuted) {
            toggleAudio();
        }
    }
}

// Button interaction
musicBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent triggering parent click events
    userInteracted = true;
    toggleAudio();
});

// Unlock AudioContext and play on body click
document.body.addEventListener('click', () => {
    if (!userInteracted) {
        tryPlayAudio();
    }
}, { once: true });
