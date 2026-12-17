# Gestion facturation

# Documentation API - Module Stocks

Version : 1.0.0

## Description

Le module **Stocks** assure la gestion des quantités disponibles des produits ainsi que l'historique de tous les mouvements de stock.

Il permet de :

- Consulter le stock des produits
- Consulter le détail d'un stock
- Enregistrer une entrée de stock
- Enregistrer une sortie de stock
- Effectuer un ajustement de stock
- Conserver l'historique des mouvements
- Identifier l'utilisateur ayant effectué chaque mouvement

---

# 1. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Django | Framework Backend |
| Django REST Framework | API REST |
| PostgreSQL / SQLite | Base de données |
| Permissions DRF | Gestion des accès |

---

# 2. Structure du module

```
stocks/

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

Toutes les routes du module utilisent :

```
/api/stocks/
```

Exemple :

```
http://localhost:8000/api/stocks/stocks/
```

---

# 4. Gestion du stock

Le stock représente la quantité actuellement disponible pour chaque produit.

Chaque stock est associé à un seul produit.

---

# 5. Liste des stocks

## Endpoint

```
GET /api/stocks/stocks/
```

---

## Description

Retourne la liste complète des stocks.

---

## Permission

Classe utilisée :

```python
StockReadPermission
```

Cette permission autorise uniquement les utilisateurs ayant le droit de consulter le stock.

---

## Header

```
Authorization: Bearer access_token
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
        "produit":3,
        "produit_nom":"Sucre",
        "code_barre":"123456789",
        "quantite":120,
        "updated_at":"2026-07-30T14:30:00"
    }
]
```

---

# 6. Détail d'un stock

## Endpoint

```
GET /api/stocks/stocks/<id>/
```

Exemple :

```
GET /api/stocks/stocks/1/
```

---

## Description

Retourne les informations d'un stock spécifique.

---

## Permission

```python
StockReadPermission
```

---

## Response

```json
{
    "id":1,
    "produit":3,
    "produit_nom":"Sucre",
    "code_barre":"123456789",
    "quantite":120,
    "updated_at":"2026-07-30T14:30:00"
}
```

---

# 7. Gestion des mouvements de stock

Chaque opération effectuée sur le stock crée automatiquement un mouvement.

Les types de mouvements disponibles sont :

- ENTREE
- SORTIE
- AJUSTEMENT

Chaque mouvement est enregistré avec :

- le produit
- la quantité
- le motif
- l'utilisateur
- la date

---

# 8. Liste des mouvements

## Endpoint

```
GET /api/stocks/stock-movements/
```

---

## Description

Retourne l'historique complet des mouvements de stock.

Les résultats sont triés du plus récent au plus ancien.

---

## Permission

```python
IsAdminOrGerant
```

---

## Response

```json
[
    {
        "id":15,
        "produit":2,
        "produit_nom":"Coca Cola",
        "type_mouvement":"ENTREE",
        "quantite":50,
        "motif":"Approvisionnement",
        "utilisateur":1,
        "utilisateur_nom":"admin",
        "created_at":"2026-07-30T09:20:00"
    }
]
```

---

# 9. Créer un mouvement de stock

## Endpoint

```
POST /api/stocks/stock-movements/create/
```

---

## Description

Permet d'enregistrer un nouveau mouvement de stock.

L'utilisateur connecté est automatiquement enregistré comme responsable du mouvement.

---

## Permission

```python
IsAdminOrGerant
```

---

## Body Request

### Entrée de stock

```json
{
    "produit":1,
    "type_mouvement":"ENTREE",
    "quantite":50,
    "motif":"Nouvel approvisionnement"
}
```

---

### Sortie de stock

```json
{
    "produit":1,
    "type_mouvement":"SORTIE",
    "quantite":5,
    "motif":"Produit endommagé"
}
```

---

### Ajustement de stock

```json
{
    "produit":1,
    "type_mouvement":"AJUSTEMENT",
    "quantite":120,
    "motif":"Inventaire physique"
}
```

---

## Response

Code :

```
201 CREATED
```

```json
{
    "id":25,
    "produit":1,
    "produit_nom":"Sucre",
    "type_mouvement":"ENTREE",
    "quantite":50,
    "motif":"Nouvel approvisionnement",
    "utilisateur":1,
    "utilisateur_nom":"admin",
    "created_at":"2026-07-30T16:00:00"
}
```

---

# 10. Fonctionnement automatique des mouvements

Lorsqu'un mouvement est enregistré, le stock est automatiquement mis à jour.

## Entrée

```text
Stock actuel : 100

Entrée : +20

Nouveau stock : 120
```

---

## Sortie

```text
Stock actuel : 120

Sortie : -15

Nouveau stock : 105
```

---

## Ajustement

```text
Stock actuel : 105

Ajustement : 80

Nouveau stock : 80
```

---

# 11. Logique métier

Lors de la création d'un mouvement :

1. Le mouvement est enregistré.
2. L'utilisateur connecté est associé automatiquement.
3. Le stock du produit est recherché.
4. Si le stock n'existe pas, il est créé.
5. La quantité est recalculée selon le type de mouvement.
6. Le stock est sauvegardé.

---

# 12. Sérialiseurs

## StockSerializer

Modèle :

```python
Stock
```

### Champs

| Champ | Type |
|---|---|
| id | Integer |
| produit | ForeignKey |
| produit_nom | String |
| code_barre | String |
| quantite | Integer |
| updated_at | DateTime |

---

## MouvementStockSerializer

Modèle :

```python
MouvementStock
```

### Champs

| Champ | Type |
|---|---|
| id | Integer |
| produit | ForeignKey |
| produit_nom | String |
| type_mouvement | Choice |
| quantite | Integer |
| motif | Text |
| utilisateur | ForeignKey |
| utilisateur_nom | String |
| created_at | DateTime |

---

## Champs en lecture seule

```python
utilisateur
created_at
```

Ces champs sont automatiquement renseignés par le système.

---

# 13. Permissions

## StockReadPermission

Autorise les utilisateurs ayant le droit de consulter le stock.

Utilisé pour :

- Liste des stocks
- Détail d'un stock

---

## IsAdminOrGerant

Autorise :

```
ADMIN
GERANT
```

Utilisé pour :

- Création d'un mouvement
- Consultation des mouvements

---

# 14. Flux métier

```
Administrateur / Gérant

↓

Création mouvement

↓

ENTREE
SORTIE
AJUSTEMENT

↓

Enregistrement mouvement

↓

Recherche du stock

↓

Création du stock si nécessaire

↓

Mise à jour quantité

↓

Sauvegarde

↓

Historique des mouvements
```

---

# 15. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| GET | stocks/ | Liste des stocks |
| GET | stocks/<id>/ | Détail d'un stock |
| GET | stock-movements/ | Historique des mouvements |
| POST | stock-movements/create/ | Créer un mouvement |

---

# 16. État du module

✅ Consultation des stocks

✅ Consultation du détail d'un stock

✅ Gestion des entrées

✅ Gestion des sorties

✅ Gestion des ajustements

✅ Mise à jour automatique des quantités

✅ Historique des mouvements

✅ Association automatique de l'utilisateur

---

# 17. Améliorations futures

- Blocage des sorties lorsque le stock est insuffisant
- Alertes de stock minimum
- Historique des inventaires
- Export Excel des mouvements
- Export PDF des mouvements
- Filtrage par date
- Filtrage par utilisateur
- Filtrage par produit
- Tableau de bord des mouvements de stock