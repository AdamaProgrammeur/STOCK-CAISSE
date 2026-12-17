# PROJET FACTURATION

# Documentation API - Module Security

Version : 1.0.0

## Description

Le module **Security** regroupe les fonctionnalités liées à la sécurité de l'application.

Dans sa version actuelle, il permet de :

- Effectuer une sauvegarde de la base de données
- Gérer les journaux d'actions (JournalAction)
- Gérer l'historique des sauvegardes (Sauvegarde)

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
security/

│
├── models.py
├── serializers.py
├── services.py
├── permissions.py
├── views.py
├── urls.py
└── tests.py
```

---

# 3. Base URL

Toutes les routes utilisent :

```
/api/security/
```

Exemple :

```
http://localhost:8000/api/security/backup/
```

---

# 4. Sauvegarde de la base de données

Le système permet à l'administrateur de créer une sauvegarde complète de la base de données.

La sauvegarde est générée par le service :

```python
backup_database()
```

Ce service crée un fichier de sauvegarde et retourne son nom ou son chemin.

---

# 5. Créer une sauvegarde

## Endpoint

```
POST /api/security/backup/
```

---

## Description

Lance une sauvegarde complète de la base de données.

Une fois la sauvegarde terminée, l'API retourne le nom ou le chemin du fichier généré.

---

## Permission

```python
IsAdmin
```

Seuls les administrateurs peuvent effectuer une sauvegarde.

---

## Header

```
Authorization: Bearer access_token
```

---

## Body Request

Aucun paramètre n'est requis.

```json
{}
```

---

## Response

Code :

```
200 OK
```

Exemple :

```json
{
    "message":"Sauvegarde créée",
    "fichier":"backup_20260730_220530.sql"
}
```

ou

```json
{
    "message":"Sauvegarde créée",
    "fichier":"/backups/backup_20260730_220530.sql"
}
```

Selon ce que retourne la fonction `backup_database()`.

---

# 6. Sérialiseurs

## JournalActionSerializer

Modèle :

```python
JournalAction
```

Configuration :

```python
fields = "__all__"
```

Ce sérialiseur représente les actions réalisées dans le système.

Exemples :

- Connexion
- Déconnexion
- Création d'un produit
- Modification d'une vente
- Suppression d'un client
- Sauvegarde de la base

---

## SauvegardeSerializer

Modèle :

```python
Sauvegarde
```

Configuration :

```python
fields = "__all__"
```

Ce sérialiseur représente les sauvegardes enregistrées dans le système.

---

# 7. Permissions

## IsAdmin

Autorise uniquement :

```
ADMIN
```

Utilisé pour :

- Création d'une sauvegarde

---

# 8. Flux métier

```
Administrateur

↓

Demande de sauvegarde

↓

Appel de backup_database()

↓

Création du fichier

↓

Enregistrement de la sauvegarde

↓

Retour du nom du fichier
```

---

# 9. Résumé des endpoints

| Méthode | URL | Fonction |
|---|---|---|
| POST | backup/ | Créer une sauvegarde de la base de données |

---

# 10. État du module

✅ Sauvegarde de la base de données

✅ Gestion des journaux d'actions (modèles)

✅ Gestion des sauvegardes (modèles)

---

# 11. Améliorations futures

- Téléchargement de la sauvegarde
- Restauration de la base de données
- Sauvegarde automatique planifiée
- Sauvegarde dans le cloud
- Chiffrement des sauvegardes
- Journal détaillé des actions utilisateur
- Consultation des journaux d'actions
- Liste des sauvegardes
- Suppression d'une sauvegarde
- Export des journaux de sécurité