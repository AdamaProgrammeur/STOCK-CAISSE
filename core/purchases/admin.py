from django.contrib import admin

from .models import Fournisseur, Achat, LigneAchat


# =====================================================
# FOURNISSEUR
# =====================================================

@admin.register(Fournisseur)
class FournisseurAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "nom",
        "telephone",
        "email",
        "adresse",
        "created_at",
        "updated_at",
    )

    search_fields = (
        "nom",
        "telephone",
        "email",
    )

    ordering = (
        "-created_at",
    )


# =====================================================
# ACHAT
# =====================================================

@admin.register(Achat)
class AchatAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "numero",
        "fournisseur",
        "montant_total",
        "statut",
        "date_achat",
        "utilisateur",
    )

    list_filter = (
        "statut",
        "date_achat",
    )

    search_fields = (
        "numero",
        "fournisseur__nom",
    )

    ordering = (
        "-date_achat",
    )


# =====================================================
# LIGNE ACHAT
# =====================================================

@admin.register(LigneAchat)
class LigneAchatAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "achat",
        "produit",
        "quantite",
        "prix_achat",
        "sous_total",
    )

    search_fields = (
        "achat__numero",
        "produit__nom",
    )