from rest_framework import serializers

from .models import (
    JournalAction,
    Sauvegarde,
)


class JournalActionSerializer(serializers.ModelSerializer):

    utilisateur_nom = serializers.CharField(
        source="utilisateur.username",
        read_only=True,
    )

    action_display = serializers.CharField(
        source="get_action_display",
        read_only=True,
    )

    class Meta:
        model = JournalAction

        fields = [
            "id",
            "utilisateur",
            "utilisateur_nom",
            "action",
            "action_display",
            "modele",
            "description",
            "adresse_ip",
            "created_at",
        ]


class SauvegardeSerializer(serializers.ModelSerializer):

    utilisateur_nom = serializers.CharField(
        source="utilisateur.username",
        read_only=True,
    )

    class Meta:
        model = Sauvegarde

        fields = [
            "id",
            "nom_fichier",
            "chemin",
            "taille",
            "utilisateur",
            "utilisateur_nom",
            "created_at",
        ]