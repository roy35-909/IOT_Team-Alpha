from django.urls import path
from . import views

urlpatterns = [
    path('poller/register/', views.poller_register, name='poller_register'),
    path('poller/login/', views.poller_login, name='poller_login'),
    path('admin/login/', views.admin_login, name='admin_login'),
    path('poller/dashboard/', views.poller_dashboard, name='poller_dashboard'),
    path('poller/update-location/', views.update_puller_location, name='update_puller_location'),
     path('logout/', views.user_logout, name='logout'),

     # Admin Dashboard
         # Main admin dashboard
    path('admin/dashboard/', views.admin_dashboard, name='admin_dashboard'),
    
    # Ride management
    path('admin/ride/<str:ride_id>/details/', views.ride_details_api, name='admin_ride_details'),
    path('admin/ride/adjust-points/', views.adjust_ride_points, name='admin_adjust_points'),
    
    # User management
    path('admin/user/<int:user_id>/profile/', views.user_profile, name='admin_user_profile'),
    path('admin/user/<int:user_id>/adjust-points/', views.adjust_user_points, name='admin_adjust_user_points'),
    path('admin/user/ban/', views.ban_user, name='admin_ban_user'),
    
    # Settings
    path('admin/settings/update/', views.update_settings, name='admin_update_settings'),
    path('admin/settings/notifications/', views.update_notifications, name='admin_update_notifications'),
]
