from django.urls import path
from . import views

urlpatterns = [
    path("pickup/", views.mark_pickup, name="mark_pickup"),
    path("arrived/", views.mark_arrived, name="mark_arrived"),
    path("dropped/", views.mark_dropped, name="mark_dropped"),
]