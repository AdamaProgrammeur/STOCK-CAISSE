from rest_framework.permissions import BasePermission


class IsAdminOrGerant(BasePermission):
    """
    Autorise uniquement les utilisateurs
    ayant le rôle ADMIN ou GERANT.
    """

    message = (
        "Vous n'avez pas les permissions nécessaires "
        "pour accéder aux paramètres."
    )

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        return request.user.role in [
            "ADMIN",
            "GERANT",
        ]