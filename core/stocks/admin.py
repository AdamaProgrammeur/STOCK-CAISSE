from django.contrib import admin

from .models import (
    Stock,
    MouvementStock
)

@admin.register(Stock)
class StockAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "produit",
        "quantite",
        "updated_at",
    )


    search_fields = (
        "produit__nom",
        "produit__code_barre",
    )


    list_filter = (
        "updated_at",
    )

@admin.register(MouvementStock)
class MouvementStockAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "produit",
        "type_mouvement",
        "quantite",
        "utilisateur",
        "created_at",
    )


    list_filter = (
        "type_mouvement",
        "created_at",
    )


    search_fields = (
        "produit__nom",
        "motif",
    )