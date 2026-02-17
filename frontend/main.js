// Global variables for authentication
let currentUser = null;
let authToken = localStorage.getItem('authToken');

// Initialize Leaflet map centered on India
var map = L.map('map').setView([22.5937, 78.9629], 5);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(map);

const resultDiv = document.getElementById('result');
const resetBtn = document.getElementById('resetBtn');

// Authentication elements
const userStatus = document.getElementById('user-status');
const usernameDisplay = document.getElementById('username-display');
const logoutBtn = document.getElementById('logoutBtn');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const showRegisterBtn = document.getElementById('showRegisterBtn');
const showLoginBtn = document.getElementById('showLoginBtn');

// Feedback elements
const feedbackSection = document.getElementById('feedback-section');
const feedbackText = document.getElementById('feedback-text');
const submitFeedbackBtn = document.getElementById('submitFeedbackBtn');
const feedbackItems = document.getElementById('feedback-items');

// === THEME TOGGLE ===
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    });
    // On load, set theme
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
    }
}

// === DASHBOARD ===
const historyTableBody = document.querySelector('#history-table tbody');
const trendsChartCanvas = document.getElementById('trendsChart');
let trendsChart = null;
const compareBtn = document.getElementById('compareBtn');
const compareResult = document.getElementById('compare-result');

async function loadReportHistory() {
    try {
        const response = await fetch('http://localhost:8000/reports/history');
        if (response.ok) {
            const data = await response.json();
            historyTableBody.innerHTML = '';
            const chartLabels = [];
            const chartScores = [];
            data.forEach(row => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td>${row.date}</td><td>${row.score}</td><td>${row.class}</td>`;
                historyTableBody.appendChild(tr);
                chartLabels.push(row.date);
                chartScores.push(row.score);
            });
            // Update chart
            if (trendsChart) trendsChart.destroy();
            trendsChart = new Chart(trendsChartCanvas, {
                type: 'line',
                data: {
                    labels: chartLabels.reverse(),
                    datasets: [{
                        label: 'Solar Suitability Score',
                        data: chartScores.reverse(),
                        borderColor: '#1a237e',
                        backgroundColor: 'rgba(26,35,126,0.1)',
                        fill: true,
                        tension: 0.2
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: { y: { min: 0, max: 100 } }
                }
            });
        }
    } catch (err) {
        historyTableBody.innerHTML = '<tr><td colspan="3">Failed to load history</td></tr>';
    }
}

compareBtn.addEventListener('click', async () => {
    const loc1 = document.getElementById('compare-location1').value.trim();
    const loc2 = document.getElementById('compare-location2').value.trim();
    if (!loc1 || !loc2) {
        compareResult.textContent = 'Please enter both locations.';
        return;
    }
    compareResult.textContent = 'Comparing...';
    try {
        const response = await fetch('http://localhost:8000/compare', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ location1: loc1, location2: loc2 })
        });
        if (response.ok) {
            const data = await response.json();
            compareResult.innerHTML = `<b>${data.better}</b> is better for solar (Scores: ${data.location1}: ${data.score1}, ${data.location2}: ${data.score2})`;
        } else {
            compareResult.textContent = 'Comparison failed.';
        }
    } catch (err) {
        compareResult.textContent = 'Comparison failed.';
    }
});

// Load dashboard on page load
window.addEventListener('DOMContentLoaded', () => {
    loadReportHistory();
});

// === CHATBOT ===
const chatbotSection = document.getElementById('chatbot-section');
const chatbotMessages = document.getElementById('chatbot-messages');
const chatbotInput = document.getElementById('chatbot-input');
const chatbotSend = document.getElementById('chatbot-send');

function appendChatMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.innerHTML = `<b>${sender}:</b> ${text}`;
    chatbotMessages.appendChild(msgDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

chatbotSend.addEventListener('click', async () => {
    const msg = chatbotInput.value.trim();
    if (!msg) return;
    appendChatMessage('You', msg);
    chatbotInput.value = '';
    try {
        const response = await fetch('http://localhost:8000/chatbot', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: msg })
        });
        if (response.ok) {
            const data = await response.json();
            appendChatMessage('SolarBot', data.response);
        } else {
            appendChatMessage('SolarBot', 'Sorry, I could not answer that.');
        }
    } catch (err) {
        appendChatMessage('SolarBot', 'Sorry, I could not answer that.');
    }
});

chatbotInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') chatbotSend.click();
});

// Check if user is already logged in
if (authToken) {
    checkAuthStatus();
}

// Authentication functions
function checkAuthStatus() {
    // For now, we'll assume the token is valid
    // In a real app, you'd verify the token with the backend
    const username = localStorage.getItem('username');
    if (username) {
        currentUser = username;
        showUserStatus();
    }
}

function showUserStatus() {
    loginForm.style.display = 'none';
    registerForm.style.display = 'none';
    userStatus.style.display = 'flex';
    usernameDisplay.textContent = `Welcome, ${currentUser}!`;
}

function showLoginForm() {
    loginForm.style.display = 'block';
    registerForm.style.display = 'none';
    userStatus.style.display = 'none';
}

function showRegisterForm() {
    loginForm.style.display = 'none';
    registerForm.style.display = 'block';
    userStatus.style.display = 'none';
}

function logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('username');
    currentUser = null;
    authToken = null;
    showLoginForm();
    hideFeedbackSection();
}

// Event listeners for authentication
loginBtn.addEventListener('click', async () => {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    if (!username || !password) {
        alert('Please enter both username and password');
        return;
    }
    
    try {
        const formData = new FormData();
        formData.append('username', username);
        formData.append('password', password);
        
        const response = await fetch('http://localhost:8000/login', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            const data = await response.json();
            authToken = data.access_token;
            currentUser = username;
            localStorage.setItem('authToken', authToken);
            localStorage.setItem('username', username);
            showUserStatus();
            alert('Login successful!');
        } else {
            alert('Login failed. Please check your credentials.');
        }
    } catch (error) {
        alert('Login failed. Please try again.');
    }
});

registerBtn.addEventListener('click', async () => {
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    
    if (!username || !email || !password) {
        alert('Please fill in all fields');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:8000/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });
        
        if (response.ok) {
            alert('Registration successful! Please login.');
            showLoginForm();
            // Clear register form
            document.getElementById('register-username').value = '';
            document.getElementById('register-email').value = '';
            document.getElementById('register-password').value = '';
        } else {
            const error = await response.json();
            alert(`Registration failed: ${error.detail}`);
        }
    } catch (error) {
        alert('Registration failed. Please try again.');
    }
});

logoutBtn.addEventListener('click', logout);
showRegisterBtn.addEventListener('click', showRegisterForm);
showLoginBtn.addEventListener('click', showLoginForm);

// Feedback functions
function showFeedbackSection() {
    if (currentUser) {
        feedbackSection.style.display = 'block';
        loadFeedback();
    }
}

function hideFeedbackSection() {
    feedbackSection.style.display = 'none';
    feedbackText.value = '';
}

async function loadFeedback() {
    if (!window.currentLocationId) return;
    
    try {
        const response = await fetch(`http://localhost:8000/feedback/${window.currentLocationId}`);
        if (response.ok) {
            const feedbacks = await response.json();
            displayFeedback(feedbacks);
        }
    } catch (error) {
        console.error('Error loading feedback:', error);
    }
}

function displayFeedback(feedbacks) {
    feedbackItems.innerHTML = '';
    if (feedbacks.length === 0) {
        feedbackItems.innerHTML = '<p>No feedback yet. Be the first to share!</p>';
        return;
    }
    
    feedbacks.forEach(feedback => {
        const feedbackItem = document.createElement('div');
        feedbackItem.className = 'feedback-item';
        feedbackItem.innerHTML = `
            <div class="feedback-text">"${feedback.feedback_text}"</div>
            <div class="feedback-meta">Submitted on ${feedback.submitted_at}</div>
        `;
        feedbackItems.appendChild(feedbackItem);
    });
}

submitFeedbackBtn.addEventListener('click', async () => {
    if (!currentUser) {
        alert('Please login to submit feedback');
        return;
    }
    
    if (!window.currentLocationId) {
        alert('Please select a location first');
        return;
    }
    
    const feedbackText = document.getElementById('feedback-text').value.trim();
    if (!feedbackText) {
        alert('Please enter feedback text');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:8000/feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                location_id: window.currentLocationId,
                feedback_text: feedbackText
            })
        });
        
        if (response.ok) {
            alert('Feedback submitted successfully!');
            document.getElementById('feedback-text').value = '';
            loadFeedback();
        } else {
            alert('Failed to submit feedback. Please try again.');
        }
    } catch (error) {
        alert('Failed to submit feedback. Please try again.');
    }
});

// Original map and prediction functions
function showSpinner() {
    resultDiv.innerHTML = '<div class="spinner"></div>';
}

function showResult(data) {
    let classText = '';
    let classClass = '';
    if (data.class === 'Good') {
        classText = 'Good (Recommended)';
        classClass = 'result-good';
    } else if (data.class === 'Average') {
        classText = 'Average (Consider with Caution)';
        classClass = 'result-average';
    } else {
        classText = 'Poor (Not Recommended)';
        classClass = 'result-poor';
    }
    resultDiv.innerHTML = `
        <h2>Solar Suitability Prediction</h2>
        <p><strong>Score:</strong> ${data.score}</p>
        <p><strong>Class:</strong> <span class="${classClass}">${classText}</span></p>
    `;
    
    // Show feedback section if user is logged in
    if (currentUser) {
        showFeedbackSection();
    }
}

function showError(msg) {
    resultDiv.innerHTML = `<span style="color:red">${msg}</span>`;
}

map.on('click', function(e) {
    if (window.selectedMarker) {
        map.removeLayer(window.selectedMarker);
    }
    window.selectedMarker = L.marker(e.latlng).addTo(map);
    showSpinner();
    resetBtn.style.display = 'block';
    
    // Generate a simple location ID based on coordinates
    window.currentLocationId = Math.floor(Math.abs(e.latlng.lat * 1000) + Math.abs(e.latlng.lng * 1000));
    
    fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            latitude: e.latlng.lat,
            longitude: e.latlng.lng
        })
    })
    .then(response => {
        if (!response.ok) throw new Error('Server error');
        return response.json();
    })
    .then(data => {
        if (typeof data.score === 'undefined' || typeof data.class === 'undefined') {
            showError('Invalid response from server.');
        } else {
            showResult(data);
        }
    })
    .catch(err => {
        showError('Error fetching prediction. Please try again.');
    });
});

resetBtn.addEventListener('click', function() {
    if (window.selectedMarker) {
        map.removeLayer(window.selectedMarker);
        window.selectedMarker = null;
    }
    resultDiv.innerHTML = '';
    resetBtn.style.display = 'none';
    hideFeedbackSection();
});
