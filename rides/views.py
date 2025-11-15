from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.contrib.auth.decorators import login_required
from django.utils import timezone
from firebase_admin import db
from .models import Ride

@login_required
@require_POST
def mark_pickup(request):
    ride_id = request.POST.get("ride_id")
    # pickup_block = request.POST.get("pickup_block")
    # destination_block = request.POST.get("destination_block")
    r,_ = Ride.objects.get_or_create(ride_id=ride_id)
    user = request.user
    # r.pickup_block = pickup_block
    # r.destination_block = destination_block
    r.puller = user
    r.picked_at = timezone.now()
    r.status = "picked"
    r.save()

    return JsonResponse({"ok": True})


@login_required
@require_POST
def mark_arrived(request):
    ride_id = request.POST.get("ride_id")
    r,_ = Ride.objects.get_or_create(ride_id=ride_id)
    user = request.user
    r.puller = user
    r.arrived_at = timezone.now()
    r.status = "arrived"
    r.save()

    return JsonResponse({"ok": True})


@login_required
@require_POST
def mark_dropped(request):
    ride_id = request.POST.get("ride_id")
    r,_ = Ride.objects.get_or_create(ride_id=ride_id)
    user = request.user
    r.puller = user 
    r.dropped_at = timezone.now()
    r.status = "dropped"
    r.destination_block = "Raojan Market"
    r.pickup_block = "CUET Campus"
    r.save()

    # Add points
    user.points += r.points
    user.save()
    return JsonResponse({"ok": True})
