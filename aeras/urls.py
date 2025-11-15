from django.contrib import admin
from django.urls import path, include
from django.shortcuts import render
def landing_page(request):
    return render(request, 'landing.html')
urlpatterns = [
    path('admin/', admin.site.urls),
    path('', landing_page, name='landing'),
    path('accounts/', include('accounts.urls')),
    path('ride/', include('rides.urls')),
]