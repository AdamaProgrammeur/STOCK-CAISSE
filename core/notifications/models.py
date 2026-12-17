from django.conf import settings
from django.db import models


class Notification(models.Model):

    TYPE_CHOICES = [
        ("STOCK_FAIBLE", "Stock faible"),
        ("RUPTURE", "Rupture de stock"),
        ("VENTE", "Vente"),
        ("MOUVEMENT", "Mouvement de stock"),
        ("PAIEMENT", "Paiement"),
        ("SYSTEME", "Système"),
    ]

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
        null=True,
        blank=True,
    )

    # Produit concerné par la notification
    produit = models.ForeignKey(
        "products.Produit",
        on_delete=models.CASCADE,
        related_name="notifications",
        null=True,
        blank=True,
    )

    titre = models.CharField(
        max_length=200
    )

    message = models.TextField()

    type = models.CharField(
        max_length=30,
        choices=TYPE_CHOICES,
        default="SYSTEME"
    )

    lu = models.BooleanField(
        default=False
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.titre