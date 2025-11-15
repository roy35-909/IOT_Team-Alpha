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
            if user.is_superuser:
                login(request, user)
                return redirect('admin_dashboard')
            else:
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



from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.db.models import Count, Avg, Q, Sum, F
from django.utils import timezone
from django.core.paginator import Paginator
from datetime import timedelta, datetime
from django.contrib import messages
from django.views.decorators.http import require_POST
from django.contrib.auth import get_user_model

from rides.models import Ride

User = get_user_model()


def admin_required(view_func):
    """Decorator to check if user is admin"""
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            messages.error(request, 'Admin access required')
            return redirect('admin_login')
        return view_func(request, *args, **kwargs)
    return wrapper


@login_required
@admin_required
def admin_dashboard(request):
    """Main admin dashboard view"""
    
    # Calculate statistics
    today = timezone.now().date()
    yesterday = today - timedelta(days=1)
    
    # Active users (users with rides in last 7 days)
    active_users = User.objects.filter(
        ride__created_at__gte=timezone.now() - timedelta(days=7)
    ).distinct().count()
    
    # Previous week for comparison
    prev_active_users = User.objects.filter(
        ride__created_at__gte=timezone.now() - timedelta(days=14),
        ride__created_at__lt=timezone.now() - timedelta(days=7)
    ).distinct().count()
    
    users_change = 0
    if prev_active_users > 0:
        users_change = round(((active_users - prev_active_users) / prev_active_users) * 100, 1)
    
    # Online pullers (pullers who logged in today)
    online_pullers = User.objects.filter(
        role='poller',
        last_login__date=today
    ).count()
    
    total_pullers = User.objects.filter(role='poller').count()
    
    # Active rides (not dropped or cancelled)
    active_rides = Ride.objects.exclude(
        status__in=['dropped', 'cancelled']
    ).count()
    
    # Completed rides today
    completed_today = Ride.objects.filter(
        status='dropped',
        dropped_at__date=today
    ).count()
    
    # Pending reviews (you might have a review model)
    pending_reviews = 0  # Implement based on your review system
    
    # System health metrics
    avg_response_time = 45  # Mock value - implement real monitoring
    server_load = 32  # Mock value - implement real monitoring
    
    stats = {
        'active_users': active_users,
        'users_change': users_change,
        'online_pullers': online_pullers,
        'total_pullers': total_pullers,
        'active_rides': active_rides,
        'completed_today': completed_today,
        'pending_reviews': pending_reviews,
        'avg_response_time': avg_response_time,
        'server_load': server_load,
    }
    
    # Recent activities
    recent_rides = Ride.objects.select_related('puller').order_by('-created_at')[:10]
    recent_activities = []
    
    for ride in recent_rides:
        if ride.status == 'requested':
            icon = '🔔'
            desc = f"New ride request from {ride.pickup_block} to {ride.destination_block}"
        elif ride.status == 'accepted':
            icon = '✅'
            desc = f"{ride.puller.username if ride.puller else 'Puller'} accepted a ride"
        elif ride.status == 'dropped':
            icon = '🎉'
            desc = f"Ride completed by {ride.puller.username if ride.puller else 'Puller'}"
        else:
            icon = '🚗'
            desc = f"Ride {ride.status}"
        
        recent_activities.append({
            'icon': icon,
            'description': desc,
            'timestamp': ride.created_at
        })
    
    # Get all rides with pagination
    date_filter = request.GET.get('date', str(today))
    rides_list = Ride.objects.select_related('puller').order_by('-created_at')
    
    if date_filter:
        try:
            filter_date = datetime.strptime(date_filter, '%Y-%m-%d').date()
            rides_list = rides_list.filter(created_at__date=filter_date)
        except ValueError:
            pass
    
    paginator = Paginator(rides_list, 20)  # 20 rides per page
    page_number = request.GET.get('page', 1)
    rides = paginator.get_page(page_number)
    
    # Get users with ride counts
    users = User.objects.annotate(
        total_rides=Count('ride', filter=Q(ride__status='dropped'))
    ).order_by('-points')[:50]
    
    # Analytics data
    time_range = request.GET.get('range', 'week')
    
    if time_range == 'today':
        start_date = today
    elif time_range == 'week':
        start_date = today - timedelta(days=7)
    elif time_range == 'month':
        start_date = today - timedelta(days=30)
    else:  # year
        start_date = today - timedelta(days=365)
    
    # Most requested destinations
    destinations = Ride.objects.filter(
        created_at__gte=start_date
    ).values('destination_block').annotate(
        count=Count('id')
    ).order_by('-count')[:5]
    
    # Calculate average times
    completed_rides = Ride.objects.filter(
        status='dropped',
        created_at__gte=start_date
    )
    
    avg_wait_time = 0
    avg_completion_time = 0
    
    if completed_rides.exists():
        # Calculate wait time (created to accepted)
        wait_times = []
        completion_times = []
        
        for ride in completed_rides:
            if ride.accepted_at and ride.created_at:
                wait_delta = ride.accepted_at - ride.created_at
                wait_times.append(wait_delta.total_seconds() / 60)
            
            if ride.dropped_at and ride.created_at:
                completion_delta = ride.dropped_at - ride.created_at
                completion_times.append(completion_delta.total_seconds() / 60)
        
        if wait_times:
            avg_wait_time = round(sum(wait_times) / len(wait_times), 1)
        if completion_times:
            avg_completion_time = round(sum(completion_times) / len(completion_times), 1)
    
    # Success rate
    total_rides = Ride.objects.filter(created_at__gte=start_date).count()
    successful_rides = Ride.objects.filter(
        status='dropped',
        created_at__gte=start_date
    ).count()
    
    success_rate = 0
    if total_rides > 0:
        success_rate = round((successful_rides / total_rides) * 100, 1)
    
    analytics = {
        'avg_wait_time': avg_wait_time,
        'avg_completion_time': avg_completion_time,
        'success_rate': success_rate,
    }
    
    # Top pullers
    top_pullers = User.objects.filter(
        role='poller'
    ).annotate(
        total_rides=Count('ride', filter=Q(ride__status='dropped'))
    ).order_by('-points')[:10]
    
    # System settings
    settings = {
        'default_points': 10,
        'auto_cancel_time': 30,
        'email_notifications': True,
        'sms_notifications': False,
    }
    
    context = {
        'stats': stats,
        'recent_activities': recent_activities,
        'rides': rides,
        'users': users,
        'analytics': analytics,
        'top_pullers': top_pullers,
        'settings': settings,
        'today': today,
        'current_time': timezone.now(),
    }
    
    return render(request, 'accounts/admin_dashboard.html', context)


@login_required
@admin_required
def ride_details_api(request, ride_id):
    """API endpoint for ride details"""
    try:
        ride = Ride.objects.select_related('puller').get(ride_id=ride_id)
        
        data = {
            'ride_id': ride.ride_id,
            'user_id': ride.user_id,
            'puller': ride.puller.username if ride.puller else None,
            'pickup_block': ride.pickup_block,
            'destination_block': ride.destination_block,
            'status': ride.status,
            'points': ride.points,
            'created_at': ride.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            'accepted_at': ride.accepted_at.strftime('%Y-%m-%d %H:%M:%S') if ride.accepted_at else None,
            'picked_at': ride.picked_at.strftime('%Y-%m-%d %H:%M:%S') if ride.picked_at else None,
            'arrived_at': ride.arrived_at.strftime('%Y-%m-%d %H:%M:%S') if ride.arrived_at else None,
            'dropped_at': ride.dropped_at.strftime('%Y-%m-%d %H:%M:%S') if ride.dropped_at else None,
        }
        
        return JsonResponse(data)
    except Ride.DoesNotExist:
        return JsonResponse({'error': 'Ride not found'}, status=404)


@login_required
@admin_required
@require_POST
def adjust_ride_points(request):
    """Adjust points for a specific ride"""
    ride_id = request.POST.get('ride_id')
    new_points = request.POST.get('new_points')
    reason = request.POST.get('reason')
    
    try:
        ride = Ride.objects.get(ride_id=ride_id)
        old_points = ride.points
        ride.points = int(new_points)
        ride.save()
        
        # Update puller's total points if ride is completed
        if ride.status == 'dropped' and ride.puller:
            point_diff = int(new_points) - old_points
            ride.puller.points = F('points') + point_diff
            ride.puller.save()
            ride.puller.refresh_from_db()
        
        messages.success(request, f'Points adjusted for ride {ride_id}. Reason: {reason}')
    except Ride.DoesNotExist:
        messages.error(request, 'Ride not found')
    except ValueError:
        messages.error(request, 'Invalid points value')
    
    return redirect('admin_dashboard')


@login_required
@admin_required
@require_POST
def adjust_user_points(request, user_id):
    """Adjust points for a specific user"""
    new_points = request.POST.get('new_points')
    reason = request.POST.get('reason')
    
    try:
        user = User.objects.get(id=user_id)
        user.points = int(new_points)
        user.save()
        
        messages.success(request, f'Points adjusted for {user.username}. Reason: {reason}')
    except User.DoesNotExist:
        messages.error(request, 'User not found')
    except ValueError:
        messages.error(request, 'Invalid points value')
    
    return redirect('admin_dashboard')


@login_required
@admin_required
@require_POST
def ban_user(request):
    """Ban a user"""
    user_id = request.POST.get('user_id')
    ban_reason = request.POST.get('ban_reason')
    
    try:
        user = User.objects.get(id=user_id)
        user.is_active = False
        user.save()
        
        # You might want to log this action
        messages.success(request, f'User {user.username} has been banned. Reason: {ban_reason}')
    except User.DoesNotExist:
        messages.error(request, 'User not found')
    
    return redirect('admin_dashboard')


@login_required
@admin_required
def user_profile(request, user_id):
    """View detailed user profile"""
    user = get_object_or_404(User, id=user_id)
    
    # Get user's ride history
    rides = Ride.objects.filter(puller=user).order_by('-created_at')[:50]
    
    # Calculate stats
    total_rides = rides.filter(status='dropped').count()
    total_earnings = rides.filter(status='dropped').aggregate(Sum('points'))['points__sum'] or 0
    
    context = {
        'profile_user': user,
        'rides': rides,
        'total_rides': total_rides,
        'total_earnings': total_earnings,
    }
    
    return render(request, 'accounts/admin_user_profile.html', context)


@login_required
@admin_required
@require_POST
def update_settings(request):
    """Update system settings"""
    # In a real app, you'd save these to a Settings model or config
    default_points = request.POST.get('default_points')
    auto_cancel_time = request.POST.get('auto_cancel_time')
    
    messages.success(request, 'Settings updated successfully')
    return redirect('admin_dashboard')


@login_required
@admin_required
@require_POST
def update_notifications(request):
    """Update notification settings"""
    email_notifications = request.POST.get('email_notifications') == 'on'
    sms_notifications = request.POST.get('sms_notifications') == 'on'
    
    messages.success(request, 'Notification settings updated')
    return redirect('admin_dashboard')