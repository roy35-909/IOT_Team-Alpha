from django import forms
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from .models import CustomUser

class PollerRegisterForm(UserCreationForm):
    class Meta:
        model = CustomUser
        fields = ['username', 'email', 'phone', 'address', 'password1', 'password2']

class PollerLoginForm(AuthenticationForm):
    pass

class AdminLoginForm(AuthenticationForm):
    pass