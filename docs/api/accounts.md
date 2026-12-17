Module Accounts — Authentification & Gestion des utilisateurs
1. Présentation du module

Le module accounts est responsable de la gestion des utilisateurs, de l'authentification, des permissions et de l'historique des connexions.

Il permet :

Authentification des utilisateurs avec JWT
Génération des tokens d'accès
Rafraîchissement des tokens
Gestion des utilisateurs
Création des comptes utilisateurs
Consultation des utilisateurs
Gestion de la déconnexion
Historique des connexions
2. Technologies utilisées
Technologie	Utilisation
Django	Framework backend
Django REST Framework	Création des API REST
Simple JWT	Authentification par token JWT
PostgreSQL/SQLite	Base de données
Permissions DRF	Gestion des accès
3. Structure du modulejours 
accounts/

│
├── models.py
├── views.py
├── serializers.py
├── permissions.py
├── urls.py
└── tests.py
4. Configuration des URLs

Base URL :

/api/accounts/

Exemple :

http://localhost:8000/api/accounts/login/
5. Authentification JWT

Le système utilise deux tokens :

Access Token

Utilisé pour accéder aux API protégées.

Durée courte.

Exemple :

Authorization: Bearer access_token
Refresh Token

Permet de générer un nouveau access token.

Durée longue.

6. API Login
Endpoint
POST /api/accounts/login/
Description

Permet à un utilisateur de se connecter avec son username et son mot de passe.

Permission
Autorisation publique
Body Request
{
    "username": "admin",
    "password": "password123"
}
Response Success

Code :

200 OK

Réponse :

{
    "refresh": "xxxxxxxxxxxxx",
    "access": "xxxxxxxxxxxxx"
}
Exemple utilisation frontend

Après connexion :

login.html

↓

auth.js

↓

POST /api/accounts/login/

↓

Backend vérifie utilisateur

↓

Retourne:

- access token
- refresh token

↓

Stockage localStorage

↓

Dashboard
7. Rafraîchir le Token
Endpoint
POST /api/accounts/token/refresh/
Description

Permet d'obtenir un nouveau access token avec un refresh token valide.

Body
{
    "refresh":"xxxxxxxxxxxx"
}
Response
{
    "access":"nouveau_token"
}
8. Gestion des utilisateurs
Liste des utilisateurs
Endpoint
GET /api/accounts/users/
Description

Retourne la liste complète des utilisateurs.

Permission
Admin uniquement

Classe utilisée :

IsAdmin
Header obligatoire
Authorization: Bearer access_token
Response
[
    {
        "id":1,
        "username":"admin",
        "first_name":"Adama",
        "last_name":"Doucoure",
        "email":"admin@test.com",
        "phone":"76000000",
        "role":"ADMIN",
        "is_active":true
    }
]
Création utilisateur
Endpoint
POST /api/accounts/users/create/
Description

Créer un nouveau compte utilisateur.

Permission
Admin uniquement
Body
{
    "username":"professeur1",
    "first_name":"Moussa",
    "last_name":"Traore",
    "email":"prof@test.com",
    "phone":"77000000",
    "role":"TEACHER",
    "password":"123456"
}
Response
{
    "id":2,
    "username":"professeur1",
    "role":"TEACHER"
}
Détail utilisateur
Endpoint
GET /api/accounts/users/<id>/
Exemple
GET /api/accounts/users/1/
Description

Retourne les informations d'un utilisateur spécifique.

Permission
Admin uniquement
Response
{
"id":1,
"username":"admin",
"role":"ADMIN",
"email":"admin@test.com"
}
Modification utilisateur

Endpoint prévu :

PUT /api/accounts/users/<id>/

Vue :

UserUpdateView
Permission
Admin uniquement
Exemple
{
    "phone":"79000000",
    "role":"DIRECTOR"
}
Suppression utilisateur

Endpoint prévu :

DELETE /api/accounts/users/<id>/
Permission
Admin uniquement
9. Déconnexion utilisateur
Endpoint
POST /api/accounts/logout/
Description

Déconnecte l'utilisateur.

Actions :

Invalidation du refresh token
Mise à jour du journal de connexion
Enregistrement de logout_time
Permission
Utilisateur connecté
Body
{
    "refresh":"refresh_token"
}
Response

Code :

205 RESET CONTENT
{
    "message":"Déconnexion réussie"
}
10. Historique des connexions
Endpoint
GET /api/accounts/login-history/
Description

Affiche l'historique des connexions utilisateurs.

Permission
Admin ou Gérant

Classe :

IsAdminOrGerant
Response
[
{
"id":1,
"username":"admin",
"user":1,
"login_time":"2026-07-30T10:00:00",
"logout_time":"2026-07-30T12:00:00",
"ip_address":"127.0.0.1",
"device":"Chrome"
}
]
11. Sérialiseurs
UserSerializer

Modèle :

User

Champs exposés :

Champ	Type
id	Integer
username	String
first_name	String
last_name	String
email	Email
phone	String
role	Choice
password	String
is_active	Boolean
created_at	DateTime
updated_at	DateTime
Sécurité password

Le mot de passe est :

accepté en création
jamais retourné dans les réponses API

Configuration :

extra_kwargs = {
"password":{
"write_only":True
}
}

12. JournalConnexionSerializer

Retourne :
Champ	Description
id	Identifiant
username	Nom utilisateur
user	ID utilisateur
login_time	Date connexion
logout_time	Date déconnexion
ip_address	Adresse IP
device	Appareil utilisé
13. Permissions
IsAdmin

Autorise uniquement :

ADMIN

Utilisé pour :

    Liste utilisateurs

    Création utilisateur

    Modification

    Suppression

IsAdminOrGerant

Autorise :

ADMIN
GERANT

Utilisé pour :

    Historique connexion

14. Flux complet d'authentification

Utilisateur

↓

Formulaire Login

↓

POST /api/accounts/login/

↓

Django vérifie:

- username
- password

↓

Création JWT

↓

Retour:

access token
refresh token

↓

Frontend stocke token

↓

Appels API protégés

↓

Authorization:
Bearer access_token

↓

Backend vérifie token

↓

Accès autorisé

15. Résumé des endpoints
Méthode	URL	Fonction
POST	login/	Connexion
POST	token/refresh/	Nouveau token
GET	users/	Liste utilisateurs
POST	users/create/	Créer utilisateur
GET	users/<id>/	Détail utilisateur
PUT	users/<id>/	Modifier utilisateur
DELETE	users/<id>/	Supprimer utilisateur
POST	logout/	Déconnexion
GET	login-history/	Historique connexion
16. État du module

✅ Authentification JWT
✅ Gestion utilisateurs
✅ Permissions
✅ Création utilisateurs
✅ Historique connexion
✅ Logout avec blacklist token

Améliorations futures :

    Ajouter récupération mot de passe oublié

    Ajouter vérification email

    Ajouter authentification par téléphone

    Ajouter gestion multi-entreprises

    Ajouter 2FA (double authentification)