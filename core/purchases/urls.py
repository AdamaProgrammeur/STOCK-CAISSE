from django.urls import path

from .views import (
    FournisseurListCreateView,
    FournisseurDetailView,
    AchatListView,
    AchatDetailView,
)


urlpatterns = [

    # =================================================
    # FOURNISSEURS
    # =================================================

    path(
        "purchases/",
        FournisseurListCreateView.as_view(),
        name="fournisseur-list-create"
    ),

    path(
        "purchases/<int:pk>/",
        FournisseurDetailView.as_view(),
        name="fournisseur-detail"
    ),


    # =================================================
    # ACHATS
    # =================================================

    path(
        "purchases/achats/",
        AchatListView.as_view(),
        name="achat-list"
    ),

    path(
        "purchases/achats/<int:pk>/",
        AchatDetailView.as_view(),
        name="achat-detail"
    ),

]