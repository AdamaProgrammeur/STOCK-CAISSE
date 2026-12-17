from django.urls import path

from .views import (
    DashboardView,
    ObjectifListView,
    ObjectifCreateView,
)


urlpatterns = [

    path(
        "dashboard/",
        DashboardView.as_view(),
        name="dashboard"
    ),

    path(
        "objectifs/",
        ObjectifListView.as_view(),
        name="objectifs"
    ),

    path(
        "objectifs/create/",
        ObjectifCreateView.as_view(),
        name="objectif-create"
    ),
]