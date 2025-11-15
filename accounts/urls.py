from django.urls import path
from . import views

urlpatterns = [
    path('poller/register/', views.poller_register, name='poller_register'),
    path('poller/login/', views.poller_login, name='poller_login'),
    path('admin/login/', views.admin_login, name='admin_login'),
    path('poller/dashboard/', views.poller_dashboard, name='poller_dashboard'),
    path('poller/update-location/', views.update_puller_location, name='update_puller_location'),
     path('logout/', views.user_logout, name='logout'),
]