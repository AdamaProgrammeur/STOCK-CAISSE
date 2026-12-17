from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User, JournalConnexion
from .serializers import (
    UserSerializer,
    JournalConnexionSerializer,
)
from .permissions import (
    IsAdmin,
    IsAdminOrGerant,
)


# =========================================================
# AUTHENTIFICATION
# =========================================================

class LoginView(TokenObtainPairView):
    pass


# =========================================================
# UTILISATEURS
# =========================================================

class UserListView(generics.ListAPIView):
    """
    GET /api/accounts/users/

    Liste tous les utilisateurs.
    """

    queryset = User.objects.all().order_by("-created_at")
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


class UserCreateView(generics.CreateAPIView):
    """
    POST /api/accounts/users/create/

    Crée un nouvel utilisateur.
    """

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


class UserDetailUpdateDeleteView(
    generics.RetrieveUpdateDestroyAPIView
):
    """
    GET    /api/accounts/users/<id>/
    PUT    /api/accounts/users/<id>/
    PATCH  /api/accounts/users/<id>/
    DELETE /api/accounts/users/<id>/
    """

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]


# =========================================================
# RESET PASSWORD
# =========================================================

class ResetUserPasswordView(APIView):
    """
    POST /api/accounts/users/<id>/reset-password/

    Permet à un administrateur de réinitialiser
    le mot de passe d'un utilisateur.
    """

    permission_classes = [IsAdmin]

    def post(self, request, pk):

        # -------------------------------------------------
        # Recherche utilisateur
        # -------------------------------------------------

        try:

            user = User.objects.get(pk=pk)

        except User.DoesNotExist:

            return Response(
                {
                    "error": "Utilisateur introuvable."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        # -------------------------------------------------
        # Récupération mot de passe
        # -------------------------------------------------

        password = request.data.get("password")

        if not password:

            return Response(
                {
                    "error": (
                        "Le nouveau mot de passe "
                        "est obligatoire."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        password = str(password).strip()

        # -------------------------------------------------
        # Vérification longueur
        # -------------------------------------------------

        if len(password) < 6:

            return Response(
                {
                    "error": (
                        "Le mot de passe doit contenir "
                        "au moins 6 caractères."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # -------------------------------------------------
        # Empêcher reset de son propre compte
        # -------------------------------------------------

        if user.id == request.user.id:

            return Response(
                {
                    "error": (
                        "Vous ne pouvez pas réinitialiser "
                        "votre propre mot de passe ici."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # -------------------------------------------------
        # Nouveau mot de passe
        # -------------------------------------------------

        user.set_password(password)

        user.save(
            update_fields=["password"]
        )

        return Response(
            {
                "message": (
                    "Mot de passe réinitialisé "
                    "avec succès."
                )
            },
            status=status.HTTP_200_OK
        )


# =========================================================
# HISTORIQUE DES CONNEXIONS
# =========================================================

class JournalConnexionListView(generics.ListAPIView):

    queryset = (
        JournalConnexion.objects
        .select_related("user")
        .all()
        .order_by("-login_time")
    )

    serializer_class = JournalConnexionSerializer

    permission_classes = [IsAdminOrGerant]


# =========================================================
# LOGOUT
# =========================================================

class LogoutView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        try:

            # -------------------------------------------------
            # Récupération refresh token
            # -------------------------------------------------

            refresh_token = request.data.get("refresh")

            if not refresh_token:

                return Response(
                    {
                        "error": (
                            "Le refresh token "
                            "est obligatoire."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # -------------------------------------------------
            # Blacklist token
            # -------------------------------------------------

            token = RefreshToken(refresh_token)

            token.blacklist()

            # -------------------------------------------------
            # Mise à jour historique connexion
            # -------------------------------------------------

            connexion = (
                JournalConnexion.objects
                .filter(
                    user=request.user,
                    logout_time=None
                )
                .order_by("-login_time")
                .first()
            )

            if connexion:

                connexion.logout_time = timezone.now()

                connexion.save(
                    update_fields=["logout_time"]
                )

            # -------------------------------------------------
            # Réponse
            # -------------------------------------------------

            return Response(
                {
                    "message": "Déconnexion réussie."
                },
                status=status.HTTP_205_RESET_CONTENT
            )

        except Exception as e:

            return Response(
                {
                    "error": "Token invalide."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

# =========================================================
# UTILISATEUR CONNECTÉ
# =========================================================

class CurrentUserView(APIView):
    """
    GET /api/accounts/users/me/

    Retourne les informations de l'utilisateur
    actuellement connecté.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):

        serializer = UserSerializer(
            request.user
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )        