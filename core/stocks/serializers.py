from rest_framework import serializers

from .models import Stock, MouvementStock


class StockSerializer(serializers.ModelSerializer):

    produit_nom = serializers.CharField(
        source="produit.nom",
        read_only=True
    )


    code_barre = serializers.CharField(
        source="produit.code_barre",
        read_only=True
    )


    class Meta:

        model = Stock

        fields = [
            "id",
            "produit",
            "produit_nom",
            "code_barre",
            "quantite",
            "updated_at",
        ]

class MouvementStockSerializer(serializers.ModelSerializer):

    produit_nom = serializers.CharField(
        source="produit.nom",
        read_only=True
    )


    utilisateur_nom = serializers.CharField(
        source="utilisateur.username",
        read_only=True
    )


    class Meta:

        model = MouvementStock

        fields = [
            "id",
            "produit",
            "produit_nom",
            "type_mouvement",
            "quantite",
            "motif",
            "utilisateur",
            "utilisateur_nom",
            "created_at",
        ]

        read_only_fields = [
            "utilisateur",
            "created_at",
        ]                                                                                   