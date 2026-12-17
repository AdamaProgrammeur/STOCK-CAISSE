from io import BytesIO
from pathlib import Path

from django.http import FileResponse
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import (
    getSampleStyleSheet,
    ParagraphStyle,
)
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

from .models import JournalAction, Sauvegarde
from .serializers import (
    JournalActionSerializer,
    SauvegardeSerializer,
)
from .permissions import IsAdmin
from .services import backup_database


# =========================================================
# CRÉER UNE SAUVEGARDE
# =========================================================

class BackupDatabaseView(APIView):

    permission_classes = [IsAdmin]

    def post(self, request):

        try:

            fichier = backup_database()

            return Response(
                {
                    "message": "Sauvegarde créée avec succès.",
                    "fichier": fichier,
                },
                status=status.HTTP_201_CREATED
            )

        except Exception as e:

            return Response(
                {
                    "error": str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =========================================================
# JOURNAL DES ACTIONS
# =========================================================

class JournalActionListView(generics.ListAPIView):

    queryset = JournalAction.objects.all().order_by("-id")

    serializer_class = JournalActionSerializer

    permission_classes = [IsAdmin]


# =========================================================
# LISTE DES SAUVEGARDES
# =========================================================

class SauvegardeListView(generics.ListAPIView):

    queryset = Sauvegarde.objects.all().order_by("-id")

    serializer_class = SauvegardeSerializer

    permission_classes = [IsAdmin]


# =========================================================
# DÉTAIL D'UNE SAUVEGARDE
# =========================================================

class SauvegardeDetailView(generics.RetrieveAPIView):

    queryset = Sauvegarde.objects.all()

    serializer_class = SauvegardeSerializer

    permission_classes = [IsAdmin]


# =========================================================
# TÉLÉCHARGER LE FICHIER DE SAUVEGARDE
# =========================================================

class SauvegardeDownloadView(APIView):

    permission_classes = [IsAdmin]

    def get(self, request, pk):

        sauvegarde = get_object_or_404(
            Sauvegarde,
            pk=pk
        )

        chemin = Path(
            sauvegarde.chemin
        )

        if not chemin.exists():

            return Response(
                {
                    "error":
                        "Le fichier de sauvegarde "
                        "n'existe plus sur le serveur."
                },
                status=status.HTTP_404_NOT_FOUND
            )

        return FileResponse(
            open(chemin, "rb"),
            as_attachment=True,
            filename=sauvegarde.nom_fichier,
            content_type="application/octet-stream"
        )


# =========================================================
# RAPPORT PDF DE LA SAUVEGARDE
# =========================================================

class SauvegardePDFView(APIView):

    permission_classes = [IsAdmin]

    def get(self, request, pk):

        # -------------------------------------------------
        # RÉCUPÉRER LA SAUVEGARDE
        # -------------------------------------------------

        sauvegarde = get_object_or_404(
            Sauvegarde,
            pk=pk
        )

        # -------------------------------------------------
        # BUFFER PDF
        # -------------------------------------------------

        buffer = BytesIO()

        # -------------------------------------------------
        # DOCUMENT
        # -------------------------------------------------

        document = SimpleDocTemplate(
            buffer,
            pagesize=A4,

            rightMargin=18 * mm,
            leftMargin=18 * mm,
            topMargin=18 * mm,
            bottomMargin=18 * mm,
        )

        # -------------------------------------------------
        # STYLES
        # -------------------------------------------------

        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            "StockProTitle",

            parent=styles["Title"],

            fontName="Helvetica-Bold",

            fontSize=20,

            leading=24,

            alignment=TA_CENTER,

            spaceAfter=8,
        )

        subtitle_style = ParagraphStyle(
            "StockProSubtitle",

            parent=styles["Normal"],

            fontName="Helvetica",

            fontSize=9,

            leading=13,

            alignment=TA_CENTER,

            textColor=colors.HexColor("#6b7280"),

            spaceAfter=20,
        )

        section_style = ParagraphStyle(
            "StockProSection",

            parent=styles["Heading2"],

            fontName="Helvetica-Bold",

            fontSize=13,

            leading=17,

            spaceBefore=10,

            spaceAfter=8,
        )

        normal_style = ParagraphStyle(
            "StockProNormal",

            parent=styles["Normal"],

            fontName="Helvetica",

            fontSize=9,

            leading=13,
        )

        small_style = ParagraphStyle(
            "StockProSmall",

            parent=styles["Normal"],

            fontName="Helvetica",

            fontSize=8,

            leading=11,

            textColor=colors.HexColor("#6b7280"),
        )

        # -------------------------------------------------
        # CONTENU
        # -------------------------------------------------

        story = []

        # -------------------------------------------------
        # TITRE
        # -------------------------------------------------

        story.append(
            Paragraph(
                "STOCKPRO CAISSE",
                title_style
            )
        )

        story.append(
            Paragraph(
                "Rapport de sauvegarde et de sécurité",
                subtitle_style
            )
        )

        # -------------------------------------------------
        # INFORMATIONS
        # -------------------------------------------------

        story.append(
            Paragraph(
                "Informations de la sauvegarde",
                section_style
            )
        )

        nom = (
            sauvegarde.nom_fichier
            or "Sauvegarde"
        )

        date_creation = (
            sauvegarde.created_at
        )

        taille = (
            sauvegarde.taille or 0
        )

        # -------------------------------------------------
        # DATE
        # -------------------------------------------------

        if date_creation:

            date_text = (
                date_creation.strftime(
                    "%d/%m/%Y à %H:%M"
                )
            )

        else:

            date_text = "—"

        # -------------------------------------------------
        # TAILLE
        # -------------------------------------------------

        if taille < 1024:

            taille_text = (
                f"{taille} octets"
            )

        elif taille < 1024 * 1024:

            taille_text = (
                f"{taille / 1024:.1f} Ko"
            )

        elif taille < 1024 * 1024 * 1024:

            taille_text = (
                f"{taille / (1024 * 1024):.2f} Mo"
            )

        else:

            taille_text = (
                f"{taille / (1024 * 1024 * 1024):.2f} Go"
            )

        # -------------------------------------------------
        # TABLEAU INFORMATIONS
        # -------------------------------------------------

        donnees = [

            [
                Paragraph(
                    "<b>Nom du fichier</b>",
                    normal_style
                ),

                Paragraph(
                    str(nom),
                    normal_style
                ),
            ],

            [
                Paragraph(
                    "<b>Date de création</b>",
                    normal_style
                ),

                Paragraph(
                    date_text,
                    normal_style
                ),
            ],

            [
                Paragraph(
                    "<b>Taille</b>",
                    normal_style
                ),

                Paragraph(
                    taille_text,
                    normal_style
                ),
            ],

            [
                Paragraph(
                    "<b>Type</b>",
                    normal_style
                ),

                Paragraph(
                    "Sauvegarde de la base de données",
                    normal_style
                ),
            ],

            [
                Paragraph(
                    "<b>Identifiant</b>",
                    normal_style
                ),

                Paragraph(
                    str(sauvegarde.id),
                    normal_style
                ),
            ],

        ]

        table = Table(
            donnees,

            colWidths=[
                55 * mm,
                110 * mm,
            ]
        )

        table.setStyle(
            TableStyle([

                (
                    "BACKGROUND",
                    (0, 0),
                    (0, -1),
                    colors.HexColor("#f3f4f6")
                ),

                (
                    "GRID",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.HexColor("#d1d5db")
                ),

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "MIDDLE"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    8
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    8
                ),

                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    7
                ),

                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    7
                ),

            ])
        )

        story.append(table)

        story.append(
            Spacer(1, 18)
        )

        # -------------------------------------------------
        # EXPLICATION
        # -------------------------------------------------

        story.append(
            Paragraph(
                "À quoi sert cette sauvegarde ?",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Cette sauvegarde contient une copie des "
                "données utilisées par StockPro Caisse. "
                "Elle permet de conserver les informations "
                "de votre entreprise et de faciliter leur "
                "restauration en cas de problème technique, "
                "d'erreur ou de perte de données.",
                normal_style
            )
        )

        story.append(
            Spacer(1, 10)
        )

        story.append(
            Paragraph(
                "<b>Important :</b> ce document PDF est un "
                "rapport destiné à l'utilisateur. Il ne "
                "contient pas les requêtes SQL ni les détails "
                "techniques de la base de données.",
                normal_style
            )
        )

        story.append(
            Spacer(1, 20)
        )

        # -------------------------------------------------
        # RECOMMANDATION
        # -------------------------------------------------

        story.append(
            Paragraph(
                "Recommandation",
                section_style
            )
        )

        story.append(
            Paragraph(
                "Nous recommandons de conserver régulièrement "
                "plusieurs sauvegardes de votre entreprise "
                "dans un emplacement sécurisé. Une copie "
                "externe permet également de limiter les "
                "risques en cas de panne ou de perte du serveur.",
                normal_style
            )
        )

        story.append(
            Spacer(1, 25)
        )

        # -------------------------------------------------
        # RÉSUMÉ
        # -------------------------------------------------

        story.append(
            Paragraph(
                "Résumé",
                section_style
            )
        )

        resume_data = [

            [
                Paragraph(
                    "<b>Élément</b>",
                    normal_style
                ),

                Paragraph(
                    "<b>Valeur</b>",
                    normal_style
                ),
            ],

            [
                Paragraph(
                    "Sauvegarde",
                    normal_style
                ),

                Paragraph(
                    "Disponible",
                    normal_style
                ),
            ],

            [
                Paragraph(
                    "Format",
                    normal_style
                ),

                Paragraph(
                    "Base de données StockPro Caisse",
                    normal_style
                ),
            ],

            [
                Paragraph(
                    "Protection",
                    normal_style
                ),

                Paragraph(
                    "Accès réservé aux administrateurs",
                    normal_style
                ),
            ],

        ]

        resume_table = Table(
            resume_data,

            colWidths=[
                55 * mm,
                110 * mm,
            ]
        )

        resume_table.setStyle(
            TableStyle([

                (
                    "BACKGROUND",
                    (0, 0),
                    (-1, 0),
                    colors.HexColor("#e5e7eb")
                ),

                (
                    "GRID",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.HexColor("#d1d5db")
                ),

                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "MIDDLE"
                ),

                (
                    "LEFTPADDING",
                    (0, 0),
                    (-1, -1),
                    8
                ),

                (
                    "RIGHTPADDING",
                    (0, 0),
                    (-1, -1),
                    8
                ),

                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    7
                ),

                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    7
                ),

            ])
        )

        story.append(
            resume_table
        )

        story.append(
            Spacer(1, 30)
        )

        # -------------------------------------------------
        # PIED DE PAGE
        # -------------------------------------------------

        story.append(
            Paragraph(
                "StockPro Caisse — Rapport généré automatiquement",
                subtitle_style
            )
        )

        # -------------------------------------------------
        # GÉNÉRER PDF
        # -------------------------------------------------

        document.build(story)

        buffer.seek(0)

        filename = (
            f"rapport_sauvegarde_{sauvegarde.id}.pdf"
        )

        return FileResponse(
            buffer,

            as_attachment=True,

            filename=filename,

            content_type="application/pdf"
        )