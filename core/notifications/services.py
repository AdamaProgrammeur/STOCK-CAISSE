from .models import Notification


def creer_notification_stock_faible(
    produit,
    stock,
    utilisateur=None
):
    seuil = produit.stock_minimum
    quantite = stock.quantite

    # Stock normal
    if quantite > seuil:
        return None

    # Rupture
    if quantite <= 0:
        titre = f"Rupture de stock : {produit.nom}"
        message = (
            f"Le produit « {produit.nom} » est en rupture de stock."
        )
        type_notification = "RUPTURE"

    # Stock faible
    else:
        titre = f"Stock faible : {produit.nom}"
        message = (
            f"Le stock de « {produit.nom} » est faible : "
            f"{quantite} restant(s), "
            f"seuil minimum : {seuil}."
        )
        type_notification = "STOCK_FAIBLE"

    notification = Notification.objects.create(
        utilisateur=utilisateur,
        titre=titre,
        message=message,
        type=type_notification,
    )

    return notification