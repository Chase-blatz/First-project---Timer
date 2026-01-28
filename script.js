const timeDisplay = document.getElementById('time');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');

const customMinutesInput = document.getElementById('custom-minutes');

let timeLeft = customMinutesInput.value * 60; // Initial time from input
let timerId = null;
let isRunning = false;

// Audio Context for beeping sound
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function updateDisplay() {
    timeDisplay.textContent = formatTime(timeLeft);
    document.title = `${formatTime(timeLeft)} - Pomodoro`;
}

function playAlarm() {
    const playBeep = (freq, startTime, duration) => {
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, startTime);
        oscillator.frequency.exponentialRampToValueAtTime(freq * 2, startTime + 0.1);

        gainNode.gain.setValueAtTime(0.5, startTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
    };

    const now = audioCtx.currentTime;
    playBeep(440, now, 0.5); // 1st beep
    playBeep(554, now + 0.2, 0.5); // 2nd beep
    playBeep(659, now + 0.4, 0.8); // 3rd beep
}

function startTimer() {
    if (isRunning) {
        pauseTimer();
        return;
    }

    if (timeLeft === 0) {
        timeLeft = customMinutesInput.value * 60;
    }

    // Resume Audio Context if suspended (browser policy)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    isRunning = true;
    startBtn.textContent = 'Pause';
    startBtn.classList.add('active');

    timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerId);
            isRunning = false;
            startBtn.textContent = 'Start';
            startBtn.classList.remove('active');
            timeLeft = 0;
            updateDisplay();
            playAlarm();
            // Optional: reset to initial value automatically
            // timeLeft = customMinutesInput.value * 60;
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timerId);
    isRunning = false;
    startBtn.textContent = 'Start';
    startBtn.classList.remove('active');
}

function resetTimer() {
    pauseTimer();
    timeLeft = customMinutesInput.value * 60;
    updateDisplay();
    document.title = 'Pomodoro Timer';
}

startBtn.addEventListener('click', startTimer);
resetBtn.addEventListener('click', resetTimer);

customMinutesInput.addEventListener('change', () => {
    // Ensure value is within bounds
    if (customMinutesInput.value < 1) customMinutesInput.value = 1;
    if (customMinutesInput.value > 180) customMinutesInput.value = 180;

    resetTimer(); // Reset timer to new value
});

// Initial display
updateDisplay();
