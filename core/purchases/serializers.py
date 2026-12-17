from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import Fournisseur, Achat, LigneAchat
from stocks.models import Stock, MouvementStock


def appliquer_reception_stock(
    achat, lignes_avant, lignes_apres, utilisateur, recu_avant, recu_apres
):
    """Applique au stock la différence entre l'ancien et le nouvel achat reçu."""
    avant = {}
    apres = {}
    for produit, quantite in lignes_avant:
        avant[produit.pk] = avant.get(produit.pk, 0) + quantite
    for produit, quantite in lignes_apres:
        apres[produit.pk] = apres.get(produit.pk, 0) + quantite

    produits = {
        produit.pk: produit
        for produit, _ in [*lignes_avant, *lignes_apres]
    }
    for produit_id in produits:
        delta = (apres.get(produit_id, 0) if recu_apres else 0) - (
            avant.get(produit_id, 0) if recu_avant else 0
        )
        if not delta:
            continue

        stock, _ = Stock.objects.get_or_create(
            produit_id=produit_id,
            defaults={"quantite": 0},
        )
        stock = Stock.objects.select_for_update().get(pk=stock.pk)
        if stock.quantite + delta < 0:
            raise serializers.ValidationError({
                "statut": (
                    f"Impossible d'annuler cet achat : le stock de "
                    f"{produits[produit_id]} a déjà été vendu ou utilisé."
                )
            })

        stock.quantite += delta
        stock.save(update_fields=["quantite", "updated_at"])
        MouvementStock.objects.create(
            produit_id=produit_id,
            type_mouvement=(MouvementStock.ENTREE if delta > 0 else MouvementStock.SORTIE),
            quantite=abs(delta),
            motif=(
                f"Réception achat {achat.numero}"
                if delta > 0
                else f"Annulation ou correction achat {achat.numero}"
            ),
            utilisateur=utilisateur,
        )


# ============================================================
# FOURNISSEUR
# ============================================================

class FournisseurSerializer(serializers.ModelSerializer):

    class Meta:
        model = Fournisseur

        fields = [
            "id",
            "nom",
            "telephone",
            "adresse",
            "email",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]


# ============================================================
# LIGNE ACHAT
# ============================================================

class LigneAchatSerializer(serializers.ModelSerializer):

    produit_nom = serializers.CharField(
        source="produit.nom",
        read_only=True
    )

    sous_total = serializers.DecimalField(
        max_digits=12,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = LigneAchat

        fields = [
            "id",
            "produit",
            "produit_nom",
            "quantite",
            "prix_achat",
            "sous_total",
        ]

        read_only_fields = [
            "id",
            "produit_nom",
            "sous_total",
        ]

    def validate_quantite(self, value):

        if value <= 0:
            raise serializers.ValidationError(
                "La quantité doit être supérieure à 0."
            )

        return value

    def validate_prix_achat(self, value):

        if value < 0:
            raise serializers.ValidationError(
                "Le prix d'achat ne peut pas être négatif."
            )

        return value


# ============================================================
# ACHAT
# ============================================================

class AchatSerializer(serializers.ModelSerializer):

    fournisseur_nom = serializers.CharField(
        source="fournisseur.nom",
        read_only=True
    )

    utilisateur_nom = serializers.CharField(
        source="utilisateur.username",
        read_only=True
    )

    lignes = LigneAchatSerializer(
        many=True
    )

    class Meta:
        model = Achat

        fields = [
            "id",
            "numero",
            "fournisseur",
            "fournisseur_nom",
            "date_achat",
            "montant_total",
            "statut",
            "utilisateur",
            "utilisateur_nom",
            "lignes",
        ]

        read_only_fields = [
            "id",
            "date_achat",
            "montant_total",
            "utilisateur",
            "utilisateur_nom",
        ]

    # ========================================================
    # VALIDATION
    # ========================================================

    def validate_lignes(self, lignes):

        if not lignes:
            raise serializers.ValidationError(
                "Un achat doit contenir au moins une ligne."
            )

        return lignes

    # ========================================================
    # CALCUL TOTAL
    # ========================================================

    def calculer_total(self, lignes):

        total = Decimal("0.00")

        for ligne in lignes:

            quantite = Decimal(
                str(ligne["quantite"])
            )

            prix = Decimal(
                str(ligne["prix_achat"])
            )

            total += quantite * prix

        return total

    # ========================================================
    # CREATION
    # ========================================================

    @transaction.atomic
    def create(self, validated_data):

        lignes_data = validated_data.pop(
            "lignes",
            []
        )

        # utilisateur injecté depuis la vue
        utilisateur = validated_data.pop(
            "utilisateur",
            None
        )

        total = self.calculer_total(
            lignes_data
        )

        achat = Achat.objects.create(
            **validated_data,
            montant_total=total,
            utilisateur=utilisateur
        )

        for ligne_data in lignes_data:

            LigneAchat.objects.create(
                achat=achat,
                **ligne_data
            )

        achat._stock_recu_avant = False
        appliquer_reception_stock(
            achat,
            [],
            [(ligne["produit"], ligne["quantite"]) for ligne in lignes_data],
            utilisateur,
            recu_avant=False,
            recu_apres=achat.statut == "RECU",
        )

        return achat

    # ========================================================
    # MODIFICATION
    # ========================================================

    @transaction.atomic
    def update(
        self,
        instance,
        validated_data
    ):

        instance = Achat.objects.select_for_update().get(pk=instance.pk)

        lignes_data = validated_data.pop(
            "lignes",
            None
        )

        statut_precedent = instance.statut
        lignes_existantes = list(
            instance.lignes.select_related("produit").all()
        )

        # ----------------------------------------------------
        # Modifier les informations principales
        # ----------------------------------------------------

        for attr, value in validated_data.items():

            setattr(
                instance,
                attr,
                value
            )

        # ----------------------------------------------------
        # Modifier les lignes
        # ----------------------------------------------------

        if lignes_data is not None:

            # Supprimer les anciennes lignes
            instance.lignes.all().delete()

            # Recréer les nouvelles lignes
            for ligne_data in lignes_data:

                LigneAchat.objects.create(
                    achat=instance,
                    **ligne_data
                )

            # Recalcul du total
            total = self.calculer_total(
                lignes_data
            )

            instance.montant_total = total

        lignes_finales = (
            [(ligne["produit"], ligne["quantite"]) for ligne in lignes_data]
            if lignes_data is not None
            else [(ligne.produit, ligne.quantite) for ligne in lignes_existantes]
        )
        appliquer_reception_stock(
            instance,
            [(ligne.produit, ligne.quantite) for ligne in lignes_existantes],
            lignes_finales,
            self.context.get("request").user if self.context.get("request") else None,
            recu_avant=statut_precedent == "RECU",
            recu_apres=instance.statut == "RECU",
        )

        # ----------------------------------------------------
        # Sauvegarder
        # ----------------------------------------------------

        instance.save()

        return instance
