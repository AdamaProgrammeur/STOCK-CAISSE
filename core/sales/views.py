from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response

from django.db import transaction

from .models import (
    Vente,
    LigneVente,
    ModePaiement
)

from .serializers import (
    #VenteSerializer,
    LigneVenteSerializer,
    ModePaiementSerializer
)

from .permissions import (
    CanUseCaisse,
    IsAdminOrGerant
)

from products.models import Produit
from stocks.models import Stock, MouvementStock


class ModePaiementListView(
    generics.ListAPIView
):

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

        produits_data = request.data.get(
            "produits"
        )

        mode_paiement = request.data.get(
            "mode_paiement"
        )

        montant_recu = request.data.get(
            "montant_recu"
        )


        total = 0


        # Vérification stock + calcul total

        for item in produits_data:

            produit = Produit.objects.get(
                id=item["produit"]
            )

            quantite = item["quantite"]


            stock = Stock.objects.get(
                produit=produit
            )


            if stock.quantite < quantite:
                return Response(
                    {
                        "error":
                        f"Stock insuffisant : {produit.nom}"
                    },
                    status=400
                )


            total += (
                produit.prix_vente
                *
                quantite
            )


        # Création vente

        vente = Vente.objects.create(

            numero="AUTO",

            caissier=request.user,

            mode_paiement_id=mode_paiement,

            montant_recu=montant_recu,

            montant_total=total,

            monnaie=(
                montant_recu - total
            )
        )


        # Création lignes + réduction stock

        for item in produits_data:

            produit = Produit.objects.get(
                id=item["produit"]
            )

            quantite = item["quantite"]


            LigneVente.objects.create(

                vente=vente,

                produit=produit,

                quantite=quantite,

                prix_unitaire=
                    produit.prix_vente,

                sous_total=
                    produit.prix_vente
                    *
                    quantite
            )


            stock = Stock.objects.get(
                produit=produit
            )


            stock.quantite -= quantite

            stock.save()


            MouvementStock.objects.create(

                produit=produit,

                type_mouvement="SORTIE",

                quantite=quantite,

                motif="Vente caisse",

                utilisateur=request.user
            )


        serializer = VenteSerializer(
            vente
        )


        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

class VenteListView(
    generics.ListAPIView
):

    queryset = (
        Vente.objects
        .all()
        .order_by("-created_at")
    )

    serializer_class = LigneVenteSerializer

    permission_classes = [
        IsAdminOrGerant
    ]

