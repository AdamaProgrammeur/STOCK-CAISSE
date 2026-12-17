from rest_framework import serializers

from .models import (
    Facture,
    ParametreFacture,
)


class ParametreFactureSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = ParametreFacture

        fields = [
            "id",
            "nom_entreprise",
            "logo",
            "adresse",
            "telephone",
            "nif",
            "pied_page",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]


class FactureSerializer(
    serializers.ModelSerializer
):

    vente_numero = serializers.CharField(
        source="vente.numero",
        read_only=True
    )

    client_nom = serializers.SerializerMethodField()

    statut_display = serializers.CharField(
        source="get_statut_display",
        read_only=True
    )

    class Meta:
        model = Facture

        fields = [
            "id",
            "numero",

            "vente",
            "vente_numero",

            "client",
            "client_nom",

            "sous_total",
            "remise",
            "total",

            "montant_paye",
            "reste",

            "statut",
            "statut_display",

            "utilisateur",
            "notes",

            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "numero",
            "reste",
            "statut",
            "utilisateur",
            "created_at",
            "updated_at",
        ]

    def get_client_nom(self, obj):

        if not obj.client:
            return ""

        return str(obj.client)  