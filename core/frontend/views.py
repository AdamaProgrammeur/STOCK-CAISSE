from django.shortcuts import render, redirect, get_object_or_404
from django.core.paginator import Paginator
from django.db.models import Q
from django.db.models import Sum, Count
from django.utils import timezone
from django.http import HttpResponse
from products.models import Produit
from invoices.models import Facture
from sales.models import Vente

from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm

from django.shortcuts import render



from reports.services import (
    stock_faible,
)



def login_view(request):
    return render(request, "login.html")


def dashboard_view(request):

    aujourd_hui = timezone.localdate()
    ventes_jour = Vente.objects.filter(
        statut="VALIDEE",
        created_at__date=aujourd_hui,
    )
    ventes_du_jour_stats = ventes_jour.aggregate(
        total=Sum("montant_total"),
        encaisse=Sum("montant_recu"),
        nombre=Count("id"),
    )
    produits_a_commander = stock_faible()[:8]

    context = {
        "active_page": "dashboard",
        "ventes_jour_total": ventes_du_jour_stats["total"] or 0,
        "encaisse_jour": ventes_du_jour_stats["encaisse"] or 0,
        "nombre_ventes_jour": ventes_du_jour_stats["nombre"] or 0,
        "produits_total": Produit.objects.filter(actif=True).count(),
        "stock_faible_count": stock_faible().count(),
        "produits_a_commander": produits_a_commander,
    }

    return render(
        request,
        "dashboard.html",
        context
    )


def pos_view(request):
    # simple placeholder removed in favor of the POS view defined later
    # (keeps the more featureful implementation that passes `produits`).
    return redirect("pos")


def produits_view(request):
    return render(
        request,
        "produits.html",
        {
            "active_page": "produits"
        }
    )


def categories_view(request):
    return render(
        request,
        "categories.html",
        {
            "active_page": "categories",
        }
    )


def stock_view(request):
    return render(
        request,
        "stock.html",
        {
            "active_page": "stock"
        }
    )




def facture_detail_view(request, pk):

    facture = get_object_or_404(
        Facture.objects.select_related(
            "client",
            "vente",
            "utilisateur",
        ).prefetch_related(
            "vente__lignes__produit"
        ),
        pk=pk
    )

    return render(
        request,
        "facture_detail.html",
        {
            "facture": facture,
            "active_page": "factures",
        }
    )


def facture_pdf(request, pk):

    facture = get_object_or_404(
        Facture.objects.select_related(
            "client",
            "vente",
            "vente__mode_paiement",
            "vente__caissier",
            "utilisateur",
        ).prefetch_related(
            "vente__lignes__produit"
        ),
        pk=pk
    )

    response = HttpResponse(
        content_type="application/pdf"
    )

    response["Content-Disposition"] = (
        f'attachment; filename="facture_{facture.numero}.pdf"'
    )

    pdf = canvas.Canvas(
        response,
        pagesize=A4
    )

    largeur, hauteur = A4

    # =========================
    # TITRE
    # =========================

    y = hauteur - 25 * mm

    pdf.setFont("Helvetica-Bold", 18)

    pdf.drawString(
        20 * mm,
        y,
        "FACTURE"
    )

    y -= 10 * mm

    pdf.setFont("Helvetica", 10)

    pdf.drawString(
        20 * mm,
        y,
        f"N° : {facture.numero}"
    )

    pdf.drawRightString(
        largeur - 20 * mm,
        y,
        facture.created_at.strftime("%d/%m/%Y %H:%M")
    )

    # =========================
    # CLIENT
    # =========================

    y -= 15 * mm

    pdf.setFont("Helvetica-Bold", 11)

    pdf.drawString(
        20 * mm,
        y,
        "Client"
    )

    y -= 6 * mm

    pdf.setFont("Helvetica", 10)

    if facture.client:
        client = str(facture.client)
    else:
        client = "Client de passage"

    pdf.drawString(
        20 * mm,
        y,
        client
    )

    # =========================
    # VENTE
    # =========================

    y -= 12 * mm

    if facture.vente:

        pdf.setFont("Helvetica-Bold", 10)

        pdf.drawString(
            20 * mm,
            y,
            f"Vente : {facture.vente.numero}"
        )

        if facture.vente.mode_paiement:

            pdf.drawRightString(
                largeur - 20 * mm,
                y,
                f"Paiement : {facture.vente.mode_paiement.nom}"
            )

    # =========================
    # TABLEAU
    # =========================

    y -= 10 * mm

    pdf.setFont("Helvetica-Bold", 10)

    pdf.drawString(
        20 * mm,
        y,
        "Produit"
    )

    pdf.drawString(
        105 * mm,
        y,
        "Qté"
    )

    pdf.drawString(
        130 * mm,
        y,
        "Prix"
    )

    pdf.drawString(
        165 * mm,
        y,
        "Total"
    )

    y -= 4 * mm

    pdf.line(
        20 * mm,
        y,
        largeur - 20 * mm,
        y
    )

    y -= 7 * mm

    pdf.setFont("Helvetica", 9)

    if facture.vente:

        for ligne in facture.vente.lignes.all():

            produit = ligne.produit.nom

            pdf.drawString(
                20 * mm,
                y,
                produit[:45]
            )

            pdf.drawString(
                105 * mm,
                y,
                str(ligne.quantite)
            )

            pdf.drawRightString(
                155 * mm,
                y,
                f"{ligne.prix_unitaire} F"
            )

            pdf.drawRightString(
                largeur - 20 * mm,
                y,
                f"{ligne.sous_total} F"
            )

            y -= 6 * mm

            # Nouvelle page si nécessaire
            if y < 30 * mm:

                pdf.showPage()

                y = hauteur - 25 * mm

                pdf.setFont(
                    "Helvetica",
                    9
                )

    # =========================
    # TOTAUX
    # =========================

    y -= 8 * mm

    pdf.line(
        110 * mm,
        y,
        largeur - 20 * mm,
        y
    )

    y -= 8 * mm

    pdf.setFont(
        "Helvetica",
        10
    )

    pdf.drawString(
        110 * mm,
        y,
        "Sous-total :"
    )

    pdf.drawRightString(
        largeur - 20 * mm,
        y,
        f"{facture.sous_total} F"
    )

    y -= 7 * mm

    pdf.drawString(
        110 * mm,
        y,
        "Remise :"
    )

    pdf.drawRightString(
        largeur - 20 * mm,
        y,
        f"{facture.remise} F"
    )

    y -= 8 * mm

    pdf.setFont(
        "Helvetica-Bold",
        12
    )

    pdf.drawString(
        110 * mm,
        y,
        "TOTAL :"
    )

    pdf.drawRightString(
        largeur - 20 * mm,
        y,
        f"{facture.total} F"
    )

    y -= 8 * mm

    pdf.setFont(
        "Helvetica",
        10
    )

    pdf.drawString(
        110 * mm,
        y,
        "Montant payé :"
    )

    pdf.drawRightString(
        largeur - 20 * mm,
        y,
        f"{facture.montant_paye} F"
    )

    y -= 7 * mm

    pdf.drawString(
        110 * mm,
        y,
        "Reste :"
    )

    pdf.drawRightString(
        largeur - 20 * mm,
        y,
        f"{facture.reste} F"
    )

    # =========================
    # STATUT
    # =========================

    y -= 15 * mm

    pdf.setFont(
        "Helvetica-Bold",
        10
    )

    pdf.drawString(
        20 * mm,
        y,
        f"Statut : {facture.get_statut_display()}"
    )

    # =========================
    # PIED DE PAGE
    # =========================

    pdf.setFont(
        "Helvetica",
        8
    )

    pdf.drawCentredString(
        largeur / 2,
        15 * mm,
        "Merci pour votre confiance."
    )

    pdf.save()

    return response

def factures_view(request):

    factures = Facture.objects.select_related(
        "client",
        "vente"
    ).all()

    q = request.GET.get("q", "").strip()

    if q:
        factures = factures.filter(
            Q(numero__icontains=q)
        )

    date_debut = request.GET.get("date_debut")

    if date_debut:
        factures = factures.filter(
            created_at__date__gte=date_debut
        )

    date_fin = request.GET.get("date_fin")

    if date_fin:
        factures = factures.filter(
            created_at__date__lte=date_fin
        )

    statut = request.GET.get("statut")

    if statut:
        factures = factures.filter(
            statut=statut
        )

    paginator = Paginator(factures, 10)

    page_number = request.GET.get("page")

    factures_page = paginator.get_page(page_number)

    return render(
        request,
        "factures.html",
        {
            "factures": factures_page,
            "active_page": "factures",
        }
    )


def achats_view(request):
    return render(
        request,
        "achats.html",
        {
            "active_page": "achats"
        }
    )


def fournisseurs_view(request):
    return render(
        request,
        "fournisseurs.html",
        {
            "active_page": "fournisseurs"
        }
    )


def clients_view(request):
    return render(
        request,
        "clients.html",
        {
            "active_page": "clients"
        }
    )


def rapports_view(request):
    return render(
        request,
        "rapports.html",
        {
            "active_page": "rapports"
        }
    )


def parametres_view(request):
    return render(
        request,
        "parametres.html",
        {
            "active_page": "parametres"
        }
    )


def securite_view(request):
    return render(
        request,
        "securite.html",
        {
            "active_page": "securite"
        }
    )


def utilisateurs_view(request):
    return render(
        request,
        "utilisateurs.html",
        {
            "active_page": "utilisateurs"
        }
    )


#navbar views 

def search_view(request):
    query = request.GET.get("q", "")

    return render(
        request,
        "search.html",
        {
            "query": query
        }
    )


def notifications_view(request):

    return render(
        request,
        "notifications.html"
    )


def messages_view(request):

    return render(
        request,
        "messages.html"
    )



def profil_view(request):
    return render(
        request,
        "profile.html",
        {
            "user": request.user,
        }
    )

def pos_view(request):

    produits = [
        {
            "id":1,
            "nom":"Riz 50Kg",
            "prix":25000,
            "stock":20
        },
        {
            "id":2,
            "nom":"Huile 5L",
            "prix":8000,
            "stock":15
        },
        {
            "id":3,
            "nom":"Sucre 1Kg",
            "prix":1000,
            "stock":50
        }
    ]

    return render(
        request,
        "pos.html",
        {
            "active_page":"pos",
            "produits":produits
        }
    )

def panier_ajouter(request, produit_id):
    return redirect("pos")


def panier_incrementer(request, ligne_id):
    return redirect("pos")


def panier_decrementer(request, ligne_id):
    return redirect("pos")


def panier_annuler(request):
    return redirect("pos")


def vente_valider(request):
    return redirect("pos")


def vente_suspendre(request):
    return redirect("pos")


def ticket_imprimer(request):
    return redirect("pos")


def sales_history(request):

    return render(
        request,
        "sales/history.html",
        {
            "active_page": "sales_history"
        }
    )

def ticket(request, id):

    return render(
        request,
        "ticket.html",
        {
            "vente_id": id
        }
    )   
