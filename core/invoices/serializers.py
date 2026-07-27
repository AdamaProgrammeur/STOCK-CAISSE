from rest_framework import serializers

from .models import (
    Facture,
    ParametreFacture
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

class FactureSerializer(
    serializers.ModelSerializer
):

    vente_numero = serializers.CharField(
        source="vente.numero",
        read_only=True
    )


    client_nom = serializers.CharField(
        source="client.nom",
        read_only=True
    )


    caissier_nom = serializers.CharField(
        source="vente.caissier.username",
        read_only=True
    )


    mode_paiement = serializers.CharField(
        source="vente.mode_paiement.nom",
        read_only=True
    )


    lignes = serializers.SerializerMethodField()


    class Meta:

        model = Facture

        fields = [

            "id",
            "numero",

            "vente",
            "vente_numero",

            "client",
            "client_nom",

            "caissier_nom",

            "mode_paiement",

            "montant_total",

            "statut",

            "lignes",

            "created_at",

        ]


    def get_lignes(self, obj):

        return [
            {
                "produit": ligne.produit.nom,

                "quantite": ligne.quantite,

                "prix_unitaire": ligne.prix_unitaire,

                "sous_total": ligne.sous_total,
            }

            for ligne in obj.vente.lignes.all()
        ]

"""{
    "numero": "FAC-2026-000001",

    "vente_numero": "V-2026-000001",

    "caissier_nom": "ali",

    "mode_paiement": "Espèces",

    "montant_total": 6000,

    "statut": "PAYEE",

    "lignes": [

        {
            "produit": "Coca Cola",
            "quantite": 2,
            "prix_unitaire": 500,
            "sous_total": 1000
        },

        {
            "produit": "Riz 5kg",
            "quantite": 1,
            "prix_unitaire": 5000,
            "sous_total": 5000
        }

    ]
}"""

