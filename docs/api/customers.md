# PROJET FACTURATION

# Documentation API - Module Customers

Version : 1.0.0

## Description

Le module **Customers** permet la gestion des clients du système de facturation.

Il permet de :

- Ajouter un client
- Consulter la liste des clients
- Consulter les informations d'un client
- Modifier les informations d'un client
- Désactiver un client
- Rechercher un client par nom ou téléphone

---

# 1. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Django | Framework Backend |
| Django REST Framework | API REST |
| PostgreSQL / SQLite | Base de données |

---

# 2. Structure du module

```
customers/

│
├── models.py
├── serializers.py
├── views.py
├── permissions.py
├── urls.py
└── tests.py
```

---

# 3. Base URL

Toutes les routes utilisent :

```
/api/customers/
```

Exemple :

```
http://localhost:8000/api/customers/
```

---

# 4. Gestion des clients

Le module permet d'enregistrer les clients qui effectuent des achats.

Les informations peuvent comprendre :

- Nom
- Téléphone
- Adresse
- Email
- État (actif ou inactif)

*(Les champs exacts dépendent du modèle `Client`, puisque le sérialiseur utilise `fields = "__all__"`.)*

---

# 5. Liste des clients

## Endpoint

```
GET /api/customers/
```

---

## Description

Retourne la liste complète des clients.

---

## Permission

```python
IsAdminOrGerant
```

---

## Response

Code :

```
200 OK
```

Exemple :

```json
[
    {
        "id":1,
        "nom":"Mamadou Traoré",
        "telephone":"70000000",
        "actif":true
    },
    {
        "id":2,
        "nom":"Fatou Keita",
        "telephone":"76000000",
        "actif":true
    }
]
```

---

# 6. Détail d'un client

## Endpoint

```
GET /api/customers/<id>/
```

Exemple :

```
GET /api/customers/1/
```

---

## Description

Retourne les informations d'un client.

---

## Permission

```python
IsAdminOrGerant
```

---

## Response

```json
{
    "id":1,
    "nom":"Mamadou Traoré",
    "telephone":"70000000",
    "actif":true
}
```

---

# 7. Créer un client

## Endpoint

```
POST /api/customers/create/
```

---

## Description

Permet d'ajouter un nouveau client.

---

## Permission

```python
IsAdminOrGerant
```

---

## Body Request

Exemple :

```json
{
    "nom":"Mamadou Traoré",
    "telephone":"70000000",
    "adresse":"Bamako",
    "email":"mamadou@example.com"
}
```

> Les champs envoyés doivent correspondre au modèle `Client`.

---

## Response

Code :

```
201 CREATED
```

Exemple :

```json
{
    "id":1,
    "nom":"Mamadou Traoré",
    "telephone":"70000000"
}
```

---

# 8. Modifier un client

## Endpoint

```
PUT /api/customers/<id>/update/
```

ou

```
PATCH /api/customers/<id>/update/
```

---

## Description

Permet de modifier les informations d'un client.

---

## Permission

```python
IsAdminOrGerant
```

---

## Exemple

```json
{
    "telephone":"76000000"
}
```

---

## Response

```json
{
    "id":1,
    "nom":"Mamadou Traoré",
    "telephone":"76000000"
}
```

---

# 9. Désactiver un client

## Endpoint

```
DELETE /api/customers/<id>/delete/
```

---

## Description

Cette opération ne supprime pas le client de la base de données.

Le système effectue une **suppression logique** en mettant :

```text
actif = False
```

Le client reste enregistré mais devient inactif.

---

## Permission

```python
IsAdminOrGerant
```

---

## Response

Code :

```
200 OK
```

```json
{
    "message":"Client désactivé"
}
```

---

# 10. Rechercher un client

## Endpoint

```
GET /api/customers/search/?search=texte
```

---

## Description

Recherche un client :

- par son nom
- par son numéro de téléphone

La recherche est insensible à la casse (`icontains`).

---

## Permission

```python
IsAdminOrGerant
```

---

## Exemple

Recherche par nom :

```
GET /api/customers/search/?search=mamadou
```

Recherche par téléphone :

```
GET /api/customers/search/?search=7000
```

---

## Response

```json
[
    {
        "id":1,
        "nom":"Mamadou Traoré",
        "telephone":"70000000"
    }
]
```

---

# 11. Sérialiseur

## ClientSerializer

Modèle :

```python
Client
```

Configuration :

```python
fields = "__all__"
```

Le sérialiseur retourne automatiquement tous les champs définis dans le modèle `Client`.

---

# 12. Permissions

## IsAdminOrGerant

Autorise :

```
ADMIN
GERANT
```

Utilisé pour :

- Liste des clients
- Détail d'un client
- Création d'un client
- Modification d'un client
- Désactivation d'un client
- Recherche d'un client

---

# 13. Flux métier

```
Administrateur / Gérant

↓

Création d'un client

↓

Enregistrement dans la base

↓

Modification des informations

↓

Recherche rapide

↓

Consultation

↓

Désactivation si nécessaire
```

---

# 14. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| GET | / | Liste des clients |
| POST | create/ | Créer un client |
| GET | <id>/ | Détail d'un client |
| PUT / PATCH | <id>/update/ | Modifier un client |
| DELETE | <id>/delete/ | Désactiver un client |
| GET | search/?search= | Rechercher un client |

---

# 15. État du module

✅ Liste des clients

✅ Création d'un client

✅ Consultation d'un client

✅ Modification d'un client

✅ Désactivation logique des clients

✅ Recherche par nom

✅ Recherche par téléphone

---

# 16. Améliorations futures

- Recherche multicritère
- Historique des achats du client
- Gestion des points de fidélité
- Catégories de clients
- Importation des clients depuis Excel
- Export PDF / Excel
- Fusion de clients en doublon
- Statistiques par client
- Classement des meilleurs clients