from rest_framework import generics
from rest_framework.exceptions import ValidationError

from .models import (
    Fournisseur,
    Achat
)

from .serializers import (
    FournisseurSerializer,
    AchatSerializer
)

from .permissions import IsAdminOrGerant


# =====================================================
# FOURNISSEURS
# =====================================================

class FournisseurListCreateView(
    generics.ListCreateAPIView
):

    queryset = Fournisseur.objects.all().order_by("-created_at")

    serializer_class = FournisseurSerializer

    permission_classes = [
        IsAdminOrGerant
    ]


# =====================================================
# ACHATS
# =====================================================

class AchatListCreateView(
    generics.ListCreateAPIView
):

    queryset = (
        Achat.objects
        .select_related(
            "fournisseur",
            "utilisateur"
        )
        .prefetch_related(
            "lignes",
            "lignes__produit"
        )
        .all()
        .order_by("-date_achat")
    )

    serializer_class = AchatSerializer

    permission_classes = [
        IsAdminOrGerant
    ]


from rest_framework import generics

from .models import Fournisseur, Achat
from .permissions import IsAdminOrGerant
from .serializers import (
    FournisseurSerializer,
    AchatSerializer,
)


# =====================================================
# FOURNISSEURS
# =====================================================

class FournisseurListCreateView(
    generics.ListCreateAPIView
):
    queryset = Fournisseur.objects.all().order_by("-created_at")
    serializer_class = FournisseurSerializer
    permission_classes = [
        IsAdminOrGerant
    ]


class FournisseurDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = Fournisseur.objects.all()
    serializer_class = FournisseurSerializer
    permission_classes = [
        IsAdminOrGerant
    ]


# =====================================================
# ACHATS
# =====================================================

class AchatListView(
    generics.ListCreateAPIView
):

    queryset = (
        Achat.objects
        .select_related(
            "fournisseur",
            "utilisateur"
        )
        .prefetch_related(
            "lignes__produit"
        )
        .all()
        .order_by("-date_achat")
    )

    serializer_class = AchatSerializer

    permission_classes = [
        IsAdminOrGerant
    ]

    def perform_create(self, serializer):

        serializer.save(
            utilisateur=self.request.user
        )


class AchatDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    queryset = (
        Achat.objects
        .select_related("fournisseur", "utilisateur")
        .prefetch_related("lignes__produit")
        .all()
    )

    serializer_class = AchatSerializer

    permission_classes = [
        IsAdminOrGerant
    ]

    def perform_destroy(self, instance):
        raise ValidationError({
            "detail": "Un achat doit être annulé pour conserver son historique."
        })
