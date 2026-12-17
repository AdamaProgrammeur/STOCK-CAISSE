from rest_framework import generics

from .models import Client

from .serializers import ClientSerializer

from .permissions import IsAdminOrGerant
from rest_framework.views import APIView

from rest_framework.response import Response

from rest_framework import status


#Liste des clients
class ClientListView(

    generics.ListAPIView

):

    queryset = Client.objects.all()

    serializer_class = ClientSerializer

    permission_classes = [

        IsAdminOrGerant

    ]

#Détails d'un client
class ClientDetailView(

    generics.RetrieveAPIView

):

    queryset = Client.objects.all()

    serializer_class = ClientSerializer

    permission_classes = [

        IsAdminOrGerant

    ]

#Création
class ClientCreateView(

    generics.CreateAPIView

):

    queryset = Client.objects.all()

    serializer_class = ClientSerializer

    permission_classes = [

        IsAdminOrGerant

    ]

#Modification
class ClientUpdateView(

    generics.UpdateAPIView

):

    queryset = Client.objects.all()

    serializer_class = ClientSerializer

    permission_classes = [

        IsAdminOrGerant

    ]

#Suppression


class ClientDeleteView(APIView):

    permission_classes = [

        IsAdminOrGerant

    ]

    def delete(self, request, pk):

        client = Client.objects.get(pk=pk)

        client.actif = False

        client.save()

        return Response(

            {

                "message":

                "Client désactivé"

            },

            status=status.HTTP_200_OK

        )


from rest_framework.views import APIView


class ClientSearchView(APIView):

    permission_classes = [

        IsAdminOrGerant

    ]

    def get(self, request):

        mot = request.GET.get(

            "search",

            ""

        )

        clients = Client.objects.filter(

            nom__icontains=mot

        ) | Client.objects.filter(

            telephone__icontains=mot

        )

        serializer = ClientSerializer(

            clients,

            many=True

        )

        return Response(

            serializer.data

        )



