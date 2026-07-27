from django.contrib import admin

from .models import Categorie, Produit

@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "nom",
        "created_at",
        "updated_at",
    )

    search_fields = (
        "nom",
    )


@admin.register(Produit)
class ProduitAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "nom",
        "code_barre",
        "categorie",
        "prix_achat",
        "prix_vente",
        "unite",
        "actif",
    )


    list_filter = (
        "categorie",
        "unite",
        "actif",
    )


    search_fields = (
        "nom",
        "code_barre",
    )