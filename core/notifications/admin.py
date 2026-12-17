from django.contrib import admin

from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):

    list_display = (
        "titre",
        "utilisateur",
        "type",
        "lu",
        "created_at",
    )

    list_filter = (
        "type",
        "lu",
        "created_at",
    )

    search_fields = (
        "titre",
        "message",
        "utilisateur__username",
    )

    ordering = (
        "-created_at",
    )