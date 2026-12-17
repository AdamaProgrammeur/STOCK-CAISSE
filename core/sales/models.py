from django.db import models

from products.models import Produit
from accounts.models import User


class ModePaiement(models.Model):

    nom = models.CharField(
        max_length=50,
        unique=True
    )

    actif = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.nom


class Vente(models.Model):

    STATUT_CHOICES = [
        ("VALIDEE", "Validée"),
        ("ANNULEE", "Annulée"),
    ]

    numero = models.CharField(
        max_length=50,
        unique=True
    )

    caissier = models.ForeignKey(
        User,
        on_delete=models.PROTECT,
        related_name="ventes"
    )

    client = models.ForeignKey(
        "customers.Client",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="ventes"
    )

    mode_paiement = models.ForeignKey(
        ModePaiement,
        on_delete=models.PROTECT
    )

    montant_recu = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    montant_total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    monnaie = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    statut = models.CharField(
        max_length=20,
        choices=STATUT_CHOICES,
        default="VALIDEE"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.numero


class LigneVente(models.Model):

    vente = models.ForeignKey(
        Vente,
        on_delete=models.CASCADE,
        related_name="lignes"
    )

    produit = models.ForeignKey(
        Produit,
        on_delete=models.PROTECT
    )

    quantite = models.PositiveIntegerField()

    prix_unitaire = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    sous_total = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    def __str__(self):
        return (
            f"{self.produit.nom} "
            f"x {self.quantite}"
        )