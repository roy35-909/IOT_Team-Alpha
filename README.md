# 🚗 Rickshaw Ride-Sharing Platform

A comprehensive Django-based ride-sharing platform for rickshaw services with real-time tracking, admin dashboard, and Firebase integration.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Firebase Setup](#firebase-setup)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [Admin Dashboard Access](#admin-dashboard-access)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8+** ([Download Python](https://www.python.org/downloads/))
- **pip** (Python package installer)
- **Git** (optional, for cloning repository)
- **Firebase Account** ([Create Firebase Account](https://firebase.google.com/))

## 📦 Installation

### 1. Clone the Repository (or Download)

```bash
git clone https://github.com/yourusername/your-project.git
cd your-project
```

### 2. Create a Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

If `requirements.txt` doesn't exist, install these packages manually:

```bash
pip install django
pip install firebase-admin
pip install pillow
pip install python-decouple
```

## 🔥 Firebase Setup

### **IMPORTANT: Firebase Service Account Configuration**

This application requires a Firebase service account JSON file for real-time database functionality.

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add Project"** or select an existing project
3. Follow the setup wizard

### Step 2: Enable Realtime Database

1. In Firebase Console, navigate to **"Build" → "Realtime Database"**
2. Click **"Create Database"**
3. Choose a location (e.g., `us-central1`)
4. Start in **"Test mode"** for development (set proper rules for production)

### Step 3: Generate Service Account Key

1. In Firebase Console, click the **⚙️ (Settings)** icon → **"Project settings"**
2. Navigate to the **"Service accounts"** tab
3. Click **"Generate new private key"**
4. Click **"Generate key"** - This will download a JSON file
5. **IMPORTANT:** Keep this file secure and never commit it to version control

### Step 4: Setup Service Account File

1. Create a `secrets` folder in your project root directory:

```bash
mkdir secrets
```

2. Rename the downloaded JSON file to `serviceAccount.json`

3. Move the file to the `secrets` folder:

**Your project structure should look like this:**

```
your-project/
├── manage.py
├── your_app/
├── secrets/
│   └── serviceAccount.json    ← Firebase credentials here
├── static/
├── templates/
├── requirements.txt
└── README.md
```

### Step 5: Update Firebase Configuration

In your Django settings or Firebase initialization file, ensure the path points to your service account:

```python
import firebase_admin
from firebase_admin import credentials
import os

# Path to service account
cred = credentials.Certificate('secrets/serviceAccount.json')

# Initialize Firebase
firebase_admin.initialize_app(cred, {
    'databaseURL': 'https://your-project-id.firebaseio.com'
})
```

### 🔒 Security Note

**Add `secrets/` to your `.gitignore` file:**

```bash
echo "secrets/" >> .gitignore
```

Or manually add to `.gitignore`:
```
# Firebase credentials
secrets/
*.json
```

## ⚙️ Configuration

### 1. Environment Variables (Optional but Recommended)

Create a `.env` file in the root directory:

```env
DEBUG=True
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///db.sqlite3
FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
```

### 2. Database Setup

Run migrations to create database tables:

```bash
python manage.py makemigrations
python manage.py migrate
```

### 3. Create Superuser (Admin Account)

```bash
python manage.py createsuperuser
```

Follow the prompts to create an admin account:
- Username: `admin`
- Email: `admin@example.com`
- Password: (your secure password)
- Role: Make sure to set role as `admin` in the database

### 4. Update Admin User Role

After creating the superuser, update their role in the database:

**Option A: Using Django Shell**
```bash
python manage.py shell
```

Then run:
```python
from django.contrib.auth import get_user_model
User = get_user_model()
admin = User.objects.get(username='admin')
admin.role = 'admin'
admin.save()
exit()
```

**Option B: Using Django Admin**
1. Start the server: `python manage.py runserver`
2. Go to `http://127.0.0.1:8000/admin/`
3. Login with superuser credentials
4. Find your user and change role to `admin`



## 🚀 Running the Application

### Development Server

Start the Django development server:

```bash
python manage.py runserver
```

The application will be available at:
- **Main Site:** `http://127.0.0.1:8000/`
- **Django Admin:** `http://127.0.0.1:8000/admin/`
- **Custom Admin Dashboard:** `http://127.0.0.1:8000/admin/dashboard/`

### Custom Port

To run on a different port:

```bash
python manage.py runserver 8080
```

### Network Access

To allow access from other devices on your network:

```bash
python manage.py runserver 0.0.0.0:8000
```

## 👨‍💼 Admin Dashboard Access

### Accessing the Admin Dashboard

1. Start the server: `python manage.py runserver`
2. Navigate to: `http://127.0.0.1:8000/admin/dashboard/`
3. Login with admin credentials

### Admin Features

- **Dashboard Overview**: Real-time statistics and system health
- **Ride Management**: View, filter, and manage all rides
- **User Management**: Manage pullers and users
- **Analytics**: Charts, metrics, and leaderboards
- **Settings**: Configure system parameters

### Creating Additional Admin Users

```bash
python manage.py shell
```

```python
from django.contrib.auth import get_user_model
User = get_user_model()

# Create new admin user
admin_user = User.objects.create_user(
    username='newadmin',
    email='newadmin@example.com',
    password='securepassword',
    role='admin'
)
admin_user.is_staff = True
admin_user.save()
```

## 🐛 Troubleshooting

### Issue: "serviceAccount.json not found"

**Solution:**
1. Verify the file exists: `ls secrets/serviceAccount.json` (Linux/Mac) or `dir secrets\serviceAccount.json` (Windows)
2. Check the file path in your code
3. Ensure the file has proper read permissions

### Issue: Firebase Authentication Error

**Solution:**
1. Verify your Firebase database URL is correct
2. Check that your service account has proper permissions
3. Ensure Firebase Realtime Database is enabled in Firebase Console

### Issue: "No module named 'firebase_admin'"

**Solution:**
```bash
pip install firebase-admin
```

### Issue: Admin Dashboard Shows "Admin access required"

**Solution:**
1. Verify your user role is set to 'admin'
2. Check database: `python manage.py shell`
```python
from django.contrib.auth import get_user_model
User = get_user_model()
user = User.objects.get(username='your_username')
print(user.role)  # Should show 'admin'
user.role = 'admin'
user.save()
```

### Issue: Static Files Not Loading

**Solution:**
```bash
python manage.py collectstatic --clear
python manage.py collectstatic
```

### Issue: Database Errors

**Solution:**
```bash
# Delete database (if using SQLite)
rm db.sqlite3

# Recreate migrations
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
```

## 📂 Project Structure

```
your-project/
├── manage.py                    # Django management script
├── requirements.txt             # Python dependencies
├── .gitignore                  # Git ignore rules
├── .env                        # Environment variables (create this)
├── db.sqlite3                  # SQLite database
├── secrets/                    # Firebase credentials
│   └── serviceAccount.json     # ← Required Firebase file
├── your_app/                   # Main Django app
│   ├── models.py              # Database models
│   ├── views.py               # View functions
│   ├── urls.py                # URL routing
│   ├── admin.py               # Django admin config
│   └── migrations/            # Database migrations
├── static/                     # Static files
│   ├── css/
│   │   ├── dashboard.css
│   │   └── admin_dashboard.css
│   └── js/
│       ├── poller_dashboard.js
│       └── admin_dashboard.js
└── templates/                  # HTML templates
    ├── base.html
    ├── admin_dashboard.html
    └── poller_dashboard.html
```

## 🔐 Security Best Practices

1. **Never commit `serviceAccount.json` to version control**
2. Add `secrets/` to `.gitignore`
3. Use environment variables for sensitive data
4. Change `DEBUG = False` in production
5. Use strong `SECRET_KEY` in production
6. Set proper Firebase security rules
7. Enable HTTPS in production
8. Regularly update dependencies

## 📚 Additional Resources

- [Django Documentation](https://docs.djangoproject.com/)
- [Firebase Admin SDK Documentation](https://firebase.google.com/docs/admin/setup)
- [Django Best Practices](https://docs.djangoproject.com/en/stable/topics/security/)

## 🤝 Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review Django error logs in terminal
3. Check Firebase Console for database connection issues
4. Verify all dependencies are installed: `pip list`

## 📝 License



## 👥 Contributors

Team Alpha

---



## 🎉 Quick Start Checklist

- [ ] Python 3.8+ installed
- [ ] Virtual environment created and activated
- [ ] Dependencies installed (`pip install -r requirements.txt`)
- [ ] Firebase project created
- [ ] `secrets/serviceAccount.json` file downloaded and placed
- [ ] Database migrated (`python manage.py migrate`)
- [ ] Superuser created (`python manage.py createsuperuser`)
- [ ] Admin user role set to 'admin'
- [ ] Server running (`python manage.py runserver`)
- [ ] Admin dashboard accessible

**You're all set! 🚀**