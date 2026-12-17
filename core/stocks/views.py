from django.db import transaction

from rest_framework import generics
from rest_framework.exceptions import ValidationError

from .models import Stock, MouvementStock

from .serializers import (
    StockSerializer,
    MouvementStockSerializer
)

from .permissions import (
    IsAdminOrGerant,
    StockReadPermission
)


# ======================================================
# STOCK
# ======================================================

class StockListView(generics.ListAPIView):

    queryset = (
        Stock.objects
        .select_related("produit")
        .all()
    )

    serializer_class = StockSerializer

    permission_classes = [
        StockReadPermission
    ]


class StockDetailView(
    generics.RetrieveAPIView
):

    queryset = (
        Stock.objects
        .select_related("produit")
        .all()
    )

    serializer_class = StockSerializer

    permission_classes = [
        StockReadPermission
    ]


# ======================================================
# CREATION MOUVEMENT
# ======================================================

class MouvementStockCreateView(
    generics.CreateAPIView
):

    queryset = MouvementStock.objects.all()

    serializer_class = MouvementStockSerializer

    permission_classes = [
        IsAdminOrGerant
    ]

    @transaction.atomic
    def perform_create(self, serializer):

        # ----------------------------------------------
        # Récupérer les données validées
        # ----------------------------------------------

        produit = (
            serializer.validated_data["produit"]
        )

        type_mouvement = (
            serializer.validated_data["type_mouvement"]
        )

        quantite = (
            serializer.validated_data["quantite"]
        )

        # ----------------------------------------------
        # Récupérer / créer le stock
        # ----------------------------------------------

        stock, created = (
            Stock.objects
            .select_for_update()
            .get_or_create(
                produit=produit
            )
        )

        # ----------------------------------------------
        # Vérification quantité
        # ----------------------------------------------

        if quantite <= 0:

            raise ValidationError({
                "quantite":
                    "La quantité doit être supérieure à 0."
            })

        # ----------------------------------------------
        # Vérification sortie
        # ----------------------------------------------

        if (
            type_mouvement
            == MouvementStock.SORTIE
            and quantite > stock.quantite
        ):

            raise ValidationError({
                "quantite": (
                    "Stock insuffisant. "
                    f"Stock disponible : "
                    f"{stock.quantite}."
                )
            })

        # ----------------------------------------------
        # Créer le mouvement
        # ----------------------------------------------

        mouvement = serializer.save(
            utilisateur=self.request.user
        )

        # ----------------------------------------------
        # Modifier le stock
        # ----------------------------------------------

        if (
            type_mouvement
            == MouvementStock.ENTREE
        ):

            stock.quantite += quantite

        elif (
            type_mouvement
            == MouvementStock.SORTIE
        ):

            stock.quantite -= quantite

        elif (
            type_mouvement
            == MouvementStock.AJUSTEMENT
        ):

            stock.quantite = quantite

        # ----------------------------------------------
        # Sauvegarder
        # ----------------------------------------------

        stock.save()


# ======================================================
# LISTE DES MOUVEMENTS
# ======================================================

class MouvementStockListView(
    generics.ListAPIView
):

    queryset = (
        MouvementStock.objects
        .select_related(
            "produit",
            "utilisateur"
        )
        .all()
        .order_by("-created_at")
    )

    serializer_class = (
        MouvementStockSerializer
    )

    permission_classes = [
        IsAdminOrGerant
    ]