from django.urls import path

from .views import (
    CategorieListCreateView,
    CategorieDetailView,
    ProduitListCreateView,
    ProduitDetailView,
    ProduitCaisseView,
)

urlpatterns = [

    # =====================
    # CATEGORIES
    # =====================

    path(
        "categories/",
        CategorieListCreateView.as_view(),
        name="categories"
    ),


    path(
        "categories/<int:pk>/",
        CategorieDetailView.as_view(),
        name="categorie-detail"
    ),



    # =====================
    # PRODUITS
    # =====================

    path(
        "products/",
        ProduitListCreateView.as_view(),
        name="products"
    ),
    

    path(
        "products/<int:pk>/",
        ProduitDetailView.as_view(),
        name="product-detail"
    ),



    # =====================
    # CAISSE
    # =====================

    path(
        "products/caisse/",
        ProduitCaisseView.as_view(),
        name="products-caisse"
    ),

]