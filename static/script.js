// Professional Face Attendance System Client
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const preview = document.getElementById('preview');
const snapBtn = document.getElementById('snap');
const identifyBtn = document.getElementById('identifyBtn');
const resultEl = document.getElementById('result');
const reloadBtn = document.getElementById('reload-btn');
const attendanceList = document.getElementById('attendance-list');
const clearBtn = document.getElementById('clearBtn');

// Initialize webcam
async function startCam(){
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 320, height: 240, facingMode: 'user' },
      audio: false
    });
    video.srcObject = stream;
    console.log('Camera initialized successfully');
  } catch(e) {
    console.warn('Webcam not available:', e);
    showNotification('Camera access denied. Please allow camera permissions.', 'warning');
  }
}

// Start camera on load
startCam();

// Enhanced snapshot functionality
snapBtn.onclick = () => {
  try {
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    preview.src = dataUrl;
    preview.style.display = 'block';

    // Add visual feedback
    snapBtn.innerHTML = '<i class="fas fa-check"></i> Captured!';
    snapBtn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    setTimeout(() => {
      snapBtn.innerHTML = '<i class="fas fa-camera"></i> Take Snapshot';
      snapBtn.style.background = '';
    }, 1500);

    showNotification('Image captured successfully!', 'success');
  } catch(e) {
    showNotification('Failed to capture image: ' + e.message, 'error');
  }
};

// Enhanced identification with loading states
identifyBtn.onclick = async () => {
  if (!preview.src || preview.style.display === 'none') {
    showNotification('Please take a snapshot first.', 'warning');
    return;
  }

  // Show loading state
  resultEl.style.display = 'block';
  identifyBtn.disabled = true;
  identifyBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
  resultEl.innerHTML = '<div class="processing"><i class="fas fa-brain"></i><p>Analyzing face...</p></div>';

  try {
    const body = { image_base64: preview.src };
    const response = await fetch('/identify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const result = await response.json();

    if (response.ok) {
      displayResult(result);
      showNotification('Face recognition completed!', 'success');
      loadAttendance();
    } else {
      throw new Error(result.error || 'Identification failed');
    }
  } catch (error) {
    console.error('Identification error:', error);
    resultEl.innerHTML = `<div class="error"><i class="fas fa-exclamation-triangle"></i><p>Error: ${error.message}</p></div>`;
    showNotification('Face recognition failed: ' + error.message, 'error');
  } finally {
    // Reset button state
    identifyBtn.disabled = false;
    identifyBtn.innerHTML = '<i class="fas fa-search"></i> Identify Face';
  }
};

// Enhanced result display
function displayResult(result) {
  if (!result) {
    resultEl.innerHTML = '<div class="error"><i class="fas fa-exclamation-triangle"></i><p>No response received</p></div>';
    return;
  }

  if (result.error) {
    resultEl.innerHTML = `<div class="error"><i class="fas fa-exclamation-triangle"></i><p>Error: ${result.error}</p></div>`;
    return;
  }

  if (result.matches && result.matches.length > 0) {
    let html = `<div class="success-result"><i class="fas fa-check-circle"></i><h3>Faces Detected!</h3><p>Found ${result.faces_found || result.matches.length} face(s)</p><div class="matches">`;

    result.matches.forEach((match, i) => {
      const confidence = match.distance ? (1 - match.distance) * 100 : 0;
      const status = match.marked ? 'Attendance recorded' : (match.name ? 'Already present today' : 'Not marked');

      html += `
        <div class="match-item ${match.name ? 'identified' : 'unknown'}">
          <div class="match-header">
            <i class="fas fa-${match.name ? 'user-check' : 'user-times'}"></i>
            <span class="face-number">Face #${i+1}</span>
          </div>
          <div class="match-details">
            <span class="name">${match.name || 'Unknown'}</span>
            ${match.distance ? `<span class="confidence">Confidence: ${confidence.toFixed(1)}%</span>` : ''}
            <span class="status">${status}</span>
          </div>
        </div>
      `;
    });

    html += '</div></div>';
    resultEl.innerHTML = html;
  } else {
    resultEl.innerHTML = `
      <div class="unknown-result">
        <i class="fas fa-user-times"></i>
        <h3>No Faces Detected</h3>
        <p>${result.message || 'Please try again with a clearer image'}</p>
      </div>
    `;
  }
}

// Load attendance records with enhanced display
async function loadAttendance(){
  try {
    attendanceList.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><p>Loading attendance...</p></div>';
    const response = await fetch('/attendance');
    const data = await response.json();

    if (!data.entries || data.entries.length === 0) {
      attendanceList.innerHTML = '<div class="no-records"><i class="fas fa-calendar-times"></i><p>No attendance entries yet.</p></div>';
      return;
    }

    let html = '<div class="attendance-table">';
    html += '<div class="table-header"><span>Name</span><span>Timestamp</span><span>Date</span></div>';

    data.entries.slice().reverse().forEach(entry => {
      html += `
        <div class="table-row">
          <span class="name"><i class="fas fa-user"></i>${entry.name}</span>
          <span class="timestamp"><i class="fas fa-clock"></i>${entry.timestamp}</span>
          <span class="date"><i class="fas fa-calendar"></i>${entry.date}</span>
        </div>
      `;
    });

    html += '</div>';
    attendanceList.innerHTML = html;
  } catch(error) {
    console.error('Failed to load attendance:', error);
    attendanceList.innerHTML = '<div class="error"><i class="fas fa-exclamation-triangle"></i><p>Failed to load attendance records</p></div>';
    showNotification('Failed to load attendance records', 'error');
  }
}

loadAttendance();

// Enhanced clear attendance functionality
clearBtn && (clearBtn.onclick = async () => {
  if (!confirm('Clear all attendance records? This cannot be undone.')) return;

  try {
    clearBtn.disabled = true;
    clearBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Clearing...';

    const response = await fetch('/clear', { method: 'POST' });
    const result = await response.json();

    if (result.status === 'ok') {
      loadAttendance();
      showNotification('Attendance records cleared successfully!', 'success');
    } else {
      throw new Error('Failed to clear records');
    }
  } catch(error) {
    console.error('Clear failed:', error);
    showNotification('Failed to clear attendance records', 'error');
  } finally {
    clearBtn.disabled = false;
    clearBtn.innerHTML = '<i class="fas fa-trash"></i> Clear Attendance';
  }
});

// Notification system
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.innerHTML = `
    <i class="fas fa-${getIconForType(type)}"></i>
    <span>${message}</span>
    <button onclick="this.parentElement.remove()">&times;</button>
  `;

  document.body.appendChild(notification);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, 5000);
}

function getIconForType(type) {
  const icons = {
    success: 'check-circle',
    error: 'exclamation-triangle',
    warning: 'exclamation-circle',
    info: 'info-circle'
  };
  return icons[type] || 'info-circle';
}
