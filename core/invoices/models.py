from django.db import models
from django.conf import settings


class ParametreFacture(models.Model):

    nom_entreprise = models.CharField(
        max_length=150
    )

    logo = models.ImageField(
        upload_to="factures/logos/",
        null=True,
        blank=True
    )

    adresse = models.CharField(
        max_length=255,
        blank=True
    )

    telephone = models.CharField(
        max_length=30,
        blank=True
    )

    nif = models.CharField(
        max_length=100,
        blank=True
    )

    pied_page = models.TextField(
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.nom_entreprise


class Facture(models.Model):

    STATUT_CHOICES = [
        ("PAYEE", "Payée"),
        ("IMPAYEE", "Impayée"),
        ("PARTIELLE", "Partiellement payée"),
        ("ANNULEE", "Annulée"),
    ]

    numero = models.CharField(
        max_length=50,
        unique=True,
        editable=False
    )

    vente = models.OneToOneField(
        "sales.Vente",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="facture"
    )

    client = models.ForeignKey(
        "customers.Client",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="factures"
    )

    sous_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    remise = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    montant_paye = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    reste = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    statut = models.CharField(
        max_length=20,
        choices=STATUT_CHOICES,
        default="PAYEE"
    )

    utilisateur = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="factures_creees"
    )

    notes = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.numero

    def save(self, *args, **kwargs):

        # ==============================
        # NUMÉRO FACTURE
        # ==============================

        if not self.numero:

            dernier = (
                Facture.objects
                .order_by("-id")
                .first()
            )

            prochain_numero = (
                dernier.id + 1
                if dernier
                else 1
            )

            self.numero = (
                f"FAC-{prochain_numero:05d}"
            )

        # ==============================
        # CALCUL DU RESTE
        # ==============================

        self.reste = max(
            self.total - self.montant_paye,
            0
        )

        # ==============================
        # STATUT AUTOMATIQUE
        # ==============================

        if self.statut != "ANNULEE":

            if self.montant_paye >= self.total:

                self.statut = "PAYEE"

            elif self.montant_paye > 0:

                self.statut = "PARTIELLE"

            else:

                self.statut = "IMPAYEE"

        super().save(*args, **kwargs)