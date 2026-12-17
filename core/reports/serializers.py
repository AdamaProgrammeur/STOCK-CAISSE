from rest_framework import serializers

from .models import ObjectifVente


class ObjectifVenteSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = ObjectifVente
        fields = "__all__"


class DashboardSerializer(
    serializers.Serializer
):

    chiffre_affaire = serializers.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    nombre_ventes = serializers.IntegerField()

    panier_moyen = serializers.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    total_achats = serializers.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    benefice = serializers.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    marge = serializers.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    chiffre_affaire_jour = serializers.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    ventes_du_jour = serializers.IntegerField()

    ventes_annulees = serializers.IntegerField()

    valeur_stock = serializers.DecimalField(
        max_digits=15,
        decimal_places=2
    )

    stock_faible = serializers.IntegerField()

    # IMPORTANT
    stocks_faibles = serializers.ListField(
        child=serializers.DictField()
    )

    produits_populaires = serializers.ListField(
        child=serializers.DictField()
    )

    ventes_sept_jours = serializers.ListField(
        child=serializers.DictField()
    )

    modes_paiement = serializers.ListField(
        child=serializers.DictField()
    )