from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("licensing", "0002_salon_trial_started_at")]

    operations = [
        migrations.RemoveField(model_name="licensestate", name="trial_started_at"),
        migrations.RemoveField(model_name="licensestate", name="last_seen_at"),
        migrations.RemoveField(model_name="licensestate", name="clock_rollback_detected"),
        migrations.RemoveField(model_name="licensestate", name="activation_code"),
        migrations.RemoveField(model_name="licensestate", name="activated_at"),
    ]
