from django.contrib import admin

from .models import Facture


@admin.register(Facture)
class FactureAdmin(admin.ModelAdmin):

    list_display = (
        "numero",
        "vente",
        "client",
        "total",
        "montant_paye",
        "reste",
        "statut",
        "created_at",
    )

    list_filter = (
        "statut",
        "created_at",
    )

    search_fields = (
        "numero",
        "client__nom",
        "vente__numero",
    )

    readonly_fields = (
        "numero",
        "reste",
        "created_at",
        "updated_at",
    )