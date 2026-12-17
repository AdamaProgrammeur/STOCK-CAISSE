from django.db import models
from django.conf import settings


class Fournisseur(models.Model):

    nom = models.CharField(
        max_length=100
    )


    telephone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )


    adresse = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )


    email = models.EmailField(
        blank=True,
        null=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    updated_at = models.DateTimeField(
        auto_now=True
    )


    def __str__(self):

        return self.nom

class Achat(models.Model):


    STATUT_CHOICES = [

        ("EN_ATTENTE", "En attente"),

        ("RECU", "Reçu"),

        ("ANNULE", "Annulé"),

    ]


    fournisseur = models.ForeignKey(

        Fournisseur,

        on_delete=models.CASCADE,

        related_name="achats"

    )


    numero = models.CharField(

        max_length=50,

        unique=True

    )


    montant_total = models.DecimalField(

        max_digits=12,

        decimal_places=2,

        default=0

    )


    statut = models.CharField(

        max_length=20,

        choices=STATUT_CHOICES,

        default="EN_ATTENTE"

    )


    date_achat = models.DateTimeField(

        auto_now_add=True

    )


    utilisateur = models.ForeignKey(

        settings.AUTH_USER_MODEL,

        on_delete=models.SET_NULL,

        null=True

    )


    def __str__(self):

        return self.numero


class LigneAchat(models.Model):


    achat = models.ForeignKey(

        Achat,

        on_delete=models.CASCADE,

        related_name="lignes"

    )


    produit = models.ForeignKey(

        "products.Produit",

        on_delete=models.CASCADE

    )


    quantite = models.IntegerField()


    prix_achat = models.DecimalField(

        max_digits=10,

        decimal_places=2

    )


    sous_total = models.DecimalField(

        max_digits=12,

        decimal_places=2

    )


    def save(self,*args,**kwargs):

        self.sous_total = (
            self.quantite *
            self.prix_achat
        )

        super().save(*args,**kwargs)