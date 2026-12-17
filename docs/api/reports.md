# PROJET FACTURATION

# Documentation API - Module Reports

Version : 1.0.0

## Description

Le module **Reports** fournit les statistiques et indicateurs de performance du logiciel de facturation.

Il permet de :

- Consulter le tableau de bord
- Consulter les produits les plus vendus
- Consulter les produits en stock faible
- Gérer les objectifs de vente

---

# 1. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Django | Framework Backend |
| Django REST Framework | API REST |
| Services Python | Calcul des statistiques |
| PostgreSQL / SQLite | Base de données |

---

# 2. Structure du module

```
reports/

│
├── models.py
├── serializers.py
├── services.py
├── views.py
├── permissions.py
├── urls.py
└── tests.py
```

---

# 3. Base URL

Toutes les routes utilisent :

```
/api/reports/
```

Exemple :

```
http://localhost:8000/api/reports/dashboard/
```

---

# 4. Tableau de bord

Le tableau de bord regroupe les principaux indicateurs du système.

Il affiche :

- Chiffre d'affaires du jour
- Nombre de ventes du jour
- Bénéfice
- Total des achats
- Nombre de produits en stock faible

---

# 5. Consulter le tableau de bord

## Endpoint

```
GET /api/reports/dashboard/
```

---

## Description

Retourne les statistiques principales calculées à partir des services métiers.

Les données proviennent des fonctions :

```python
chiffre_affaire_jour()
ventes_du_jour()
benefice()
total_achats()
stock_faible()
```

---

## Permission

```python
IsAdminOrGerant
```

---

## Response

```json
{
    "chiffre_affaire": 350000,
    "ventes": 42,
    "benefice": 98000,
    "achats": 210000,
    "stock_faible": 8
}
```

---

# 6. Produits populaires

## Endpoint

```
GET /api/reports/produits-populaires/
```

---

## Description

Retourne les produits les plus vendus.

Les données sont calculées par :

```python
produits_populaires()
```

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
        "produit":"Coca Cola",
        "quantite_vendue":185
    },
    {
        "produit":"Riz 5kg",
        "quantite_vendue":96
    }
]
```

> La structure exacte dépend de la fonction `produits_populaires()` définie dans `services.py`.

---

# 7. Produits en stock faible

## Endpoint

```
GET /api/reports/stock-faible/
```

---

## Description

Retourne les produits dont la quantité est inférieure au seuil minimum.

Les données proviennent de :

```python
stock_faible()
```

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
        "nom":"Sucre",
        "stock":3
    },
    {
        "nom":"Huile",
        "stock":2
    }
]
```

---

# 8. Objectifs de vente

Le système permet de définir des objectifs commerciaux.

Ces objectifs peuvent être utilisés pour suivre les performances de l'entreprise.

---

# 9. Liste des objectifs

## Endpoint

```
GET /api/reports/objectifs/
```

---

## Description

Retourne tous les objectifs enregistrés.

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
        "objectif":5000000,
        "periode":"Juillet 2026"
    }
]
```

> Les champs exacts dépendent du modèle `ObjectifVente`, puisque le sérialiseur utilise `fields = "__all__"`.

---

# 10. Créer un objectif

## Endpoint

```
POST /api/reports/objectifs/create/
```

---

## Description

Permet d'enregistrer un nouvel objectif de vente.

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
    "objectif":5000000,
    "periode":"Août 2026"
}
```

Les champs envoyés doivent correspondre au modèle `ObjectifVente`.

---

## Response

Code :

```
201 CREATED
```

```json
{
    "id":2,
    "objectif":5000000,
    "periode":"Août 2026"
}
```

---

# 11. Sérialiseurs

## DashboardSerializer

Ce sérialiseur représente les statistiques du tableau de bord.

### Champs

| Champ | Type |
|---|---|
| chiffre_affaire | Decimal |
| ventes | Integer |
| benefice | Decimal |
| achats | Decimal |
| stock_faible | Integer |

---

## ObjectifVenteSerializer

Modèle :

```python
ObjectifVente
```

Configuration :

```python
fields = "__all__"
```

Tous les champs du modèle sont retournés automatiquement.

---

# 12. Permissions

## IsAdminOrGerant

Autorise :

```
ADMIN
GERANT
```

Utilisé pour :

- Tableau de bord
- Produits populaires
- Stock faible
- Liste des objectifs
- Création d'un objectif

---

# 13. Flux métier

```
Administrateur / Gérant

↓

Ouverture du tableau de bord

↓

Calcul des statistiques

↓

Affichage :

• Chiffre d'affaires

• Nombre de ventes

• Bénéfice

• Achats

• Stock faible

↓

Consultation des produits populaires

↓

Suivi des objectifs
```

---

# 14. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| GET | dashboard/ | Tableau de bord |
| GET | produits-populaires/ | Produits les plus vendus |
| GET | stock-faible/ | Produits en stock faible |
| GET | objectifs/ | Liste des objectifs |
| POST | objectifs/create/ | Créer un objectif |

---

# 15. État du module

✅ Tableau de bord

✅ Chiffre d'affaires du jour

✅ Nombre de ventes

✅ Calcul du bénéfice

✅ Total des achats

✅ Produits populaires

✅ Produits en stock faible

✅ Gestion des objectifs de vente

---

# 16. Améliorations futures

- Rapport journalier
- Rapport hebdomadaire
- Rapport mensuel
- Rapport annuel
- Export PDF
- Export Excel
- Graphiques de ventes
- Graphiques de bénéfices
- Comparaison entre périodes
- Classement des meilleurs clients
- Classement des meilleurs produits
- Prévisions de ventes