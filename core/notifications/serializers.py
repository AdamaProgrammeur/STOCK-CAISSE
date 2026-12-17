from rest_framework import serializers

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):

    type_display = serializers.CharField(
        source="get_type_display",
        read_only=True
    )

    produit_nom = serializers.CharField(
        source="produit.nom",
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = Notification

        fields = [
            "id",
            "titre",
            "message",
            "type",
            "type_display",
            "produit",
            "produit_nom",
            "lu",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "type_display",
            "produit_nom",
        ]