from django.db import models
from django.conf import settings


class JournalAction(models.Model):

    ACTION_CHOICES = [
        ("CREATE", "Création"),
        ("UPDATE", "Modification"),
        ("DELETE", "Suppression"),
        ("LOGIN", "Connexion"),
        ("LOGOUT", "Déconnexion"),
        ("CANCEL", "Annulation"),
    ]

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="journal_actions",
    )

    action = models.CharField(
        max_length=20,
        choices=ACTION_CHOICES,
    )

    modele = models.CharField(
        max_length=100,
    )

    description = models.TextField(
        blank=True,
        null=True,
    )

    adresse_ip = models.GenericIPAddressField(
        blank=True,
        null=True,
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return f"{self.action} - {self.modele}"


class Sauvegarde(models.Model):

    nom_fichier = models.CharField(
        max_length=255,
    )

    chemin = models.TextField()

    taille = models.BigIntegerField(
        default=0,
    )

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="sauvegardes",
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
    )

    def __str__(self):
        return self.nom_fichier