# Essai du salon

Dans l’administration du logiciel (`/admin/`), ouvrez **Configuration entreprise**.

- Cochez ensemble **Activer l’essai de 3 jours** et **Bloquer après les 3 jours** pour démarrer l’essai au prochain accès au logiciel.
- Après paiement, décochez les deux cases. Le logiciel reste alors accessible sans limite de durée.
- Si l’essai expire avant le paiement, connectez-vous à `/admin/` et décochez les deux cases. L’administration reste accessible pendant le blocage.

Si une seule case est cochée, l’accès est bloqué jusqu’à ce que les deux cases soient soit cochées, soit décochées.

Pendant l’essai, une alerte temporaire s’affiche au début, puis toutes les 30 minutes. Quand il reste 3 heures ou moins, elle revient toutes les 15 minutes. L’alerte disparaît automatiquement après quelques secondes.
