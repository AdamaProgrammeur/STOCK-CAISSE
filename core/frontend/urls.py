from django.urls import path
from . import views


urlpatterns = [
    path("login/", views.login_view, name="login"),
    path("accounts/login/", views.login_view, name="accounts_login"),
    path("dashboard/", views.dashboard_view, name="dashboard"),

     path("pos/", views.pos_view, name="pos"),

    # ===== CAISSE / PANIER =====

    path(
        "panier/ajouter/<int:produit_id>/",
        views.panier_ajouter,
        name="panier_ajouter"
    ),

    path(
        "panier/incrementer/<int:ligne_id>/",
        views.panier_incrementer,
        name="panier_incrementer"
    ),

    path(
        "panier/decrementer/<int:ligne_id>/",
        views.panier_decrementer,
        name="panier_decrementer"
    ),

    path(
        "panier/annuler/",
        views.panier_annuler,
        name="panier_annuler"
    ),

     # ===== VENTE =====

    path(
        "vente/valider/",
        views.vente_valider,
        name="vente_valider"
    ),

    path(
        "vente/suspendre/",
        views.vente_suspendre,
        name="vente_suspendre"
    ),

    path(
        "ticket/imprimer/",
        views.ticket_imprimer,
        name="ticket_imprimer"
    ),

    path("produits/", views.produits_view, name="produits_import"),

    path("categories/", views.categories_view, name="categories_create"),

    path("stock/", views.stock_view, name="stock"),

    path("factures/", views.factures_view, name="factures_export"),
    path(
    "factures/<int:pk>/",
    views.facture_detail_view,
    name="facture-detail-page",
),

path(
    "factures/<int:pk>/pdf/",
    views.facture_pdf,
    name="facture-pdf",
),

path( "factures/", views.factures_view, name="factures" ),

    path("achats/", views.achats_view, name="achats_create"),

    path("fournisseurs/", views.fournisseurs_view, name="fournisseurs"),

    path("clients/", views.clients_view, name="client_create"),

    path("rapports/", views.rapports_view, name="rapports"),

    path("parametres/", views.parametres_view, name="parametres_update"),

    path("securite/", views.securite_view, name="backup_create"),

    path("utilisateurs/", views.utilisateurs_view, name="utilisateur_create"),

     # Navbar
    path("recherche/", views.search_view, name="search"),

    path("notifications/", views.notifications_view, name="notifications"),

    path("messages/", views.messages_view, name="messages"),

    path("profil/", views.profil_view, name="profil"),

    path("sales/history/", views.sales_history, name="sales_history"),
    path("ticket/<int:id>/",views.ticket, name="ticket"),

]