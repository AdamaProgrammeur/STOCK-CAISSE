from datetime import timedelta

from django.http import HttpResponse, JsonResponse
from django.utils import timezone

from licensing.models import LicenseState
from settings_app.models import ConfigurationEntreprise


TRIAL_DURATION = timedelta(days=3)


class LicenseMiddleware:
    """Apply the salon's two admin switches as a three-day trial."""

    exempt_prefixes = ("/admin/", "/static/", "/media/", "/favicon.ico")

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.path.startswith(self.exempt_prefixes):
            return self.get_response(request)

        salon = ConfigurationEntreprise.objects.order_by("pk").first()
        # No salon or both switches off means permanent access.
        if salon is None or (not salon.essai_trois_jours and not salon.blocage_apres_essai):
            request.trial_notice = None
            return self.get_response(request)

        # The two switches are a deliberate pair. A partial selection is a setup error.
        if salon.essai_trois_jours != salon.blocage_apres_essai:
            return self._blocked(request, "Les deux options d’essai doivent être cochées ensemble.")

        state, _ = LicenseState.objects.get_or_create(pk=1)
        now = timezone.now()
        if state.salon_trial_started_at is None:
            state.salon_trial_started_at = now
            state.save(update_fields=["salon_trial_started_at"])

        if now >= state.salon_trial_started_at + TRIAL_DURATION:
            return self._blocked(request, "La période d’essai de 3 jours est terminée.")

        request.trial_notice = {
            "started_at": state.salon_trial_started_at.isoformat(),
            "expires_at": (state.salon_trial_started_at + TRIAL_DURATION).isoformat(),
        }

        return self.get_response(request)

    @staticmethod
    def _blocked(request, message):
        if request.path.startswith("/api/"):
            return JsonResponse({"detail": message, "code": "trial_expired"}, status=403)
        return HttpResponse(message, status=403, content_type="text/plain; charset=utf-8")
