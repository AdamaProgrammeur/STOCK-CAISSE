import requests


BASE_URL = "http://127.0.0.1:8000/api"


# =========================
# 1. CONNEXION
# =========================

def login():

    url = f"{BASE_URL}/login/"

    data = {
        "username": "gerant",
        "password": "pwdger123"
    }

    response = requests.post(
        url,
        json=data
    )


    print("\n--- LOGIN ---")
    print(response.status_code)
    print(response.json())


    if response.status_code == 200:
        return response.json()["access"], response.json()["refresh"]

    return None, None



# =========================
# 2. LISTE UTILISATEURS
# =========================

def get_users(token):

    url = f"{BASE_URL}/users/"


    headers = {
        "Authorization": f"Bearer {token}"
    }


    response = requests.get(
        url,
        headers=headers
    )


    print("\n--- USERS ---")
    print(response.status_code)
    print(response.json())



# =========================
# 3. CREER UTILISATEUR
# =========================

def create_user(token):

    url = f"{BASE_URL}/users/create/"


    headers = {
        "Authorization": f"Bearer {token}"
    }


    data = {

        "username": "caissier2",
        "first_name": "Amadou",
        "last_name": "diallo",
        "password": "12345678",
        "role": "CAISSIER"

    }


    response = requests.post(
        url,
        json=data,
        headers=headers
    )


    print("\n--- CREATE USER ---")
    print(response.status_code)
    print(response.json())



# =========================
# 4. HISTORIQUE CONNEXION
# =========================

def login_history(token):

    url = f"{BASE_URL}/login-history/"


    headers = {
        "Authorization": f"Bearer {token}"
    }


    response = requests.get(
        url,
        headers=headers
    )


    print("\n--- LOGIN HISTORY ---")
    print(response.status_code)
    print(response.json())



# =========================
# 5. LOGOUT
# =========================

def logout(access_token, refresh_token):

    url = f"{BASE_URL}/logout/"


    headers = {
        "Authorization": f"Bearer {access_token}"
    }


    data = {
        "refresh": refresh_token
    }


    response = requests.post(
        url,
        json=data,
        headers=headers
    )


    print("\n--- LOGOUT ---")
    print(response.status_code)
    print(response.text)



# =========================
# EXECUTION
# =========================

if __name__ == "__main__":

    access, refresh = login()


    if access:

        get_users(access)

        create_user(access)

        login_history(access)

        logout(
            access,
            refresh
        )