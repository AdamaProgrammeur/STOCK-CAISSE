# PROJET FACTURATION

# Documentation API - Module Invoices

Version : 1.0.0

## Description

Le module **Invoices** gère la génération et la consultation des factures.

Il permet de :

- Consulter les paramètres de facturation
- Générer une facture à partir d'une vente
- Consulter la liste des factures
- Consulter le détail d'une facture
- Afficher les informations du client
- Afficher les lignes de la facture
- Afficher le mode de paiement
- Afficher le caissier ayant réalisé la vente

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
invoices/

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
/api/invoices/
```

Exemple :

```
http://localhost:8000/api/invoices/invoices/
```

---

# 4. Paramètres de facturation

Les paramètres de facturation représentent les informations de l'entreprise qui apparaissent sur les factures.

Ils comprennent notamment :

- Nom de l'entreprise
- Logo
- Adresse
- Téléphone
- NIF
- Pied de page

---

# 5. Consulter les paramètres de facturation

## Endpoint

```
GET /api/invoices/invoice-settings/
```

---

## Description

Retourne les paramètres de facturation enregistrés.

---

## Permission

```python
CanUseFacturation
```

---

## Response

```json
[
    {
        "id":1,
        "nom_entreprise":"Ma Société",
        "logo":"logo.png",
        "adresse":"Bamako",
        "telephone":"+22370000000",
        "nif":"123456789",
        "pied_page":"Merci pour votre confiance.",
        "created_at":"2026-07-30T10:00:00"
    }
]
```

---

# 6. Générer une facture

## Endpoint

```
POST /api/invoices/invoices/create/
```

---

## Description

Cette API génère une facture à partir d'une vente existante.

Les informations suivantes sont automatiquement récupérées :

- Numéro de vente
- Client
- Montant total
- Mode de paiement
- Caissier
- Produits vendus

---

## Permission

```python
CanUseFacturation
```

---

## Body Request

```json
{
    "vente":1
}
```

---

## Fonctionnement

Lors de la création :

1. Recherche de la vente.
2. Création de la facture.
3. Association du client.
4. Association du montant total.
5. Génération du numéro de facture.
6. Retour des informations complètes de la facture.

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
    "numero":"FAC-AUTO",
    "vente":1,
    "vente_numero":"V-2026-000001",
    "client":2,
    "client_nom":"Mamadou Traoré",
    "caissier_nom":"admin",
    "mode_paiement":"Espèces",
    "montant_total":6000,
    "statut":"PAYEE",
    "lignes":[
        {
            "produit":"Coca Cola",
            "quantite":2,
            "prix_unitaire":500,
            "sous_total":1000
        },
        {
            "produit":"Riz 5kg",
            "quantite":1,
            "prix_unitaire":5000,
            "sous_total":5000
        }
    ],
    "created_at":"2026-07-30T15:00:00"
}
```

---

# 7. Liste des factures

## Endpoint

```
GET /api/invoices/invoices/
```

---

## Description

Retourne toutes les factures enregistrées.

Les résultats sont triés de la plus récente à la plus ancienne.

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
        "id":10,
        "numero":"FAC-2026-000010",
        "client_nom":"Mamadou Traoré",
        "montant_total":12000,
        "statut":"PAYEE",
        "created_at":"2026-07-30T16:00:00"
    }
]
```

---

# 8. Détail d'une facture

## Endpoint

```
GET /api/invoices/invoices/<id>/
```

Exemple :

```
GET /api/invoices/invoices/5/
```

---

## Description

Retourne toutes les informations d'une facture ainsi que les lignes de vente associées.

---

## Permission

```python
CanUseFacturation
```

---

## Response

```json
{
    "id":5,
    "numero":"FAC-2026-000005",
    "vente":5,
    "vente_numero":"V-2026-000005",
    "client":3,
    "client_nom":"Fatou Keita",
    "caissier_nom":"admin",
    "mode_paiement":"Orange Money",
    "montant_total":18000,
    "statut":"PAYEE",
    "lignes":[
        {
            "produit":"Sucre",
            "quantite":3,
            "prix_unitaire":700,
            "sous_total":2100
        },
        {
            "produit":"Huile",
            "quantite":2,
            "prix_unitaire":7950,
            "sous_total":15900
        }
    ],
    "created_at":"2026-07-30T16:15:00"
}
```

---

# 9. Sérialiseurs

## ParametreFactureSerializer

Modèle :

```python
ParametreFacture
```

### Champs

| Champ | Type |
|---|---|
| id | Integer |
| nom_entreprise | String |
| logo | Image |
| adresse | String |
| telephone | String |
| nif | String |
| pied_page | Text |
| created_at | DateTime |

---

## FactureSerializer

Modèle :

```python
Facture
```

### Champs

| Champ | Type |
|---|---|
| id | Integer |
| numero | String |
| vente | ForeignKey |
| vente_numero | String |
| client | ForeignKey |
| client_nom | String |
| caissier_nom | String |
| mode_paiement | String |
| montant_total | Decimal |
| statut | Choice |
| lignes | Liste |
| created_at | DateTime |

---

# 10. Structure des lignes de facture

Chaque facture contient les produits vendus.

Exemple :

```json
[
    {
        "produit":"Coca Cola",
        "quantite":2,
        "prix_unitaire":500,
        "sous_total":1000
    },
    {
        "produit":"Riz 5kg",
        "quantite":1,
        "prix_unitaire":5000,
        "sous_total":5000
    }
]
```

---

# 11. Permissions

## CanUseFacturation

Autorise les utilisateurs ayant accès au module de facturation.

Utilisé pour :

- Paramètres de facturation
- Création de facture
- Consultation d'une facture

---

## IsAdminOrGerant

Autorise :

```
ADMIN
GERANT
```

Utilisé pour :

- Liste des factures

---

# 12. Flux métier

```
Vente réalisée

↓

Choix de la vente

↓

Création de la facture

↓

Association du client

↓

Association du mode de paiement

↓

Association du caissier

↓

Récupération des lignes de vente

↓

Calcul du montant total

↓

Facture enregistrée

↓

Consultation ou impression
```

---

# 13. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| GET | invoice-settings/ | Paramètres de facturation |
| POST | invoices/create/ | Générer une facture |
| GET | invoices/ | Liste des factures |
| GET | invoices/<id>/ | Détail d'une facture |

---

# 14. État du module

✅ Paramètres de facturation

✅ Génération automatique des factures

✅ Association d'une vente

✅ Association du client

✅ Association du caissier

✅ Association du mode de paiement

✅ Affichage des lignes de vente

✅ Consultation des factures

---

# 15. Améliorations futures

- Génération automatique du numéro de facture (FAC-2026-000001)
- Impression PDF
- Envoi par e-mail
- Téléchargement PDF
- Signature électronique
- QR Code de vérification
- Annulation de facture
- Facture d'avoir
- Recherche multicritère
- Filtre par client
- Filtre par période