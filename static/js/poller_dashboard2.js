// poller_dashboard.js
// 1) SETUP - Add your Firebase web config here
// const firebaseConfig = {
//   apiKey: "YOUR_API_KEY",
//   authDomain: "YOUR_PROJECT.firebaseapp.com",
//   databaseURL: "https://YOUR_PROJECT.firebaseio.com",
//   projectId: "YOUR_PROJECT",
// };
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
// Rendering Ride Cards
// -------------------------------------------------------------
function renderRideRequest(rideId, data) {

    // Prevent duplicate cards
    if (document.getElementById(`req-${rideId}`)) return;

    const container = document.getElementById("requestsContainer");

    const card = document.createElement("div");
    card.className = "ride-card";
    card.id = `req-${rideId}`;

    card.innerHTML = `
        <h3>New Ride Request</h3>
        <p><strong>Pickup:</strong> ${data.pickup_block}</p>
        <p><strong>Destination:</strong> ${data.destination_block}</p>

        <div class="rc-actions">
            <button class="btn accept" onclick="acceptRide('${rideId}')">Accept</button>
            <button class="btn reject" onclick="rejectRide('${rideId}')">Reject</button>
        </div>
    `;

    container.prepend(card);

    pushNotification(`New ride request from block ${data.pickup_block}`);
}


// -------------------------------------------------------------
// Accept Ride
// -------------------------------------------------------------
function acceptRide(rideId) {
    firebase.database().ref(`rides/${rideId}`).update({
        status: "accepted",
        puller_uid: PULLER.uid,
        accepted_at: Date.now()
    });

    const card = document.getElementById(`req-${rideId}`);
    const actions = card.querySelector(".rc-actions");

    actions.innerHTML = `
        <button class="btn next-step" onclick="markPicked('${rideId}')">Picked</button>
    `;

    pushNotification("You accepted a ride!");
}


// -------------------------------------------------------------
// Reject Ride
// -------------------------------------------------------------
function rejectRide(rideId) {

    firebase.database().ref(`rides/${rideId}/rejected_by/${PULLER.uid}`).set(true);

    pushNotification("You rejected a request.");

    const card = document.getElementById(`req-${rideId}`);
    if (card) card.remove();
}


// -------------------------------------------------------------
// PICKED
// -------------------------------------------------------------
function markPicked(rideId) {

    fetch("/ride/pickup/", {
        method: "POST",
        headers: { "X-CSRFToken": csrftoken },
        body: new URLSearchParams({ ride_id: rideId }),
    });

    firebase.database().ref(`rides/${rideId}`).update({
        status: "picked"
    });

    const card = document.getElementById(`req-${rideId}`);
    card.querySelector(".rc-actions").innerHTML = `
        <button class="btn next-step" onclick="markArrived('${rideId}')">Arrived</button>
    `;

    pushNotification("Ride picked!");
}


// -------------------------------------------------------------
// ARRIVED
// -------------------------------------------------------------
function markArrived(rideId) {

    fetch("/ride/arrived/", {
        method: "POST",
        headers: { "X-CSRFToken": csrftoken },
        body: new URLSearchParams({ ride_id: rideId }),
    });

    firebase.database().ref(`rides/${rideId}`).update({
        status: "arrived"
    });

    const card = document.getElementById(`req-${rideId}`);
    card.querySelector(".rc-actions").innerHTML = `
        <button class="btn next-step" onclick="markDropped('${rideId}')">Drop</button>
    `;

    pushNotification("Arrived at destination!");
}


// -------------------------------------------------------------
// DROPPED — FINAL
// -------------------------------------------------------------
function markDropped(rideId) {

    fetch("/ride/dropped/", {
        method: "POST",
        headers: { "X-CSRFToken": csrftoken },
        body: new URLSearchParams({ ride_id: rideId }),
    })
    .then(() => {
        firebase.database().ref(`rides/${rideId}`).update({
            status: "dropped"
        });

        removeRideCard(rideId);
    });

    pushNotification("Ride dropped! Points added.");
}


function removeRideCard(rideId) {
    const card = document.getElementById(`req-${rideId}`);
    if (card) card.remove();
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
        removeRideCard(rideId);
    }

    if (data.status === "dropped") {
        removeRideCard(rideId);
    }
});


// -------------------------------------------------------------
// Notifications
// -------------------------------------------------------------
function pushNotification(msg) {
    const list = document.getElementById("notificationsList");
    const item = document.createElement("li");
    item.textContent = msg;

    list.prepend(item);
}