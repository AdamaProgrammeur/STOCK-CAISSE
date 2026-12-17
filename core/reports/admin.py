from django.contrib import admin

from .models import ObjectifVente


@admin.register(ObjectifVente)
class ObjectifVenteAdmin(admin.ModelAdmin):

    list_display = (

        "mois",

        "objectif"
    )

    