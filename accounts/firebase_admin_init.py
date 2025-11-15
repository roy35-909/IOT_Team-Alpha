# accounts/firebase_admin_init.py
import firebase_admin
from firebase_admin import credentials, db
from django.conf import settings
import os

firebase_app = None

def init_firebase():
    global firebase_app
    if firebase_app:
        return firebase_app

    cred_path = getattr(settings, 'FIREBASE_SERVICE_ACCOUNT', None)
    if not cred_path or not os.path.exists(cred_path):
        raise RuntimeError("Firebase service account JSON not found. Set FIREBASE_SERVICE_ACCOUNT in settings.py")

    cred = credentials.Certificate(cred_path)
    firebase_app = firebase_admin.initialize_app(cred, {
        'databaseURL': 'https://rishkaw-poller-default-rtdb.firebaseio.com'  # <- replace
    })
    return firebase_app
