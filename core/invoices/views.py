from rest_framework import generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .models import (
    Facture,
    ParametreFacture
)

from .serializers import (
    FactureSerializer,
    ParametreFactureSerializer
)

from .permissions import (
    CanUseFacturation,
    IsAdminOrGerant
)

from sales.models import Vente

class ParametreFactureView(
    generics.ListAPIView
):

    queryset = ParametreFacture.objects.all()

    serializer_class = ParametreFactureSerializer

    permission_classes = [
        CanUseFacturation
    ]

class FactureCreateView(APIView):

    permission_classes = [
        CanUseFacturation
    ]


    def post(self, request):

        vente_id = request.data.get(
            "vente"
        )


        vente = Vente.objects.get(
            id=vente_id
        )


        facture = Facture.objects.create(

            numero="FAC-AUTO",

            vente=vente,

            client=vente.client,

            montant_total=vente.montant_total

        )


        serializer = FactureSerializer(
            facture
        )


        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

class FactureListView(
    generics.ListAPIView
):

    queryset = (
        Facture.objects
        .all()
        .order_by("-created_at")
    )


    serializer_class = FactureSerializer


    permission_classes = [
        IsAdminOrGerant
    ]


class FactureDetailView(
    generics.RetrieveAPIView
):

    queryset = Facture.objects.all()

    serializer_class = FactureSerializer

    permission_classes = [
        CanUseFacturation
    ]