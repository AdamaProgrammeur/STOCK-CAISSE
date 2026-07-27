from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import Stock, MouvementStock
from .serializers import (
    StockSerializer,
    MouvementStockSerializer
)

from .permissions import (
    IsAdminOrGerant,
    StockReadPermission
)


class StockListView(generics.ListAPIView):

    queryset = Stock.objects.all()

    serializer_class = StockSerializer

    permission_classes = [
        StockReadPermission
    ]

class StockDetailView(
    generics.RetrieveAPIView
):

    queryset = Stock.objects.all()

    serializer_class = StockSerializer

    permission_classes = [
        StockReadPermission
    ]

class MouvementStockCreateView(
    generics.CreateAPIView
):

    queryset = MouvementStock.objects.all()

    serializer_class = MouvementStockSerializer

    permission_classes = [
        IsAdminOrGerant
    ]


    def perform_create(self, serializer):

        mouvement = serializer.save(
            utilisateur=self.request.user
        )


        stock, created = Stock.objects.get_or_create(
            produit=mouvement.produit
        )


        if mouvement.type_mouvement == "ENTREE":

            stock.quantite += mouvement.quantite


        elif mouvement.type_mouvement == "SORTIE":

            stock.quantite -= mouvement.quantite


        elif mouvement.type_mouvement == "AJUSTEMENT":

            stock.quantite = mouvement.quantite


        stock.save()


class MouvementStockListView(
    generics.ListAPIView
):

    queryset = (
        MouvementStock.objects
        .all()
        .order_by("-created_at")
    )

    serializer_class = (
        MouvementStockSerializer
    )

    permission_classes = [
        IsAdminOrGerant
    ]
