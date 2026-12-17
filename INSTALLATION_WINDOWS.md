# Installation Windows — Ma Cave

## Pour la personne qui installe le logiciel

1. Installez Python 3.12 sur l’ordinateur Windows et cochez **Add Python to PATH**.
2. Copiez le dossier complet du logiciel sur l’ordinateur. Pour une première installation sans données de démonstration, ne copiez pas `core/db.sqlite3`.
3. Vérifiez que les fichiers `Installer_Ma_Cave.bat`, `Lancer_Ma_Cave.bat`, le dossier `core` et `assets/ma_cave.ico` sont ensemble à la racine du dossier.
4. Double-cliquez sur `Installer_Ma_Cave.bat`. Une connexion Internet est nécessaire pour télécharger les composants du logiciel.
5. À la première installation, créez le compte administrateur demandé. Conservez son identifiant et son mot de passe.
6. Un raccourci **Ma Cave** avec son icône est créé sur le Bureau.

## Pour la gérante

Double-cliquez sur **Ma Cave** sur le Bureau. Le navigateur ouvre la page de connexion à l’adresse locale de l’ordinateur. Connectez-vous avec les identifiants qui vous ont été remis.

La fenêtre **Ma Cave - serveur local** doit rester ouverte pendant l’utilisation. Pour arrêter le logiciel, fermez cette fenêtre. Les données sont conservées dans `core/db.sqlite3` ; ne supprimez pas ce fichier.

## Conservation des données

Le lanceur ne supprime et ne réinitialise jamais la base. Gardez une copie de sauvegarde régulière de `core/db.sqlite3`. Si vous installez une mise à jour sur un ordinateur qui contient déjà les données de la cave, conservez sa base existante.

L’application écoute uniquement sur `127.0.0.1` : elle est accessible depuis l’ordinateur où elle est installée, pas depuis les autres appareils du réseau. Une connexion Internet reste nécessaire pour charger les styles, les icônes et les graphiques hébergés par les bibliothèques web du logiciel.

Après avoir créé le salon, l’administrateur peut ouvrir `/admin/`, puis la
configuration de l’entreprise. Cochez **Activer l’essai de 3 jours** et
**Bloquer après les 3 jours** ensemble pour démarrer l’essai à la prochaine
ouverture du logiciel. Après paiement, décochez les deux cases pour rendre
l’accès permanent. L’administration Django reste accessible même après
l’expiration de l’essai.
