from django.db import models


class ObjectifVente(models.Model):

    mois = models.DateField()

    objectif = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return str(self.mois)