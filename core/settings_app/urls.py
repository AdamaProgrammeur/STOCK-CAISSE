from django.urls import path

from .views import (
    ConfigurationEntrepriseView,
    ConfigurationImprimanteListCreateView,
    ConfigurationImprimanteDetailView,
)


urlpatterns = [

    # =====================================================
    # CONFIGURATION ENTREPRISE
    # =====================================================

    path(
        "company/",
        ConfigurationEntrepriseView.as_view(),
        name="configuration-entreprise"
    ),


    # =====================================================
    # IMPRIMANTES
    # =====================================================

    path(
        "printers/",
        ConfigurationImprimanteListCreateView.as_view(),
        name="configuration-imprimantes"
    ),


    path(
        "printers/<int:pk>/",
        ConfigurationImprimanteDetailView.as_view(),
        name="configuration-imprimante-detail"
    ),

]