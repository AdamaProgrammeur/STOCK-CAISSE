from notifications.models import Notification


def verifier_notification_stock(
    stock,
    utilisateur=None
):

    produit = stock.produit

    quantite = stock.quantite
    seuil = produit.stock_minimum

    # Stock faible ou rupture
    if quantite <= seuil:

        if quantite <= 0:

            type_notification = "RUPTURE"

            titre = "Rupture de stock"

            message = (
                f"Le produit "
                f"{produit.nom} "
                f"est en rupture de stock."
            )

        else:

            type_notification = "STOCK_FAIBLE"

            titre = "Stock faible"

            message = (
                f"Le stock du produit "
                f"{produit.nom} "
                f"est faible : "
                f"{quantite} restant(s), "
                f"seuil minimum : {seuil}."
            )

        # Éviter les doublons
        Notification.objects.get_or_create(

            utilisateur=utilisateur,

            type=type_notification,

            titre=titre,

            message=message,

            lu=False,
        )