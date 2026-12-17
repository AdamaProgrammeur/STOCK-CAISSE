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

    stock_minimum = serializers.IntegerField(
        source="produit.stock_minimum",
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
            "stock_minimum",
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

    def validate(self, attrs):

        produit = attrs.get("produit")
        type_mouvement = attrs.get("type_mouvement")
        quantite = attrs.get("quantite")

        # -----------------------------------------
        # Vérification quantité
        # -----------------------------------------

        if quantite is None or quantite <= 0:

            raise serializers.ValidationError({
                "quantite":
                    "La quantité doit être supérieure à 0."
            })

        # -----------------------------------------
        # Vérification produit
        # -----------------------------------------

        if not produit:

            raise serializers.ValidationError({
                "produit":
                    "Veuillez sélectionner un produit."
            })

        # -----------------------------------------
        # Vérification sortie
        # -----------------------------------------

        if type_mouvement == "SORTIE":

            try:
                stock = produit.stock
            except Stock.DoesNotExist:
                stock = None

            stock_actuel = (
                stock.quantite
                if stock
                else 0
            )

            if quantite > stock_actuel:

                raise serializers.ValidationError({
                    "quantite":
                        f"Stock insuffisant. "
                        f"Stock disponible : {stock_actuel}."
                })

        return attrs