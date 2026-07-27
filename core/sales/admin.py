from django.contrib import admin

from .models import (
    ModePaiement,
    Vente,
    LigneVente
)

@admin.register(ModePaiement)
class ModePaiementAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "nom",
        "actif",
        "created_at",
    )


    list_filter = (
        "actif",
    )


    search_fields = (
        "nom",
    )

@admin.register(Vente)
class VenteAdmin(admin.ModelAdmin):

    list_display = (
        "numero",
        "caissier",
        "mode_paiement",
        "montant_total",
        "statut",
        "created_at",
    )


    list_filter = (
        "statut",
        "mode_paiement",
        "created_at",
    )


    search_fields = (
        "numero",
        "caissier__username",
    )


    readonly_fields = (
        "created_at",
    )

@admin.register(LigneVente)
class LigneVenteAdmin(admin.ModelAdmin):

    list_display = (
        "vente",
        "produit",
        "quantite",
        "prix_unitaire",
        "sous_total",
    )


    search_fields = (
        "produit__nom",
        "vente__numero",
    )