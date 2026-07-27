from rest_framework import serializers

from .models import (
    ModePaiement,
    Vente,
    LigneVente
)

class ModePaiementSerializer(serializers.ModelSerializer):

    class Meta:

        model = ModePaiement

        fields = [
            "id",
            "nom",
            "actif",
        ]

class LigneVenteSerializer(serializers.ModelSerializer):

    produit_nom = serializers.CharField(
        source="produit.nom",
        read_only=True
    )


    code_barre = serializers.CharField(
        source="produit.code_barre",
        read_only=True
    )


    class Meta:

        model = LigneVente

        fields = [
            "id",
            "produit",
            "produit_nom",
            "code_barre",
            "quantite",
            "prix_unitaire",
            "sous_total",
        ]

