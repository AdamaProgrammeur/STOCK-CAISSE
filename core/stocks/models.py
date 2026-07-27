from django.db import models
from products.models import Produit


class Stock(models.Model):

    produit = models.OneToOneField(
        Produit,
        on_delete=models.CASCADE,
        related_name="stock"
    )

    quantite = models.PositiveIntegerField(
        default=0
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )


    def __str__(self):
        return f"{self.produit.nom} - {self.quantite}"


class MouvementStock(models.Model):


    ENTREE = "ENTREE"
    SORTIE = "SORTIE"
    AJUSTEMENT = "AJUSTEMENT"


    TYPE_CHOICES = [

        (ENTREE, "Entrée"),

        (SORTIE, "Sortie"),

        (AJUSTEMENT, "Ajustement"),

    ]


    produit = models.ForeignKey(
        Produit,
        on_delete=models.CASCADE,
        related_name="mouvements"
    )


    type_mouvement = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES
    )


    quantite = models.IntegerField()


    motif = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )


    utilisateur = models.ForeignKey(
        "accounts.User",
        on_delete=models.SET_NULL,
        null=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):

        return (
            f"{self.produit.nom} - "
            f"{self.type_mouvement}"
        )