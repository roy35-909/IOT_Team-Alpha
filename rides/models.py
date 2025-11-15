from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Ride(models.Model):
    ride_id = models.CharField(max_length=100, unique=True)
    puller = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    user_id = models.CharField(max_length=100)

    pickup_block = models.CharField(max_length=100)
    destination_block = models.CharField(max_length=100)

    created_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    picked_at = models.DateTimeField(null=True, blank=True)
    arrived_at = models.DateTimeField(null=True, blank=True)
    dropped_at = models.DateTimeField(null=True, blank=True)

    points = models.IntegerField(default=10)  # reward points
    status = models.CharField(
        max_length=50,
        choices=[
            ("requested", "Requested"),
            ("accepted", "Accepted"),
            ("picked", "Picked"),
            ("arrived", "Arrived"),
            ("dropped", "Dropped"),
            ("cancelled", "Cancelled")
        ]
    )

    def __str__(self):
        return f"{self.ride_id} - {self.status}"
