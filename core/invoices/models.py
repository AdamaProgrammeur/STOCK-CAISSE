from django.db import models

from sales.models import Vente
#from clients.models import Client

class ParametreFacture(models.Model):

    nom_entreprise = models.CharField(
        max_length=150
    )


    logo = models.ImageField(
        upload_to="factures/logos/",
        null=True,
        blank=True
    )


    adresse = models.CharField(
        max_length=255,
        blank=True
    )


    telephone = models.CharField(
        max_length=30,
        blank=True
    )


    nif = models.CharField(
        max_length=100,
        blank=True
    )


    pied_page = models.TextField(
        blank=True
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):
        return self.nom_entreprise

class Facture(models.Model):

    STATUT_CHOICES = [

        ("PAYEE", "Payée"),

        ("ANNULEE", "Annulée"),

    ]


    numero = models.CharField(
        max_length=50,
        unique=True
    )


    vente = models.OneToOneField(
        Vente,
        on_delete=models.PROTECT,
        related_name="facture"
    )


    """client = models.ForeignKey(
        Client,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )"""


    montant_total = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )


    statut = models.CharField(
        max_length=20,
        choices=STATUT_CHOICES,
        default="PAYEE"
    )


    created_at = models.DateTimeField(
        auto_now_add=True
    )


    def __str__(self):

        return self.numero

    