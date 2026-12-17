from rest_framework import serializers

from .models import Facture

from sales.models import Vente


class FactureSerializer(serializers.ModelSerializer):

    # Informations de la vente
    vente_numero = serializers.CharField(
        source="vente.numero",
        read_only=True
    )

    client_nom = serializers.SerializerMethodField()

    caissier_nom = serializers.CharField(
        source="vente.caissier.username",
        read_only=True
    )

    mode_paiement = serializers.CharField(
        source="vente.mode_paiement.nom",
        read_only=True
    )

    montant_recu_vente = serializers.DecimalField(
        source="vente.montant_recu",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    monnaie = serializers.DecimalField(
        source="vente.monnaie",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    # Lignes de la vente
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

            "lignes",

            "sous_total",
            "remise",
            "total",

            "montant_paye",
            "montant_recu_vente",

            "reste",
            "monnaie",

            "statut",

            "notes",

            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "numero",
            "reste",
            "statut",
            "created_at",
            "updated_at",
        ]

    # ==================================================
    # CLIENT
    # ==================================================

    def get_client_nom(self, obj):

        if not obj.client:
            return "Client comptoir"

        return (
            getattr(obj.client, "nom", None)
            or getattr(obj.client, "name", None)
            or getattr(obj.client, "nom_complet", None)
            or str(obj.client)
        )

    # ==================================================
    # LIGNES
    # ==================================================

    def get_lignes(self, obj):

        if not obj.vente:
            return []

        lignes = obj.vente.lignes.all()

        return [
            {
                "id": ligne.id,

                "produit": ligne.produit.id,

                "produit_nom": ligne.produit.nom,

                "code_barre": ligne.produit.code_barre,

                "quantite": ligne.quantite,

                "prix_unitaire": str(
                    ligne.prix_unitaire
                ),

                "sous_total": str(
                    ligne.sous_total
                ),
            }

            for ligne in lignes
        ]