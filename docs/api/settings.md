# PROJET FACTURATION

# Documentation API - Module Settings

Version : 1.0.0

## Description

Le module **Settings** permet de gérer les paramètres généraux de l'application.

Il permet de :

- Configurer les informations de l'entreprise
- Gérer les imprimantes utilisées pour les tickets et les factures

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
settings/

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
/api/settings/
```

Exemple :

```
http://localhost:8000/api/settings/company/
```

---

# 4. Configuration de l'entreprise

Cette configuration contient les informations générales de l'entreprise utilisées dans tout le logiciel.

Exemples :

- Nom de l'entreprise
- Logo
- Adresse
- Téléphone
- Email
- NIF
- Devise
- Autres paramètres généraux

Les champs exacts dépendent du modèle `ConfigurationEntreprise`.

---

# 5. Consulter la configuration de l'entreprise

## Endpoint

```
GET /api/settings/company/<id>/
```

Exemple :

```
GET /api/settings/company/1/
```

---

## Description

Retourne la configuration d'une entreprise.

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
    "nom":"Ma Boutique",
    "telephone":"70000000",
    "adresse":"Bamako"
}
```

---

# 6. Modifier la configuration de l'entreprise

## Endpoint

```
PUT /api/settings/company/<id>/
```

ou

```
PATCH /api/settings/company/<id>/
```

---

## Description

Met à jour les informations générales de l'entreprise.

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
    "nom":"Ma Boutique SARL",
    "telephone":"76000000",
    "adresse":"ACI 2000"
}
```

---

## Response

```json
{
    "id":1,
    "nom":"Ma Boutique SARL",
    "telephone":"76000000",
    "adresse":"ACI 2000"
}
```

---

# 7. Configuration des imprimantes

Le système permet de gérer les imprimantes utilisées pour :

- Impression des tickets
- Impression des factures
- Impression des rapports

---

# 8. Liste des imprimantes

## Endpoint

```
GET /api/settings/printers/
```

---

## Description

Retourne la liste des imprimantes configurées.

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
        "nom":"EPSON TM-T20",
        "actif":true
    },
    {
        "id":2,
        "nom":"HP LaserJet",
        "actif":false
    }
]
```

> Les champs exacts dépendent du modèle `ConfigurationImprimante`.

---

# 9. Ajouter une imprimante

## Endpoint

```
POST /api/settings/printers/
```

---

## Description

Permet d'ajouter une nouvelle imprimante.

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
    "nom":"EPSON TM-T20",
    "adresse_ip":"192.168.1.50",
    "actif":true
}
```

Les champs doivent correspondre au modèle `ConfigurationImprimante`.

---

## Response

Code :

```
201 CREATED
```

```json
{
    "id":1,
    "nom":"EPSON TM-T20",
    "actif":true
}
```

---

# 10. Sérialiseurs

## ConfigurationEntrepriseSerializer

Modèle :

```python
ConfigurationEntreprise
```

Configuration :

```python
fields = "__all__"
```

Tous les champs du modèle sont retournés.

---

## ConfigurationImprimanteSerializer

Modèle :

```python
ConfigurationImprimante
```

Configuration :

```python
fields = "__all__"
```

Tous les champs du modèle sont retournés.

---

# 11. Permissions

## IsAdminOrGerant

Autorise :

```
ADMIN
GERANT
```

Utilisé pour :

- Consultation de la configuration de l'entreprise
- Modification de la configuration
- Gestion des imprimantes

---

# 12. Flux métier

```
Administrateur

↓

Configuration de l'entreprise

↓

Modification des informations

↓

Enregistrement

↓

Configuration des imprimantes

↓

Ajout d'une imprimante

↓

Utilisation lors des impressions
```

---

# 13. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| GET | company/<id>/ | Consulter la configuration |
| PUT / PATCH | company/<id>/ | Modifier la configuration |
| GET | printers/ | Liste des imprimantes |
| POST | printers/ | Ajouter une imprimante |

---

# 14. État du module

✅ Configuration de l'entreprise

✅ Modification de la configuration

✅ Gestion des imprimantes

✅ Ajout des imprimantes

---

# 15. Améliorations futures

- Gestion de plusieurs entreprises
- Définition d'une imprimante par défaut
- Test de connexion à une imprimante
- Suppression d'une imprimante
- Modification d'une imprimante
- Paramètres des tickets
- Paramètres des factures
- Sauvegarde et restauration des paramètres
- Gestion des devises
- Gestion des langues