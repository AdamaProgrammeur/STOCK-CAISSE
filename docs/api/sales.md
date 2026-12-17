# PROJET FACTURATION

# Documentation API - Module Sales

Version : 1.0.0

## Description

Le module **Sales** gère les ventes réalisées à la caisse.

Il permet de :

- Consulter les modes de paiement disponibles
- Effectuer une vente
- Vérifier la disponibilité du stock
- Calculer automatiquement le montant total
- Calculer la monnaie à rendre
- Déduire automatiquement le stock
- Enregistrer les mouvements de stock
- Consulter l'historique des ventes

---

# 1. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Django | Framework Backend |
| Django REST Framework | API REST |
| Transactions Django | Sécurisation des ventes |
| PostgreSQL / SQLite | Base de données |

---

# 2. Structure du module

```
sales/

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
/api/sales/
```

Exemple :

```
http://localhost:8000/api/sales/sales/
```

---

# 4. Modes de paiement

Avant d'effectuer une vente, la caisse doit récupérer la liste des modes de paiement disponibles.

Exemples :

- Espèces
- Orange Money
- Moov Money
- Carte bancaire

---

# 5. Liste des modes de paiement

## Endpoint

```
GET /api/sales/payment-methods/
```

---

## Description

Retourne uniquement les modes de paiement actifs.

Filtre utilisé :

```python
ModePaiement.objects.filter(actif=True)
```

---

## Permission

```python
CanUseCaisse
```

---

## Response

```json
[
    {
        "id":1,
        "nom":"Espèces",
        "actif":true
    },
    {
        "id":2,
        "nom":"Orange Money",
        "actif":true
    }
]
```

---

# 6. Créer une vente

## Endpoint

```
POST /api/sales/sales/create/
```

---

## Description

Cette API réalise une vente complète.

Lors de la validation :

- vérifie le stock
- calcule le total
- crée la vente
- crée les lignes de vente
- diminue le stock
- crée les mouvements de stock

Toutes ces opérations sont exécutées dans une transaction (`transaction.atomic`) afin de garantir l'intégrité des données.

---

## Permission

```python
CanUseCaisse
```

---

## Body Request

```json
{
    "mode_paiement":1,
    "montant_recu":15000,
    "produits":[
        {
            "produit":1,
            "quantite":2
        },
        {
            "produit":4,
            "quantite":3
        }
    ]
}
```

---

## Vérifications effectuées

Avant d'enregistrer la vente :

- existence du produit
- disponibilité du stock
- calcul du montant total

Si un produit est en rupture :

```json
{
    "error":"Stock insuffisant : Coca Cola"
}
```

Code :

```
400 BAD REQUEST
```

---

## Réponse

Code :

```
201 CREATED
```

La réponse contient les informations de la vente créée (via `VenteSerializer`).

---

# 7. Fonctionnement automatique

Lorsqu'une vente est validée, le système :

1. Vérifie le stock de chaque produit.
2. Calcule le montant total.
3. Crée la vente.
4. Crée les lignes de vente.
5. Déduit les quantités du stock.
6. Enregistre un mouvement de type **SORTIE**.
7. Calcule automatiquement la monnaie à rendre.

---

# 8. Calcul automatique

## Total

```text
Total = Prix de vente × Quantité
```

Exemple :

```
Sucre

Prix : 700

Quantité : 3

Total = 2100 FCFA
```

---

## Monnaie

```text
Monnaie = Montant reçu - Montant total
```

Exemple :

```
Montant reçu : 10000

Total : 8200

Monnaie : 1800 FCFA
```

---

# 9. Historique des ventes

## Endpoint

```
GET /api/sales/sales/
```

---

## Description

Retourne la liste des ventes enregistrées.

Les ventes sont triées de la plus récente à la plus ancienne.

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
        "id":1,
        "produit":1,
        "produit_nom":"Sucre",
        "code_barre":"123456789",
        "quantite":2,
        "prix_unitaire":700,
        "sous_total":1400
    }
]
```

---

# 10. Sérialiseurs

## ModePaiementSerializer

Modèle :

```python
ModePaiement
```

### Champs

| Champ | Type |
|---|---|
| id | Integer |
| nom | String |
| actif | Boolean |

---

## LigneVenteSerializer

Modèle :

```python
LigneVente
```

### Champs

| Champ | Type |
|---|---|
| id | Integer |
| produit | ForeignKey |
| produit_nom | String |
| code_barre | String |
| quantite | Integer |
| prix_unitaire | Decimal |
| sous_total | Decimal |

---

# 11. Permissions

## CanUseCaisse

Autorise les utilisateurs ayant accès à la caisse.

Utilisé pour :

- Modes de paiement
- Création d'une vente

---

## IsAdminOrGerant

Autorise :

```
ADMIN
GERANT
```

Utilisé pour :

- Consultation des ventes

---

# 12. Flux métier

```
Caissier

↓

Sélection des produits

↓

Choix du mode de paiement

↓

Montant reçu

↓

Vérification du stock

↓

Calcul du total

↓

Création de la vente

↓

Création des lignes

↓

Déduction automatique du stock

↓

Création du mouvement de stock

↓

Calcul de la monnaie

↓

Vente terminée
```

---

# 13. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| GET | payment-methods/ | Liste des modes de paiement |
| POST | sales/create/ | Effectuer une vente |
| GET | sales/ | Historique des ventes |

---

# 14. État du module

✅ Gestion des modes de paiement

✅ Création d'une vente

✅ Vérification automatique du stock

✅ Calcul automatique du montant total

✅ Calcul automatique de la monnaie

✅ Création des lignes de vente

✅ Déduction automatique du stock

✅ Création automatique des mouvements de stock

✅ Historique des ventes

---

# 15. Améliorations futures

- Génération automatique du numéro de facture
- Impression des tickets
- Annulation d'une vente
- Retour produit
- Vente avec remise
- Vente avec TVA
- Facture PDF
- Recherche de ventes
- Filtre par date
- Filtre par caissier
- Statistiques des ventes