from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):

    ADMIN = "ADMIN"
    GERANT = "GERANT"
    CAISSIER = "CAISSIER"

    ROLE_CHOICES = [
        (ADMIN, "Administrateur"),
        (GERANT, "Gérant"),
        (CAISSIER, "Caissier"),
    ]

    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default=ADMIN
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )


    def __str__(self):
        return self.username



class JournalConnexion(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="connexions"
    )

    login_time = models.DateTimeField(
        auto_now_add=True
    )

    logout_time = models.DateTimeField(
        null=True,
        blank=True
    )

    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True
    )

    device = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )


    def __str__(self):
        return f"{self.user.username} - {self.login_time}"