from django.urls import path

from .views import (
    StockListView,
    StockDetailView,
    MouvementStockCreateView,
    MouvementStockListView,
)


urlpatterns = [

    # =====================
    # STOCK
    # =====================

    path(
        "stocks/",
        StockListView.as_view(),
        name="stock-list"
    ),


    path(
        "stocks/<int:pk>/",
        StockDetailView.as_view(),
        name="stock-detail"
    ),



    # =====================
    # MOUVEMENTS STOCK
    # =====================

    path(
        "stock-movements/",
        MouvementStockListView.as_view(),
        name="stock-movements"
    ),


    path(
        "stock-movements/create/",
        MouvementStockCreateView.as_view(),
        name="stock-movement-create"
    ),

]