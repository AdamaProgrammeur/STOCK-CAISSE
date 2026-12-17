from rest_framework import serializers

from .models import (
    ConfigurationEntreprise,
    ConfigurationImprimante,
)


# =========================================================
# CONFIGURATION ENTREPRISE
# =========================================================

class ConfigurationEntrepriseSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = ConfigurationEntreprise

        fields = [
            "id",
            "nom_entreprise",
            "logo",
            "adresse",
            "telephone",
            "email",
            "nif",
            "devise",
            "taux_tva",
            "message_ticket",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


# =========================================================
# CONFIGURATION IMPRIMANTE
# =========================================================

class ConfigurationImprimanteSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = ConfigurationImprimante

        fields = [
            "id",
            "type_imprimante",
            "nom_imprimante",
            "largeur_ticket",
            "active",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]