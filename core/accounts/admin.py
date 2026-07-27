
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User, JournalConnexion


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    model = User

    list_display = (
        "username",
        "email",
        "role",
        "is_active",
    )

    list_filter = (
        "role",
        "is_active",
    )


@admin.register(JournalConnexion)
class JournalConnexionAdmin(admin.ModelAdmin):

    list_display = (
        "user",
        "login_time",
        "logout_time",
        "device",
    )