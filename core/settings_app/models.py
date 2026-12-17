from django.db import models


# =========================================================
# CONFIGURATION ENTREPRISE
# =========================================================

class ConfigurationEntreprise(models.Model):

    nom_entreprise = models.CharField(
        max_length=150,
        verbose_name="Nom de l'entreprise"
    )

    logo = models.ImageField(
        upload_to="logos/",
        blank=True,
        null=True,
        verbose_name="Logo"
    )

    adresse = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="Adresse"
    )

    telephone = models.CharField(
        max_length=30,
        blank=True,
        null=True,
        verbose_name="Téléphone"
    )

    email = models.EmailField(
        blank=True,
        null=True,
        verbose_name="Email"
    )

    nif = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        verbose_name="NIF"
    )

    devise = models.CharField(
        max_length=10,
        default="FCFA",
        verbose_name="Devise"
    )

    taux_tva = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0,
        verbose_name="Taux TVA"
    )

    message_ticket = models.TextField(
        blank=True,
        null=True,
        verbose_name="Message du ticket"
    )

    essai_trois_jours = models.BooleanField(
        default=False,
        verbose_name="Activer l’essai de 3 jours",
        help_text="À cocher avec l’option de blocage pour démarrer l’essai lors de la prochaine ouverture.",
    )

    blocage_apres_essai = models.BooleanField(
        default=False,
        verbose_name="Bloquer après les 3 jours",
        help_text="Décochez les deux options après paiement pour rendre l’accès permanent.",
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        verbose_name = "Configuration entreprise"
        verbose_name_plural = "Configuration entreprise"

    def __str__(self):
        return self.nom_entreprise


# =========================================================
# CONFIGURATION IMPRIMANTE
# =========================================================

class ConfigurationImprimante(models.Model):

    TYPE_CHOICES = [
        ("THERMIQUE", "Imprimante ticket"),
        ("A4", "Imprimante A4"),
    ]

    type_imprimante = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES
    )

    nom_imprimante = models.CharField(
        max_length=100
    )

    largeur_ticket = models.IntegerField(
        default=80
    )

    active = models.BooleanField(
        default=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return self.nom_imprimante
