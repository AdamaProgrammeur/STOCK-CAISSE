# PROJET FACTURATION

# Documentation API - Module Products

Version : 1.0.0

## Description

Le module **Products** permet la gestion des produits et des catégories dans le système.

Il permet de :

- Créer et gérer les catégories de produits
- Ajouter des produits
- Modifier les informations des produits
- Supprimer des produits
- Rechercher des produits
- Afficher les produits disponibles pour la caisse


---

# 1. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Django | Framework Backend |
| Django REST Framework | Création API REST |
| PostgreSQL / SQLite | Base de données |
| Django Filters | Recherche produits |
| Permissions DRF | Gestion des accès |


---

# 2. Structure du module


products/

│
├── models.py
├── views.py
├── serializers.py
├── urls.py
└── tests.py

categorie_create

---

# 3. Base URL

Toutes les routes du module utilisent :


/api/products/



Exemple :


http://localhost:8000/api/products/products/



---

# 4. Gestion des catégories

Les catégories permettent de classer les produits.

Exemples :

- Boissons
- Aliments
- Accessoires
- Fournitures


---

# 5. Liste et création des catégories


## Endpoint


GET /api/products/categories/

POST /api/products/categories/



---

## Description

Cette API permet :

- Afficher toutes les catégories
- Créer une nouvelle catégorie


---

## Permission


ADMIN
GERANT


Classe utilisée :

```python
IsAdminOrGerant
GET - Liste catégories
Response

Code :

200 OK

Exemple :

[
    {
        "id":1,
        "nom":"Boissons",
        "description":"Produits liquides",
        "created_at":"2026-07-30T10:00:00",
        "updated_at":"2026-07-30T10:00:00"
    }
]
POST - Créer catégorie
Body Request
{
    "nom":"Boissons",
    "description":"Toutes les boissons"
}
Response
{
    "id":1,
    "nom":"Boissons",
    "description":"Toutes les boissons"
}
6. Détail catégorie
Endpoint
GET /api/products/categories/<id>/

Modification :

PUT /api/products/categories/<id>/

Suppression :

DELETE /api/products/categories/<id>/
Permission
ADMIN
GERANT
Exemple
GET /api/products/categories/1/

Response :

{
    "id":1,
    "nom":"Boissons",
    "description":"Toutes les boissons"
}
7. Gestion des produits

Le module produit permet de gérer les articles disponibles dans le stock.

Informations gérées :

Nom
Code barre
Catégorie
Prix achat
Prix vente
Unité
Image
Stock minimum
Etat actif
8. Liste et création produits
Endpoint

Liste :

GET /api/products/products/

Création :

POST /api/products/products/
Permission
ADMIN
GERANT

Classe :

IsAdminOrGerant
GET - Liste produits

Response :

[
    {
        "id":1,
        "nom":"Sucre",
        "code_barre":"123456789",
        "categorie":1,
        "categorie_nom":"Aliments",
        "prix_achat":500,
        "prix_vente":700,
        "unite":"kg",
        "image":null,
        "stock_minimum":10,
        "actif":true,
        "created_at":"2026-07-30T10:00:00",
        "updated_at":"2026-07-30T10:00:00"
    }
]
POST - Créer produit
Body Request
{
    "nom":"Sucre",
    "code_barre":"123456789",
    "categorie":1,
    "prix_achat":500,
    "prix_vente":700,
    "unite":"kg",
    "stock_minimum":10,
    "actif":true
}

{
    "id":1,
    "nom":"Sucre",
    "prix_vente":700
}


9. Détail produit
Endpoint

Afficher :

GET /api/products/products/<id>/

Modifier :

PUT /api/products/products/<id>/

Supprimer :

DELETE /api/products/products/<id>/
Permission
ADMIN
GERANT
Exemple
GET /api/products/products/1/

Response :

{
"id":1,
"nom":"Sucre",
"categorie_nom":"Aliments",
"prix_vente":700
}
10. Recherche produits

Le module utilise :

SearchFilter

Champs recherchables :

[
"nom",
"code_barre"
]
Exemple
GET /api/products/products/?search=Sucre

Résultat :

[
{
"id":1,
"nom":"Sucre"
}
]

Recherche possible par :

Nom produit
Code barre
11. Produits pour la caisse
Endpoint
GET /api/products/products/caisse/
Description

Cette API retourne uniquement les produits actifs disponibles pour la vente en caisse.

Filtre utilisé :

Produit.objects.filter(
    actif=True
)
Permission

Utilisateur connecté :

IsAuthenticated
Exemple
GET /api/products/products/caisse/

Response :

[
{
"id":1,
"nom":"Coca Cola",
"prix_vente":1000,
"actif":true
}
]
12. Sérialiseurs
CategorieSerializer

Modèle :

Categorie

Champs :

Champ	Type
id	Integer
nom	String
description	Text
created_at	DateTime
updated_at	DateTime
ProduitSerializer

Modèle :

Produit

Champs :

Champ	Type
id	Integer
nom	String
code_barre	String
categorie	ForeignKey
categorie_nom	String
prix_achat	Decimal
prix_vente	Decimal
unite	String
image	Image
stock_minimum	Integer
actif	Boolean
created_at	DateTime
updated_at	DateTime
13. Permissions
IsAdminOrGerant

Utilisé pour :

Gestion catégories
Gestion produits

Autorise :

ADMIN
GERANT
IsAuthenticated

Utilisé pour :

Produits caisse

Autorise :

Tout utilisateur connecté

14. Flux métier

Administrateur / Gérant

↓

Création catégorie

↓

Création produit

↓

Définition prix achat

↓

Définition prix vente

↓

Produit disponible en stock

↓

Produit envoyé vers caisse

↓

Vente client

15. Résumé des endpoints
Méthode	URL	Fonction
GET	categories/	Liste catégories
POST	categories/	Créer catégorie
GET	categories/<id>/	Détail catégorie
PUT	categories/<id>/	Modifier catégorie
DELETE	categories/<id>/	Supprimer catégorie
GET	products/	Liste produits
POST	products/	Créer produit
GET	products/<id>/	Détail produit
PUT	products/<id>/	Modifier produit
DELETE	products/<id>/	Supprimer produit
GET	products/caisse/	Produits pour caisse
16. État du module

✅ Gestion catégories
✅ Gestion produits
✅ Recherche produits
✅ Gestion permissions
✅ Produits actifs pour caisse

Améliorations futures :

Gestion des variantes produits
Gestion des codes QR
Gestion des alertes stock minimum
Historique des prix
Importation Excel produits
Gestion des images optimisée