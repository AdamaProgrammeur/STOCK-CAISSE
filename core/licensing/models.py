from django.db import models


class LicenseState(models.Model):
    """Local start time for the salon's three-day trial."""

    salon_trial_started_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = "état de licence"
        verbose_name_plural = "état de licence"

    def __str__(self):
        return "Début de l’essai du salon"
