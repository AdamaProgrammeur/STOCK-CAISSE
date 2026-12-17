from datetime import timedelta

from django.db.models import (
    Sum,
    Count,
    F,
    DecimalField,
    ExpressionWrapper,
)
from django.utils import timezone

from sales.models import Vente, LigneVente
from products.models import Produit
from purchases.models import Achat


# =====================================================
# VENTES VALIDES
# =====================================================

def ventes_valides():
    return Vente.objects.filter(
        statut="VALIDEE"
    )


# =====================================================
# CHIFFRE D'AFFAIRES
# =====================================================

def chiffre_affaire_total():

    result = ventes_valides().aggregate(
        total=Sum("montant_total")
    )

    return result["total"] or 0


def chiffre_affaire_jour():

    aujourd_hui = timezone.localdate()

    result = ventes_valides().filter(
        created_at__date=aujourd_hui
    ).aggregate(
        total=Sum("montant_total")
    )

    return result["total"] or 0


# =====================================================
# VENTES
# =====================================================

def nombre_ventes():

    return ventes_valides().count()


def ventes_du_jour():

    aujourd_hui = timezone.localdate()

    return ventes_valides().filter(
        created_at__date=aujourd_hui
    ).count()


def ventes_annulees():

    return Vente.objects.filter(
        statut="ANNULEE"
    ).count()


# =====================================================
# PANIER MOYEN
# =====================================================

def panier_moyen():

    ventes = nombre_ventes()

    if ventes == 0:
        return 0

    return (
        chiffre_affaire_total()
        / ventes
    )


# =====================================================
# ACHATS
# =====================================================

def total_achats():

    result = Achat.objects.aggregate(
        total=Sum("montant_total")
    )

    return result["total"] or 0


# =====================================================
# COÛT DES PRODUITS VENDUS
# =====================================================

def cout_produits_vendus():

    result = LigneVente.objects.filter(
        vente__statut="VALIDEE"
    ).aggregate(
        total=Sum(
            ExpressionWrapper(
                F("quantite") * F("produit__prix_achat"),
                output_field=DecimalField(
                    max_digits=15,
                    decimal_places=2
                )
            )
        )
    )

    return result["total"] or 0


# =====================================================
# BÉNÉFICE BRUT
# =====================================================

def benefice():

    ca = chiffre_affaire_total()

    cout = cout_produits_vendus()

    return ca - cout


# =====================================================
# MARGE BRUTE
# =====================================================

def marge():

    ca = chiffre_affaire_total()

    if not ca:
        return 0

    benefice_brut = benefice()

    return (
        benefice_brut / ca
    ) * 100


# =====================================================
# STOCK FAIBLE
# =====================================================

def stock_faible():

    return Produit.objects.filter(
        actif=True,
        stock__quantite__lte=F("stock_minimum")
    ).select_related(
        "stock"
    ).order_by(
        "stock__quantite"
    )


def produits_stock_faible():

    produits = stock_faible()

    return [
        {
            "id": produit.id,
            "nom": produit.nom,
            "stock": produit.stock.quantite,
            "seuil": produit.stock_minimum,
        }
        for produit in produits
    ]


# =====================================================
# VALEUR DU STOCK
# =====================================================

def valeur_stock():

    result = Produit.objects.aggregate(
        total=Sum(
            ExpressionWrapper(
                F("stock__quantite") * F("prix_achat"),
                output_field=DecimalField(
                    max_digits=15,
                    decimal_places=2
                )
            )
        )
    )

    return result["total"] or 0


# =====================================================
# PRODUITS POPULAIRES
# =====================================================

def produits_populaires():

    return list(
        LigneVente.objects
        .filter(
            vente__statut="VALIDEE"
        )
        .values(
            "produit__nom"
        )
        .annotate(
            total=Sum("quantite")
        )
        .order_by("-total")[:10]
    )


# =====================================================
# VENTES DES 7 DERNIERS JOURS
# =====================================================

def ventes_sept_jours():

    aujourd_hui = timezone.localdate()

    date_debut = aujourd_hui - timedelta(days=6)

    resultats = []

    for i in range(7):

        date = date_debut + timedelta(days=i)

        data = ventes_valides().filter(
            created_at__date=date
        ).aggregate(
            ca=Sum("montant_total"),
            nombre=Count("id")
        )

        resultats.append(
            {
                "date": date.strftime("%d/%m"),
                "ca": float(
                    data["ca"] or 0
                ),
                "nombre": data["nombre"] or 0,
            }
        )

    return resultats


# =====================================================
# VENTES PAR MODE DE PAIEMENT
# =====================================================

def ventes_par_mode_paiement():

    return list(
        ventes_valides()
        .values(
            "mode_paiement__nom"
        )
        .annotate(
            montant=Sum("montant_total"),
            nombre=Count("id")
        )
        .order_by("-montant")
    )


# =====================================================
# RAPPORT COMPLET
# =====================================================

def rapport_complet():

    return {

        # -----------------------------
        # CHIFFRE D'AFFAIRES
        # -----------------------------

        "chiffre_affaire":
            chiffre_affaire_total(),

        # -----------------------------
        # VENTES
        # -----------------------------

        "nombre_ventes":
            nombre_ventes(),

        "ventes_du_jour":
            ventes_du_jour(),

        "ventes_annulees":
            ventes_annulees(),

        # -----------------------------
        # PANIER
        # -----------------------------

        "panier_moyen":
            panier_moyen(),

        # -----------------------------
        # ACHATS
        # -----------------------------

        "total_achats":
            total_achats(),

        # -----------------------------
        # RENTABILITÉ
        # -----------------------------

        "cout_produits_vendus":
            cout_produits_vendus(),

        "benefice":
            benefice(),

        "marge":
            marge(),

        # -----------------------------
        # CA DU JOUR
        # -----------------------------

        "chiffre_affaire_jour":
            chiffre_affaire_jour(),

        # -----------------------------
        # STOCK
        # -----------------------------

        "valeur_stock":
            valeur_stock(),

        "stock_faible":
            stock_faible().count(),

        "stocks_faibles":
            produits_stock_faible(),

        # -----------------------------
        # PRODUITS
        # -----------------------------

        "produits_populaires":
            produits_populaires(),

        # -----------------------------
        # GRAPHIQUE
        # -----------------------------

        "ventes_sept_jours":
            ventes_sept_jours(),

        # -----------------------------
        # PAIEMENTS
        # -----------------------------

        "modes_paiement":
            ventes_par_mode_paiement(),
    }
