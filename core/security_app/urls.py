from django.urls import path

from .views import (
    BackupDatabaseView,
    JournalActionListView,
    SauvegardeListView,
    SauvegardeDetailView,
    SauvegardeDownloadView,
    SauvegardePDFView,
)


urlpatterns = [

    # =====================================================
    # JOURNAL DE SÉCURITÉ
    # =====================================================

    path(
        "logs/",
        JournalActionListView.as_view(),
        name="security-logs"
    ),

    # =====================================================
    # LISTE DES SAUVEGARDES
    # =====================================================

    path(
        "backups/",
        SauvegardeListView.as_view(),
        name="security-backups"
    ),

    # =====================================================
    # CRÉER UNE SAUVEGARDE
    # =====================================================

    path(
        "backup/",
        BackupDatabaseView.as_view(),
        name="create-backup"
    ),

    # =====================================================
    # DÉTAIL D'UNE SAUVEGARDE
    # =====================================================

    path(
        "backups/<int:pk>/",
        SauvegardeDetailView.as_view(),
        name="backup-detail"
    ),

    # =====================================================
    # TÉLÉCHARGER LA SAUVEGARDE
    # =====================================================

    path(
        "backups/<int:pk>/download/",
        SauvegardeDownloadView.as_view(),
        name="backup-download"
    ),

    # =====================================================
    # RAPPORT PDF LISIBILE
    # =====================================================

    path(
        "backups/<int:pk>/pdf/",
        SauvegardePDFView.as_view(),
        name="backup-pdf"
    ),

] 