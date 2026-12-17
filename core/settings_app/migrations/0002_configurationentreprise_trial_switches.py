from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("settings_app", "0001_initial")]

    operations = [
        migrations.AddField(
            model_name="configurationentreprise",
            name="essai_trois_jours",
            field=models.BooleanField(
                default=False,
                help_text="À cocher avec l’option de blocage pour démarrer l’essai lors de la prochaine ouverture.",
                verbose_name="Activer l’essai de 3 jours",
            ),
        ),
        migrations.AddField(
            model_name="configurationentreprise",
            name="blocage_apres_essai",
            field=models.BooleanField(
                default=False,
                help_text="Décochez les deux options après paiement pour rendre l’accès permanent.",
                verbose_name="Bloquer après les 3 jours",
            ),
        ),
    ]
