
from decimal import Decimal

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response

from django.db import transaction
from django.utils import timezone

from rest_framework.permissions import IsAuthenticated

from .models import (
    Vente,
    LigneVente,
    ModePaiement,
)

from .serializers import (
    LigneVenteSerializer,
    ModePaiementSerializer,
    VenteSerializer,
    TicketVenteSerializer,
)

from .permissions import (
    CanUseCaisse,
    IsAdminOrGerant,
)

from products.models import Produit
from stocks.models import Stock, MouvementStock

# Facturation
from invoices.models import Facture


class ModePaiementListView(generics.ListAPIView):

    queryset = ModePaiement.objects.filter(
        actif=True
    )

    serializer_class = ModePaiementSerializer

    permission_classes = [
        CanUseCaisse
    ]


class VenteCreateView(APIView):

    permission_classes = [
        CanUseCaisse
    ]

    @transaction.atomic
    def post(self, request):

        # ==========================
        # DONNEES REQUETE
        # ==========================

        produits_data = request.data.get(
            "produits"
        )

        mode_paiement = request.data.get(
            "mode_paiement"
        )

        montant_recu_data = request.data.get(
            "montant_recu"
        )

        if not produits_data:

            return Response(
                {
                    "error": "Le panier est vide"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if not mode_paiement:

            return Response(
                {
                    "error": "Le mode de paiement est obligatoire"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if montant_recu_data is None:

            return Response(
                {
                    "error": "Le montant reçu est obligatoire"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            montant_recu = Decimal(
                str(montant_recu_data)
            )

        except Exception:

            return Response(
                {
                    "error": "Montant reçu invalide"
                },
                status=status.HTTP_400_BAD_REQUEST
            )


        # ==========================
        # CALCUL TOTAL
        # ==========================

        total = Decimal("0")


        # ==========================
        # VERIFICATION STOCK
        # ==========================

        produits_verifies = []

        for item in produits_data:

            try:

                produit = Produit.objects.get(
                    id=item["produit"]
                )

            except Produit.DoesNotExist:

                return Response(
                    {
                        "error":
                        f"Produit introuvable : {item.get('produit')}"
                    },
                    status=status.HTTP_404_NOT_FOUND
                )


            try:

                quantite = int(
                    item["quantite"]
                )

            except (TypeError, ValueError):

                return Response(
                    {
                        "error":
                        f"Quantité invalide pour {produit.nom}"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )


            if quantite <= 0:

                return Response(
                    {
                        "error":
                        f"La quantité doit être supérieure à 0 pour {produit.nom}"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )


            try:

                stock = Stock.objects.get(
                    produit=produit
                )

            except Stock.DoesNotExist:

                return Response(
                    {
                        "error":
                        f"Aucun stock trouvé pour {produit.nom}"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )


            if stock.quantite < quantite:

                return Response(
                    {
                        "error":
                        f"Stock insuffisant : {produit.nom}. "
                        f"Disponible : {stock.quantite}"
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )


            sous_total = (
                produit.prix_vente
                * quantite
            )

            total += sous_total


            produits_verifies.append(
                {
                    "produit": produit,
                    "quantite": quantite,
                    "stock": stock,
                    "sous_total": sous_total,
                }
            )


        # ==========================
        # VERIFICATION PAIEMENT
        # ==========================

        if montant_recu < total:

            return Response(
                {
                    "error":
                    "Le montant reçu est insuffisant",
                    "total": total,
                    "montant_recu": montant_recu,
                    "reste": total - montant_recu,
                },
                status=status.HTTP_400_BAD_REQUEST
            )


        # ==========================
        # CREATION VENTE
        # ==========================

        numero = (
            "V-"
            +
            timezone.now().strftime(
                "%Y%m%d%H%M%S"
            )
        )


        vente = Vente.objects.create(

            numero=numero,

            caissier=request.user,

            mode_paiement_id=mode_paiement,

            montant_recu=montant_recu,

            montant_total=total,

            monnaie=(
                montant_recu - total
            )

        )


        # ==========================
        # CREATION LIGNES + STOCK
        # ==========================

        for item in produits_verifies:

            produit = item["produit"]

            quantite = item["quantite"]

            stock = item["stock"]

            sous_total = item["sous_total"]


            LigneVente.objects.create(

                vente=vente,

                produit=produit,

                quantite=quantite,

                prix_unitaire=
                produit.prix_vente,

                sous_total=
                sous_total

            )


            # Diminution du stock

            stock.quantite -= quantite

            stock.save(
                update_fields=["quantite"]
            )


            # Mouvement de stock

            MouvementStock.objects.create(

                produit=produit,

                type_mouvement="SORTIE",

                quantite=quantite,

                motif="Vente caisse",

                utilisateur=request.user

            )


        # ==========================
        # CREATION FACTURE
        # ==========================

        facture = Facture.objects.create(

            vente=vente,

            client=vente.client,

            sous_total=total,

            remise=Decimal("0"),

            total=total,

            montant_paye=total

        )


        # ==========================
        # SERIALIZER LIGNES
        # ==========================

        serializer = LigneVenteSerializer(

            vente.lignes.all(),

            many=True

        )


        # ==========================
        # REPONSE
        # ==========================

        return Response(

            {
                "message":
                "Vente et facture enregistrées avec succès",

                "numero":
                vente.numero,

                "vente_id":
                vente.id,

                "facture_id":
                facture.id,

                "facture_numero":
                facture.numero,

                "total":
                vente.montant_total,

                "montant_paye":
                facture.montant_paye,

                "reste":
                facture.reste,

                "lignes":
                serializer.data
            },

            status=status.HTTP_201_CREATED

        )


class VenteListView(generics.ListAPIView):

    queryset = (
        Vente.objects
        .select_related(
            "caissier",
            "client",
            "mode_paiement"
        )
        .all()
        .order_by("-created_at")
    )

    serializer_class = VenteSerializer

    permission_classes = [
        IsAdminOrGerant
    ]


class TicketVenteAPIView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(self, request, pk):

        vente = Vente.objects.get(
            id=pk
        )

        serializer = TicketVenteSerializer(
            vente
        )

        return Response(
            serializer.data
        )

