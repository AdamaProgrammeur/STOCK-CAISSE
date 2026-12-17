from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    ConfigurationEntreprise,
    ConfigurationImprimante,
)

from .serializers import (
    ConfigurationEntrepriseSerializer,
    ConfigurationImprimanteSerializer,
)

from accounts.permissions import IsAdminOrGerant


# =========================================================
# CONFIGURATION ENTREPRISE
# =========================================================

class ConfigurationEntrepriseView(APIView):

    permission_classes = [
        IsAdminOrGerant
    ]

    def get_configuration(self):

        return (
            ConfigurationEntreprise.objects
            .order_by("-id")
            .first()
        )

    # -----------------------------------------------------
    # GET
    # -----------------------------------------------------

    def get(self, request):

        configuration = self.get_configuration()

        # Si aucune configuration n'existe
        if not configuration:

            return Response(
                {
                    "message": "Aucune configuration entreprise.",
                    "configuration": None
                },
                status=status.HTTP_200_OK
            )

        serializer = ConfigurationEntrepriseSerializer(
            configuration,
            context={
                "request": request
            }
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # -----------------------------------------------------
    # POST
    # -----------------------------------------------------

    def post(self, request):

        configuration = self.get_configuration()

        # Une seule configuration principale
        if configuration:

            return Response(
                {
                    "detail": (
                        "Une configuration entreprise "
                        "existe déjà."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ConfigurationEntrepriseSerializer(
            data=request.data,
            context={
                "request": request
            }
        )

        if serializer.is_valid():

            configuration = serializer.save()

            return Response(
                ConfigurationEntrepriseSerializer(
                    configuration,
                    context={
                        "request": request
                    }
                ).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # -----------------------------------------------------
    # PUT
    # -----------------------------------------------------

    def put(self, request):

        return self._update(
            request,
            partial=False
        )

    # -----------------------------------------------------
    # PATCH
    # -----------------------------------------------------

    def patch(self, request):

        return self._update(
            request,
            partial=True
        )

    # -----------------------------------------------------
    # UPDATE
    # -----------------------------------------------------

    def _update(
        self,
        request,
        partial=False
    ):

        configuration = self.get_configuration()

        # Si aucune configuration n'existe,
        # on la crée automatiquement.
        if not configuration:

            serializer = ConfigurationEntrepriseSerializer(
                data=request.data,
                context={
                    "request": request
                }
            )

            if serializer.is_valid():

                configuration = serializer.save()

                return Response(
                    ConfigurationEntrepriseSerializer(
                        configuration,
                        context={
                            "request": request
                        }
                    ).data,
                    status=status.HTTP_201_CREATED
                )

            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ConfigurationEntrepriseSerializer(
            configuration,
            data=request.data,
            partial=partial,
            context={
                "request": request
            }
        )

        if serializer.is_valid():

            configuration = serializer.save()

            return Response(
                ConfigurationEntrepriseSerializer(
                    configuration,
                    context={
                        "request": request
                    }
                ).data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


# =========================================================
# CONFIGURATION IMPRIMANTES
# =========================================================

class ConfigurationImprimanteListCreateView(
    generics.ListCreateAPIView
):

    queryset = ConfigurationImprimante.objects.all().order_by(
        "-id"
    )

    serializer_class = ConfigurationImprimanteSerializer

    permission_classes = [
        IsAdminOrGerant
    ]


# =========================================================
# DETAIL IMPRIMANTE
# =========================================================

class ConfigurationImprimanteDetailView(
    generics.RetrieveUpdateDestroyAPIView
):

    queryset = ConfigurationImprimante.objects.all()

    serializer_class = ConfigurationImprimanteSerializer

    permission_classes = [
        IsAdminOrGerant
    ]