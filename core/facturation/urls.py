from django.urls import path

from .views import (
    FactureListView,
    FactureDetailView,
    FactureCreateView,
)


urlpatterns = [

    path(
        "",
        FactureListView.as_view(),
        name="facture-list"
    ),

    path(
        "<int:pk>/",
        FactureDetailView.as_view(),
        name="facture-detail"
    ),

    path(
        "create/",
        FactureCreateView.as_view(),
        name="facture-create"
    ),

]