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


class VenteSerializer(serializers.ModelSerializer):

    caissier_nom = serializers.CharField(
        source="caissier.username",
        read_only=True
    )


    client_nom = serializers.CharField(
        source="client.nom",
        read_only=True
    )


    mode_paiement_nom = serializers.CharField(
        source="mode_paiement.nom",
        read_only=True
    )


    class Meta:

        model = Vente

        fields = [
            "id",
            "numero",
            "caissier_nom",
            "client_nom",
            "mode_paiement_nom",
            "montant_total",
            "montant_recu",
            "monnaie",
            "statut",
            "created_at",
        ]


class TicketVenteSerializer(serializers.ModelSerializer):

    caissier_nom = serializers.CharField(
        source="caissier.username",
        read_only=True
    )

    client_nom = serializers.CharField(
        source="client.nom",
        read_only=True
    )

    mode_paiement_nom = serializers.CharField(
        source="mode_paiement.nom",
        read_only=True
    )

    lignes = LigneVenteSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Vente
        fields = [
            "id",
            "numero",
            "created_at",
            "caissier_nom",
            "client_nom",
            "mode_paiement_nom",
            "montant_total",
            "montant_recu",
            "monnaie",
            "lignes",
        ]