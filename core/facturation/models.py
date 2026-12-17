from django.db import models
from django.conf import settings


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

    client = models.ForeignKey(
        "products.Client",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="factures"
    )

    vente = models.OneToOneField(
        "sales.Vente",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="facture"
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

        if not self.numero:

            dernier = (
                Facture.objects
                .order_by("-id")
                .first()
            )

            if dernier:

                prochain_numero = dernier.id + 1

            else:

                prochain_numero = 1

            self.numero = (
                f"FAC-{prochain_numero:05d}"
            )

        self.reste = (
            self.total - self.montant_paye
        )

        if self.statut != "ANNULEE":

            if self.montant_paye >= self.total:

                self.statut = "PAYEE"

            elif self.montant_paye > 0:

                self.statut = "PARTIELLE"

            else:

                self.statut = "IMPAYEE"

        super().save(*args, **kwargs)