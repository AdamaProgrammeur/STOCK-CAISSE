from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ObjectifVente

from .permissions import IsAdminOrGerant

from .serializers import (
    DashboardSerializer,
    ObjectifVenteSerializer,
)

from .services import rapport_complet


class DashboardView(APIView):

    permission_classes = [
        IsAdminOrGerant
    ]

    def get(self, request):

        data = rapport_complet()

        serializer = DashboardSerializer(
            data
        )

        return Response(
            serializer.data
        )


class ObjectifListView(
    generics.ListAPIView
):

    queryset = ObjectifVente.objects.all()

    serializer_class = (
        ObjectifVenteSerializer
    )

    permission_classes = [
        IsAdminOrGerant
    ]


class ObjectifCreateView(
    generics.CreateAPIView
):

    queryset = ObjectifVente.objects.all()

    serializer_class = (
        ObjectifVenteSerializer
    )

    permission_classes = [
        IsAdminOrGerant
    ]