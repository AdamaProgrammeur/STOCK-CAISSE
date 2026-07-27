from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    UserListView,
    UserCreateView,
    UserDetailView,
    JournalConnexionListView,
    LogoutView
)


urlpatterns = [

    # Authentification
    path("login/", LoginView.as_view(), name="login"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # Utilisateurs
    path("users/", UserListView.as_view(), name="user-list"),
    path("users/create/", UserCreateView.as_view(), name="user-create"),
    path("users/<int:pk>/", UserDetailView.as_view(), name="user-detail"),
   path(
    "logout/",
    LogoutView.as_view(),
    name="logout"
),

    # Historique des connexions
    path(
        "login-history/",
        JournalConnexionListView.as_view(),
        name="login-history",
    ),
]
