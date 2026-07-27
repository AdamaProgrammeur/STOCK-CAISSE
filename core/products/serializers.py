from rest_framework import serializers

from .models import Categorie, Produit

class CategorieSerializer(serializers.ModelSerializer):

    class Meta:

        model = Categorie

        fields = [
            "id",
            "nom",
            "description",
            "created_at",
            "updated_at",
        ]

class ProduitSerializer(serializers.ModelSerializer):

    categorie_nom = serializers.CharField(
        source="categorie.nom",
        read_only=True
    )


    class Meta:

        model = Produit

        fields = [
            "id",
            "nom",
            "code_barre",
            "categorie",
            "categorie_nom",
            "prix_achat",
            "prix_vente",
            "unite",
            "image",
            "stock_minimum",
            "actif",
            "created_at",
            "updated_at",
        ]