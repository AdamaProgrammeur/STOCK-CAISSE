from django.db import transaction

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError

from .models import Facture
from .serializers import FactureSerializer

from sales.models import Vente


class FactureListView(generics.ListAPIView):

    serializer_class = FactureSerializer

    permission_classes = [
        IsAuthenticated
    ]

    def get_queryset(self):

        return (
            Facture.objects
            .select_related(
                "vente",
                "client",
                "utilisateur",
            )
            .prefetch_related(
                "vente__lignes__produit"
            )
            .order_by("-created_at")
        )


class FactureDetailView(
    generics.RetrieveAPIView
):

    serializer_class = FactureSerializer

    permission_classes = [
        IsAuthenticated
    ]

    queryset = (
        Facture.objects
        .select_related(
            "vente",
            "client",
            "utilisateur",
        )
        .prefetch_related(
            "vente__lignes__produit"
        )
    )


class FactureCreateView(
    generics.CreateAPIView
):

    serializer_class = FactureSerializer

    permission_classes = [
        IsAuthenticated
    ]

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        vente_id = request.data.get(
            "vente"
        )

        if not vente_id:

            raise ValidationError({
                "vente": (
                    "L'identifiant de la vente "
                    "est obligatoire."
                )
            })

        try:

            vente = (
                Vente.objects
                .select_related(
                    "client",
                    "caissier",
                    "mode_paiement",
                )
                .prefetch_related(
                    "lignes__produit"
                )
                .get(
                    id=vente_id
                )
            )

        except Vente.DoesNotExist:

            raise ValidationError({
                "vente": (
                    "Cette vente n'existe pas."
                )
            })

        # Vérifier si une facture existe déjà
        if hasattr(
            vente,
            "facture"
        ):

            raise ValidationError({
                "vente": (
                    "Cette vente possède "
                    "déjà une facture."
                )
            })

        # Vérifier le statut de la vente
        if vente.statut != "VALIDEE":

            raise ValidationError({
                "vente": (
                    "Impossible de facturer "
                    "une vente annulée."
                )
            })

        facture = Facture.objects.create(

            vente=vente,

            client=vente.client,

            sous_total=vente.montant_total,

            remise=0,

            total=vente.montant_total,

            montant_paye=vente.montant_recu,

            utilisateur=request.user,

        )

        serializer = self.get_serializer(
            facture
        )

        return Response(
            serializer.data,
            status=201
        )