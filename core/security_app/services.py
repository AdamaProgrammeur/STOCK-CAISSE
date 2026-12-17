import os
import shutil

from django.conf import settings

from .models import Sauvegarde


def backup_database(user=None):

    database = settings.DATABASES["default"]

    database_path = database["NAME"]

    if not os.path.exists(database_path):
        raise FileNotFoundError(
            "La base de données est introuvable."
        )

    backup_directory = os.path.join(
        settings.BASE_DIR,
        "backups",
    )

    os.makedirs(
        backup_directory,
        exist_ok=True,
    )

    filename = (
        f"backup_"
        f"{__import__('datetime').datetime.now().strftime('%Y%m%d_%H%M%S')}"
        f".sqlite3"
    )

    backup_path = os.path.join(
        backup_directory,
        filename,
    )

    shutil.copy2(
        database_path,
        backup_path,
    )

    taille = os.path.getsize(
        backup_path
    )

    sauvegarde = Sauvegarde.objects.create(
        nom_fichier=filename,
        chemin=backup_path,
        taille=taille,
        utilisateur=user,
    )

    return sauvegarde