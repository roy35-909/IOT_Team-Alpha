import firebase_admin
from firebase_admin import credentials, db
import time
import random

# ------------ CONFIGURE THIS --------------
SERVICE_ACCOUNT = "secrets/firebase-service-account.json"
DATABASE_URL = "https://rishkaw-poller-default-rtdb.firebaseio.com"
# ------------------------------------------

cred = credentials.Certificate(SERVICE_ACCOUNT)
firebase_admin.initialize_app(cred, {
    'databaseURL': DATABASE_URL
})

def send_ride_request():
    ride_id = f"ride_{int(time.time())}_{random.randint(1000,9999)}"

    ride_data = {
        "status": "requested",
        "user_id": "TEST_USER",
        "pickup": {
            "lat": 22.4651,
            "lng": 91.9800,
            "block_id": "Chattogram Gate"
        },
        "destination": {
            "lat": 22.4703,
            "lng": 91.9759,
            "block_id": "2 No Gate"
        },
        "created_at": int(time.time() * 1000),
        "accepted_by": None,
        "accepted_at": None,
        "points": 10,     # points rewarded to poller
    }

    db.reference(f"rides/{ride_id}").set(ride_data)

    print(f"Ride request sent successfully: {ride_id}")

if __name__ == "__main__":
    send_ride_request()
