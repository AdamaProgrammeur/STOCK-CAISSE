from django.contrib.auth.signals import user_logged_in
from django.dispatch import receiver

from .models import JournalConnexion


@receiver(user_logged_in)
def save_login(sender, request, user, **kwargs):

    JournalConnexion.objects.create(
        user=user,
        ip_address=request.META.get("REMOTE_ADDR"),
        device=request.META.get("HTTP_USER_AGENT", "")
    )