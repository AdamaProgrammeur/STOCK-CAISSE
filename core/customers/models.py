from django.db import models


class Client(models.Model):

    nom = models.CharField(
        max_length=150
    )

    telephone = models.CharField(
        max_length=30,
        unique=True,
        blank=True,
        null=True
    )

    email = models.EmailField(
        blank=True,
        null=True
    )

    adresse = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    ville = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    actif = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.nom