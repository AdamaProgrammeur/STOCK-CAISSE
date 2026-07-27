from django.urls import path

from .views import (
    ParametreFactureView,
    FactureCreateView,
    FactureListView,
    FactureDetailView,
)


urlpatterns = [
    # =========================
    # PARAMÈTRES FACTURE
    # =========================

    path(
        "invoice-settings/",
        ParametreFactureView.as_view(),
        name="invoice-settings",
    ),


    # =========================
    # FACTURES
    # =========================

    path(
        "invoices/create/",
        FactureCreateView.as_view(),
        name="invoice-create",
    ),

    path(
        "invoices/",
        FactureListView.as_view(),
        name="invoice-list",
    ),

    path(
        "invoices/<int:pk>/",
        FactureDetailView.as_view(),
        name="invoice-detail",
    ),
]