from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User, JournalConnexion
from .serializers import UserSerializer, JournalConnexionSerializer
from .permissions import (
    IsAdmin,
    IsAdminOrGerant,
)
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken
from django.utils import timezone

class LoginView(TokenObtainPairView):
    pass

class UserListView(generics.ListAPIView):

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


class UserCreateView(generics.CreateAPIView):

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


class UserDetailView(generics.RetrieveAPIView):

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


class UserUpdateView(generics.UpdateAPIView):

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


class UserDeleteView(generics.DestroyAPIView):

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


class JournalConnexionListView(generics.ListAPIView):

    queryset = JournalConnexion.objects.all().order_by("-login_time")
    serializer_class = JournalConnexionSerializer
    permission_classes = [IsAdminOrGerant]


class LogoutView(APIView):

    permission_classes = [IsAuthenticated]


    def post(self, request):

        try:

            refresh_token = request.data["refresh"]

            token = RefreshToken(refresh_token)

            token.blacklist()


            # Mise à jour de la dernière connexion
            connexion = JournalConnexion.objects.filter(
                user=request.user,
                logout_time=None
            ).last()


            if connexion:
                connexion.logout_time = timezone.now()
                connexion.save()


            return Response(
                {
                    "message": "Déconnexion réussie"
                },
                status=status.HTTP_205_RESET_CONTENT
            )


        except Exception:

            return Response(
                {
                    "error": "Token invalide"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
