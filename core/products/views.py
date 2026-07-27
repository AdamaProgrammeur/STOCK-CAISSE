from rest_framework import generics
from rest_framework.filters import SearchFilter

from .models import Categorie, Produit
from .serializers import (
    CategorieSerializer,
    ProduitSerializer
)

from accounts.permissions import (
    IsAdmin,
    IsAdminOrGerant
)

class CategorieListCreateView(generics.ListCreateAPIView):

    queryset = Categorie.objects.all()

    serializer_class = CategorieSerializer

    permission_classes = [
        IsAdminOrGerant
    ]

class CategorieDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = Categorie.objects.all()

    serializer_class = CategorieSerializer

    permission_classes = [
        IsAdminOrGerant
    ]


class ProduitListCreateView(generics.ListCreateAPIView):

    queryset = Produit.objects.all()

    serializer_class = ProduitSerializer

    permission_classes = [
        IsAdminOrGerant
    ]

    filter_backends = [
        SearchFilter
    ]

    search_fields = [
        "nom",
        "code_barre"
    ]

class ProduitDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = Produit.objects.all()

    serializer_class = ProduitSerializer

    permission_classes = [
        IsAdminOrGerant
    ]


from rest_framework.permissions import IsAuthenticated


class ProduitCaisseView(
    generics.ListAPIView
):

    queryset = Produit.objects.filter(
        actif=True
    )

    serializer_class = ProduitSerializer

    permission_classes = [
        IsAuthenticated
    ]

    filter_backends = [
        SearchFilter
    ]

    search_fields = [
        "nom",
        "code_barre"
    ]