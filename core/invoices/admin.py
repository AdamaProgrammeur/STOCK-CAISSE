from django.contrib import admin

from .models import (
    Facture,
    ParametreFacture
)

@admin.register(ParametreFacture)
class ParametreFactureAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "nom_entreprise",
        "telephone",
        "nif",
        "created_at",
    )


    search_fields = (
        "nom_entreprise",
        "telephone",
    )

@admin.register(Facture)
class FactureAdmin(admin.ModelAdmin):

    list_display = (
        "numero",
        "vente",
        #"client",
        "montant_total",
        "statut",
        "created_at",
    )


    list_filter = (
        "statut",
        "created_at",
    )


    search_fields = (
        "numero",
        "vente__numero",
        #"client__nom",
    )


    readonly_fields = (
        "created_at",
    )