import requests


BASE_URL = "http://127.0.0.1:8000/api"


# Token utilisateur connecté
TOKEN = "TON_TOKEN_ICI"


headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}


# ==========================
# 1. Voir les produits
# ==========================

response = requests.get(
    f"{BASE_URL}/products/",
    headers=headers
)


print("Produits :")
print(response.json())


# ==========================
# 2. Voir les moyens paiement
# ==========================

response = requests.get(
    f"{BASE_URL}/payment-methods/",
    headers=headers
)


print("\nModes paiement :")
print(response.json())


# ==========================
# 3. Faire une vente
# ==========================

vente_data = {

    "mode_paiement": 1,

    "montant_recu": 10000,

    "produits": [

        {
            "produit": 1,
            "quantite": 2
        }

    ]

}


response = requests.post(

    f"{BASE_URL}/sales/create/",

    json=vente_data,

    headers=headers
)


print("\nRésultat vente :")
print(response.json())
