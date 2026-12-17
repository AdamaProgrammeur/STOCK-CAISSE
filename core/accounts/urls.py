from django.urls import path

from .views import (
    LoginView,
    CurrentUserView,
    UserListView,
    UserCreateView,
    UserDetailUpdateDeleteView,
    ResetUserPasswordView,
    JournalConnexionListView,
    LogoutView,
)


urlpatterns = [

    # =====================================================
    # AUTHENTIFICATION
    # =====================================================

    path(
        "login/",
        LoginView.as_view(),
        name="login"
    ),

    path(
        "logout/",
        LogoutView.as_view(),
        name="logout"
    ),


    # =====================================================
    # UTILISATEUR CONNECTÉ
    # =====================================================

    path(
        "users/me/",
        CurrentUserView.as_view(),
        name="current-user"
    ),


    # =====================================================
    # UTILISATEURS
    # =====================================================

    path(
        "users/",
        UserListView.as_view(),
        name="users"
    ),

    path(
        "users/create/",
        UserCreateView.as_view(),
        name="user-create"
    ),

    path(
        "users/<int:pk>/",
        UserDetailUpdateDeleteView.as_view(),
        name="user-detail"
    ),

    path(
        "users/<int:pk>/reset-password/",
        ResetUserPasswordView.as_view(),
        name="reset-user-password"
    ),


    # =====================================================
    # JOURNAL CONNEXIONS
    # =====================================================

    path(
        "login-history/",
        JournalConnexionListView.as_view(),
        name="login-history"
    ),
]