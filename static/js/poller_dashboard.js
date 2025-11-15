console.log("Poller Dashboard JS Loaded...");
  const firebaseConfig = {
    apiKey: "AIzaSyB7rabZ4KnRohPo7aum84EqTsy8FQaUzIk",
    authDomain: "rishkaw-poller.firebaseapp.com",
    databaseURL: "https://rishkaw-poller-default-rtdb.firebaseio.com",
    projectId: "rishkaw-poller",
    storageBucket: "rishkaw-poller.firebasestorage.app",
    messagingSenderId: "995530528146",
    appId: "1:995530528146:web:6ad3eb5ead9ffe6a809d4b",
    measurementId: "G-9Q85Q1L300"
  };

firebase.initializeApp(firebaseConfig);
const dbRef = firebase.database().ref("rides");

// -------------------------------------------------------------
// Helper: CSRF Token for Django POST
// -------------------------------------------------------------
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== "") {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            cookie = cookie.trim();
            if (cookie.startsWith(name + "=")) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

const csrftoken = getCookie("csrftoken");

// -------------------------------------------------------------
// Loading State Helper
// -------------------------------------------------------------
function setButtonLoading(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.dataset.originalText = button.innerHTML;
        button.innerHTML = '<span style="opacity: 0.7">⏳ Processing...</span>';
    } else {
        button.disabled = false;
        button.innerHTML = button.dataset.originalText || button.innerHTML;
    }
}

// -------------------------------------------------------------
// Rendering Ride Cards
// -------------------------------------------------------------
function renderRideRequest(rideId, data) {
    // Prevent duplicate cards
    if (document.getElementById(`req-${rideId}`)) return;

    const container = document.getElementById("requestsContainer");

    const card = document.createElement("div");
    card.className = "ride-card";
    card.id = `req-${rideId}`;

    // Add animation
    card.style.opacity = '0';
    card.style.transform = 'scale(0.9)';
    console.log('Rendering ride request for:', rideId);
    console.log('Ride data:', data);
    card.innerHTML = `
        <h3>🚗 New Ride Request</h3>
        <p><strong>📍 Pickup:</strong> ${data.pickup.block_id}</p>
        <p><strong>🎯 Destination:</strong> ${data.destination.block_id}</p>

        <div class="rc-actions">
            <button class="btn accept" onclick="acceptRide('${rideId}')">
                <span>✓ Accept</span>
            </button>
            <button class="btn reject" onclick="rejectRide('${rideId}')">
                <span>✕ Reject</span>
            </button>
        </div>
    `;

    container.prepend(card);

    // Trigger animation
    setTimeout(() => {
        card.style.transition = 'all 0.3s ease-out';
        card.style.opacity = '1';
        card.style.transform = 'scale(1)';
    }, 10);

    pushNotification(`New ride request from block ${data.pickup_block}`, 'info');
    
    // Play notification sound (optional)
    playNotificationSound();
}

// -------------------------------------------------------------
// Accept Ride
// -------------------------------------------------------------
function acceptRide(rideId) {
    const card = document.getElementById(`req-${rideId}`);
    const acceptBtn = card.querySelector('.btn.accept');
    
    setButtonLoading(acceptBtn, true);

    firebase.database().ref(`rides/${rideId}`).update({
        status: "accepted",
        puller_uid: PULLER.uid,
        accepted_at: Date.now()
    }).then(() => {
        const actions = card.querySelector(".rc-actions");
        
        actions.innerHTML = `
            <button class="btn next-step" onclick="markPicked('${rideId}')">
                <span>✓ Mark as Picked</span>
            </button>
        `;

        // Update card style to show it's accepted
        card.style.borderColor = 'rgba(37, 204, 106, 0.5)';
        
        pushNotification("Ride accepted! Head to pickup location.", 'success');
    }).catch(err => {
        setButtonLoading(acceptBtn, false);
        pushNotification("Failed to accept ride. Please try again.", 'error');
        console.error(err);
    });
}

// -------------------------------------------------------------
// Reject Ride
// -------------------------------------------------------------
function rejectRide(rideId) {
    const card = document.getElementById(`req-${rideId}`);
    const rejectBtn = card.querySelector('.btn.reject');
    
    setButtonLoading(rejectBtn, true);

    firebase.database().ref(`rides/${rideId}/rejected_by/${PULLER.uid}`).set(true)
        .then(() => {
            pushNotification("Request rejected.", 'info');
            
            // Fade out animation
            card.style.transition = 'all 0.3s ease-out';
            card.style.opacity = '0';
            card.style.transform = 'scale(0.9)';
            
            setTimeout(() => {
                if (card) card.remove();
            }, 300);
        })
        .catch(err => {
            setButtonLoading(rejectBtn, false);
            pushNotification("Failed to reject. Please try again.", 'error');
            console.error(err);
        });
}

// -------------------------------------------------------------
// PICKED
// -------------------------------------------------------------
function markPicked(rideId) {
    const card = document.getElementById(`req-${rideId}`);
    const pickedBtn = card.querySelector('.btn.next-step');
    
    setButtonLoading(pickedBtn, true);

    fetch("/ride/pickup/", {
        method: "POST",
        headers: { "X-CSRFToken": csrftoken },
        body: new URLSearchParams({ ride_id: rideId}),
    })
    .then(() => {
        return firebase.database().ref(`rides/${rideId}`).update({
            status: "picked"
        });
    })
    .then(() => {
        const actions = card.querySelector(".rc-actions");
        actions.innerHTML = `
            <button class="btn next-step" onclick="markArrived('${rideId}')">
                <span>🎯 Mark as Arrived</span>
            </button>
        `;

        card.querySelector('h3').innerHTML = '🚙 Passenger Picked Up';
        
        pushNotification("Passenger picked up! Head to destination.", 'success');
    })
    .catch(err => {
        setButtonLoading(pickedBtn, false);
        pushNotification("Failed to update status. Please try again.", 'error');
        console.error(err);
    });
}

// -------------------------------------------------------------
// ARRIVED
// -------------------------------------------------------------
function markArrived(rideId) {
    const card = document.getElementById(`req-${rideId}`);
    const arrivedBtn = card.querySelector('.btn.next-step');
    
    setButtonLoading(arrivedBtn, true);

    fetch("/ride/arrived/", {
        method: "POST",
        headers: { "X-CSRFToken": csrftoken },
        body: new URLSearchParams({ ride_id: rideId }),
    })
    .then(() => {
        return firebase.database().ref(`rides/${rideId}`).update({
            status: "arrived"
        });
    })
    .then(() => {
        const actions = card.querySelector(".rc-actions");
        actions.innerHTML = `
            <button class="btn next-step" onclick="markDropped('${rideId}')">
                <span>✓ Complete Ride</span>
            </button>
        `;

        card.querySelector('h3').innerHTML = '📍 Arrived at Destination';
        
        pushNotification("Arrived at destination!", 'success');
    })
    .catch(err => {
        setButtonLoading(arrivedBtn, false);
        pushNotification("Failed to update status. Please try again.", 'error');
        console.error(err);
    });
}

// -------------------------------------------------------------
// DROPPED — FINAL
// -------------------------------------------------------------
function markDropped(rideId) {
    const card = document.getElementById(`req-${rideId}`);
    const dropBtn = card.querySelector('.btn.next-step');
    
    setButtonLoading(dropBtn, true);

    fetch("/ride/dropped/", {
        method: "POST",
        headers: { "X-CSRFToken": csrftoken },
        body: new URLSearchParams({ ride_id: rideId }),
    })
    .then(() => {
        return firebase.database().ref(`rides/${rideId}`).update({
            status: "dropped"
        });
    })
    .then(() => {
        pushNotification("Ride completed! 🎉 Points added to your account.", 'success');
        
        // Celebration animation
        card.style.transition = 'all 0.5s ease-out';
        card.style.opacity = '0';
        card.style.transform = 'scale(1.1)';
        
        setTimeout(() => {
            removeRideCard(rideId);
        }, 500);
        
        // Update points display (if you have points in the data)
        updatePointsDisplay();
    })
    .catch(err => {
        setButtonLoading(dropBtn, false);
        pushNotification("Failed to complete ride. Please try again.", 'error');
        console.error(err);
    });
}

function removeRideCard(rideId) {
    const card = document.getElementById(`req-${rideId}`);
    if (card) card.remove();
}

// -------------------------------------------------------------
// Update Points Display
// -------------------------------------------------------------
function updatePointsDisplay() {
    // This would typically fetch updated points from your backend
    // For now, just add a visual indicator
    const pointsEl = document.getElementById("pullerPoints");
    if (pointsEl) {
        pointsEl.style.transition = 'transform 0.3s ease';
        pointsEl.style.transform = 'scale(1.2)';
        setTimeout(() => {
            pointsEl.style.transform = 'scale(1)';
        }, 300);
    }
}

// -------------------------------------------------------------
// Live Listener for Firebase Updates
// -------------------------------------------------------------
dbRef.on("child_added", (snapshot) => {
    const rideId = snapshot.key;
    const data = snapshot.val();

    if (data.status === "requested") {
        renderRideRequest(rideId, data);
    }
});

dbRef.on("child_changed", (snapshot) => {
    const rideId = snapshot.key;
    const data = snapshot.val();

    // If another puller accepted, remove card from UI
    if (data.status === "accepted" && data.puller_uid !== PULLER.uid) {
        const card = document.getElementById(`req-${rideId}`);
        if (card) {
            pushNotification("This ride was accepted by another puller.", 'info');
            card.style.transition = 'all 0.3s ease-out';
            card.style.opacity = '0';
            setTimeout(() => removeRideCard(rideId), 300);
        }
    }

    if (data.status === "dropped") {
        removeRideCard(rideId);
    }
});

// -------------------------------------------------------------
// Enhanced Notifications
// -------------------------------------------------------------
function pushNotification(msg, type = 'info') {
    const list = document.getElementById("notificationsList");
    const item = document.createElement("li");
    
    // Add icon based on type
    const icons = {
        'success': '✓',
        'error': '✕',
        'info': 'ℹ',
        'warning': '⚠'
    };
    
    item.innerHTML = `${icons[type] || 'ℹ'} ${msg}`;
    
    // Add color coding based on type
    if (type === 'success') {
        item.style.borderLeftColor = '#25CC6A';
    } else if (type === 'error') {
        item.style.borderLeftColor = '#ff6b6b';
    } else if (type === 'warning') {
        item.style.borderLeftColor = '#FFB703';
    }

    list.prepend(item);
    
    // Auto-remove old notifications (keep last 10)
    const items = list.querySelectorAll('li');
    if (items.length > 10) {
        items[items.length - 1].remove();
    }
}

// -------------------------------------------------------------
// Notification Sound (Optional)
// -------------------------------------------------------------
function playNotificationSound() {
    // Only play if user has interacted with the page
    try {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIF2m98OScTgwOUKnk786hVBELSpzh8bllHgU2jdXxxogqBSl+zPLaizsKGGS56+mnVRQLSJ3h8r1uIwUuhM/y24k4CBdqvfDjnU4NEFCp5O/OoVQRC0qd4fG5ZR4FNo3V8caIKgUpfszy2Ys7ChhluevsqFUVC0ie4fK9biMFLoTP8tuJOAgXar3w451ODA==');
        audio.volume = 0.3;
        audio.play().catch(() => {});
    } catch (e) {
        // Ignore audio errors
    }
}

// -------------------------------------------------------------
// Initialize
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    console.log('✓ Dashboard initialized for:', PULLER.name);
});