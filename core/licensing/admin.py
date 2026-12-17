from django.contrib import admin

from .models import LicenseState


@admin.register(LicenseState)
class LicenseStateAdmin(admin.ModelAdmin):
    list_display = ("id", "salon_trial_started_at")
    readonly_fields = ("salon_trial_started_at",)
