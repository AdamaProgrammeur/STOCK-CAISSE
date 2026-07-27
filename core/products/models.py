from django.db import models

from django.db import models


class Categorie(models.Model):

    nom = models.CharField(
        max_length=100,
        unique=True
    )

    description = models.TextField(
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


class Produit(models.Model):

    UNITE_CHOICES = [
        ("PIECE", "Pièce"),
        ("KG", "Kilogramme"),
        ("LITRE", "Litre"),
        ("CARTON", "Carton"),
        ("SACHET", "Sachet"),
    ]


    nom = models.CharField(
        max_length=150
    )


    code_barre = models.CharField(
        max_length=100,
        unique=True
    )


    categorie = models.ForeignKey(
        Categorie,
        on_delete=models.PROTECT,
        related_name="produits"
    )


    prix_achat = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )


    prix_vente = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )


    unite = models.CharField(
        max_length=20,
        choices=UNITE_CHOICES,
        default="PIECE"
    )


    image = models.ImageField(
        upload_to="products/",
        blank=True,
        null=True
    )


    stock_minimum = models.PositiveIntegerField(
        default=5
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
