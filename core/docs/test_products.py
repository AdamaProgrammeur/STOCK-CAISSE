import requests

BASE_URL = "http://127.0.0.1:8000/api"

USERNAME = "admin"
PASSWORD = "motdepasse"


def login():
    response = requests.post(
        f"{BASE_URL}/login/",
        json={
            "username": USERNAME,
            "password": PASSWORD
        }
    )

    if response.status_code == 200:
        data = response.json()
        print("✅ Connexion réussie")
        return data["access"]

    print("❌ Erreur de connexion")
    print(response.text)
    return None


def headers(token):
    return {
        "Authorization": f"Bearer {token}"
    }


def create_category(token):

    response = requests.post(
        f"{BASE_URL}/categories/",
        json={
            "nom": "Boissons",
            "description": "Toutes les boissons"
        },
        headers=headers(token)
    )

    print("\n===== CREATION CATEGORIE =====")
    print(response.status_code)
    print(response.json())


def list_categories(token):

    response = requests.get(
        f"{BASE_URL}/categories/",
        headers=headers(token)
    )

    print("\n===== LISTE CATEGORIES =====")
    print(response.status_code)
    print(response.json())


def create_product(token):

    response = requests.post(
        f"{BASE_URL}/products/",
        json={
            "nom": "Coca Cola 33cl",
            "code_barre": "5449000054227",
            "categorie": 1,
            "prix_achat": 400,
            "prix_vente": 500,
            "unite": "PIECE",
            "stock_minimum": 10
        },
        headers=headers(token)
    )

    print("\n===== CREATION PRODUIT =====")
    print(response.status_code)
    print(response.json())


def list_products(token):

    response = requests.get(
        f"{BASE_URL}/products/",
        headers=headers(token)
    )

    print("\n===== LISTE PRODUITS =====")
    print(response.status_code)
    print(response.json())


def search_product(token):

    response = requests.get(
        f"{BASE_URL}/products/caisse/?search=5449000054227",
        headers=headers(token)
    )

    print("\n===== RECHERCHE =====")
    print(response.status_code)
    print(response.json())


def update_price(token):

    response = requests.patch(
        f"{BASE_URL}/products/1/",
        json={
            "prix_vente": 600
        },
        headers=headers(token)
    )

    print("\n===== MODIFICATION PRIX =====")
    print(response.status_code)
    print(response.json())


def delete_product(token):

    response = requests.delete(
        f"{BASE_URL}/products/1/",
        headers=headers(token)
    )

    print("\n===== SUPPRESSION =====")
    print(response.status_code)


if __name__ == "__main__":

    token = login()

    if token:

        create_category(token)

        list_categories(token)

        create_product(token)

        list_products(token)

        search_product(token)

        update_price(token)

        # Décommente cette ligne si tu veux tester la suppression
        # delete_product(token)