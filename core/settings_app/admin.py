from django.contrib import admin

from .models import *


@admin.register(ConfigurationEntreprise)
class ConfigurationEntrepriseAdmin(admin.ModelAdmin):
    list_display = (
        "nom_entreprise",
        "essai_trois_jours",
        "blocage_apres_essai",
    )
    list_editable = ("essai_trois_jours", "blocage_apres_essai")


admin.site.register(
    ConfigurationImprimante
)
