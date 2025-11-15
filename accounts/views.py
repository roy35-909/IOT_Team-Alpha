from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login, logout

from rides.models import Ride
from .forms import PollerRegisterForm, PollerLoginForm, AdminLoginForm
from .models import CustomUser
from django.contrib.auth.decorators import login_required
from .firebase_admin_init import init_firebase
from firebase_admin import db
import time
from django.http import JsonResponse
from django.views.decorators.http import require_POST

def poller_register(request):
    if request.method == 'POST':
        form = PollerRegisterForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.role = 'poller'
            user.save()
            return redirect('poller_login')
    else:
        form = PollerRegisterForm()
    return render(request, 'accounts/poller_register.html', {'form': form})

def poller_login(request):
    if request.method == 'POST':
        form = PollerLoginForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            if user.role == 'poller':
                login(request, user)
                return redirect('poller_dashboard')
    else:
        form = PollerLoginForm()
    return render(request, 'accounts/poller_login.html', {'form': form})

def admin_login(request):
    if request.method == 'POST':
        form = AdminLoginForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            if user.role == 'admin':
                login(request, user)
                return redirect('admin_dashboard')
    else:
        form = AdminLoginForm()
    return render(request, 'accounts/admin_login.html', {'form': form})


@login_required
def poller_dashboard(request):
    user = request.user

    history = Ride.objects.filter(puller=user, status="dropped").order_by("-dropped_at")

    return render(request, "accounts/poller_dashboard.html", {
        "puller_info": {
            "uid": user.username,
            "name": user.get_full_name() or user.username,
            "points": user.points
        },
        "history": history
    })

@require_POST
@login_required
def update_puller_location(request):
    lat = float(request.POST.get('lat'))
    lng = float(request.POST.get('lng'))
    uid = request.user.username
    init_firebase()
    ref = db.reference(f'pullers/{uid}')
    ref.update({
        'current_location': {'lat': lat, 'lng': lng},
        'online': True,
        'last_seen': int(time.time())
    })
    return JsonResponse({'ok': True})

def user_logout(request):
    logout(request)
    return redirect('landing')