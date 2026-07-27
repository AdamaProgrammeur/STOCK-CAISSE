from django.urls import path

from .views import (
    ModePaiementListView,
    VenteCreateView,
    VenteListView,
)

urlpatterns = [

    # ==========================
    # MODES DE PAIEMENT
    # ==========================

    path(
        "payment-methods/",
        ModePaiementListView.as_view(),
        name="payment-methods"
    ),


    # ==========================
    # VENTES
    # ==========================

    path(
        "sales/create/",
        VenteCreateView.as_view(),
        name="sale-create"
    ),


    path(
        "sales/",
        VenteListView.as_view(),
        name="sale-list"
    ),

]