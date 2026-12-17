# PROJET FACTURATION

# Documentation API - Module Purchases

Version : 1.0.0

## Description

Le module **Purchases** permet la gestion des achats auprès des fournisseurs.

Dans sa version actuelle, il permet principalement de gérer les fournisseurs utilisés lors des achats. Le module est conçu pour être étendu avec la création et le suivi des achats.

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
purchases/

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
/api/purchases/
```

Exemple :

```
http://localhost:8000/api/purchases/suppliers/
```

---

# 4. Gestion des fournisseurs

Les fournisseurs représentent les entreprises ou personnes auprès desquelles les produits sont achetés.

Exemples :

- Société Coca-Cola
- Grand Moulin du Mali
- Fournisseur Riz Mali
- Import Export SARL

---

# 5. Liste des fournisseurs

## Endpoint

```
GET /api/purchases/suppliers/
```

---

## Description

Retourne la liste complète des fournisseurs enregistrés.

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
        "nom":"Grand Moulin du Mali",
        "telephone":"70000000",
        "email":"contact@gmm.ml"
    }
]
```

---

# 6. Créer un fournisseur

## Endpoint

```
POST /api/purchases/suppliers/
```

---

## Description

Permet d'ajouter un nouveau fournisseur.

---

## Permission

```python
IsAdminOrGerant
```

---

## Body Request

```json
{
    "nom":"Grand Moulin du Mali",
    "telephone":"70000000",
    "email":"contact@gmm.ml",
    "adresse":"Bamako"
}
```

> Les champs envoyés dépendent du modèle `Fournisseur`.

---

## Response

Code :

```
201 CREATED
```

```json
{
    "id":1,
    "nom":"Grand Moulin du Mali"
}
```

---

# 7. Sérialiseurs

## FournisseurSerializer

Modèle :

```python
Fournisseur
```

Configuration :

```python
fields = "__all__"
```

Le sérialiseur retourne tous les champs du modèle.

---

## LigneAchatSerializer

Modèle :

```python
LigneAchat
```

Configuration :

```python
fields = "__all__"
```

Chaque ligne représente un produit acheté.

---

## AchatSerializer

Modèle :

```python
Achat
```

### Champs

| Champ | Type |
|---|---|
| id | Integer |
| numero | String |
| fournisseur | ForeignKey |
| fournisseur_nom | String |
| montant_total | Decimal |
| statut | Choice |
| date_achat | Date |
| lignes | Liste |

Chaque achat contient automatiquement la liste de ses lignes grâce au champ :

```python
lignes = LigneAchatSerializer(
    many=True,
    read_only=True
)
```

---

# 8. Permissions

## IsAdminOrGerant

Autorise :

```
ADMIN
GERANT
```

Utilisé pour :

- Liste des fournisseurs
- Création des fournisseurs

---

# 9. Flux métier

```
Administrateur / Gérant

↓

Création d'un fournisseur

↓

Enregistrement

↓

Utilisation du fournisseur

↓

Création d'un achat

↓

Ajout des produits achetés

↓

Mise à jour du stock
```

---

# 10. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| GET | suppliers/ | Liste des fournisseurs |
| POST | suppliers/ | Créer un fournisseur |

> Les endpoints de gestion des achats (création, détail, modification, suppression) ne sont pas encore implémentés dans la version actuelle du module.

---

# 11. État du module

✅ Gestion des fournisseurs

✅ Liste des fournisseurs

✅ Création des fournisseurs

✅ Sérialiseur des achats

✅ Sérialiseur des lignes d'achat

---

# 12. Améliorations futures

- Création d'un achat
- Détail d'un achat
- Modification d'un achat
- Suppression d'un achat
- Historique des achats
- Recherche des fournisseurs
- Recherche des achats
- Réception partielle des commandes
- Génération automatique des numéros d'achat
- Importation des achats depuis Excel
- Export PDF / Excel