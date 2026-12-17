"""Prepare les moyens de paiement de la premiere installation locale."""

import os
import sys

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")

import django

django.setup()

from sales.models import ModePaiement
from accounts.models import User


MODES_PAR_DEFAUT = ["Espèces", "Mobile Money", "Carte"]


if not ModePaiement.objects.exists():
    for nom in MODES_PAR_DEFAUT:
        ModePaiement.objects.create(nom=nom, actif=True)
    print("Moyens de paiement de base ajoutes.")
else:
    noms_existants = set(ModePaiement.objects.values_list("nom", flat=True))
    modes_manquants = set(MODES_PAR_DEFAUT) - noms_existants
    if modes_manquants:
        print(
            "Attention : certains moyens de paiement par defaut sont absents : "
            + ", ".join(sorted(modes_manquants))
        )
    else:
        print("Les moyens de paiement sont deja configures.")

if User.objects.filter(username="gerante_demo").exists():
    print(
        "Cette base contient le compte et les donnees de demonstration. "
        "Ne la distribuez pas au client. Recommencez l'installation sans "
        "copier core/db.sqlite3."
    )
    sys.exit(20)

if not User.objects.exists():
    print("Aucun compte de connexion : un premier compte doit etre cree.")
    sys.exit(10)
