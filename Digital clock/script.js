// DOM Elements for all faces
const faceIds = ['front', 'back', 'right', 'left', 'top', 'bottom'];

// State
let currentFormat = '24';
let isRotating = true;
let rotationInterval;

// Initialize clock
document.addEventListener('DOMContentLoaded', function() {
    updateTimezone();
    startClock();
    initCubeControls();
});

function startClock() {
    updateTime();
    setInterval(updateTime, 1000);
}

function updateTime() {
    const now = new Date();
    
    let hours = now.getHours();
    let minutes = now.getMinutes();
    let seconds = now.getSeconds();
    let period = '';
    
    // Format based on selection
    if (currentFormat === '12') {
        period = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
    }
    
    // Format time with leading zeros
    const timeString = formatNumber(hours) + ':' + 
                      formatNumber(minutes) + ':' + 
                      formatNumber(seconds);
    
    // Format date
    const dateString = formatDate(now);
    
    // Update all cube faces
    faceIds.forEach(face => {
        // Update time on each face
        const timeElement = document.getElementById(`${face}-time`);
        if (timeElement) {
            timeElement.textContent = timeString;
            
            // Add animation effect
            timeElement.style.transform = 'scale(1.1)';
            setTimeout(() => {
                timeElement.style.transform = 'scale(1)';
            }, 200);
        }
        
        // Update date on each face
        const dateElement = document.getElementById(`${face}-date`);
        if (dateElement) {
            dateElement.textContent = dateString;
        }
        
        // Update period on each face (for 12-hour format)
        const periodElement = document.getElementById(`${face}-period`);
        if (periodElement) {
            if (currentFormat === '12') {
                periodElement.style.display = 'block';
                periodElement.textContent = period;
                
                // Add pulse animation
                periodElement.style.animation = 'none';
                setTimeout(() => {
                    periodElement.style.animation = 'periodPulse 1s infinite';
                }, 10);
            } else {
                periodElement.style.display = 'none';
            }
        }
    });
}

function formatNumber(num) {
    return num < 10 ? '0' + num : num;
}

function formatDate(date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                   'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return `${days[date.getDay()]} ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function updateTimezone() {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const offset = new Date().getTimezoneOffset();
    const offsetHours = Math.floor(Math.abs(offset / 60));
    const offsetMinutes = Math.abs(offset % 60);
    const offsetSign = offset <= 0 ? '+' : '-';
    
    document.getElementById('global-timezone').textContent = 
        `🌍 ${timezone} (UTC${offsetSign}${formatNumber(offsetHours)}:${formatNumber(offsetMinutes)})`;
}

function setFormat(format) {
    currentFormat = format;
    
    // Update active button
    document.querySelectorAll('.format-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === format + 'H') {
            btn.classList.add('active');
        }
    });
    
    // Trigger immediate update
    updateTime();
}

function toggleRotation() {
    const cube = document.querySelector('.cube');
    if (isRotating) {
        cube.style.animation = 'none';
    } else {
        cube.style.animation = 'cubeRotate 30s infinite linear';
    }
    isRotating = !isRotating;
}

function stopRotation() {
    const cube = document.querySelector('.cube');
    cube.style.animation = 'none';
    isRotating = false;
}

function initCubeControls() {
    const cube = document.querySelector('.cube');
    
    // Manual rotation on drag
    let isDragging = false;
    let lastX, lastY;
    let rotationX = 0, rotationY = 0;
    
    cube.addEventListener('mousedown', (e) => {
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        cube.style.animation = 'none';
        isRotating = false;
        cube.style.transition = 'none';
    });
    
    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        const deltaX = e.clientX - lastX;
        const deltaY = e.clientY - lastY;
        
        rotationY += deltaX * 0.5;
        rotationX -= deltaY * 0.5;
        
        cube.style.transform = `rotateX(${rotationX}deg) rotateY(${rotationY}deg)`;
        
        lastX = e.clientX;
        lastY = e.clientY;
    });
    
    document.addEventListener('mouseup', () => {
        isDragging = false;
        cube.style.transition = 'transform 0.5s';
    });
    
    // Double click to reset rotation
    cube.addEventListener('dblclick', () => {
        rotationX = 0;
        rotationY = 0;
        cube.style.transform = 'rotateX(0deg) rotateY(0deg)';
        cube.style.animation = 'cubeRotate 30s infinite linear';
        isRotating = true;
    });
}

// Make functions globally available
window.setFormat = setFormat;
window.toggleRotation = toggleRotation;
window.stopRotation = stopRotation;