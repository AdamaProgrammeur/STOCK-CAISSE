from types import SimpleNamespace

from django.test import TestCase
from rest_framework.exceptions import ValidationError

from accounts.models import User
from products.models import Categorie, Produit
from stocks.models import MouvementStock, Stock

from .models import Achat, Fournisseur
from .serializers import AchatSerializer


class ReceptionAchatStockTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(username="gerante", password="test")
        self.categorie = Categorie.objects.create(nom="Boissons")
        self.produit = Produit.objects.create(
            nom="Jus",
            code_barre="JUS-001",
            categorie=self.categorie,
            prix_achat="250",
            prix_vente="400",
        )
        self.fournisseur = Fournisseur.objects.create(nom="Grossiste")
        self.context = {"request": SimpleNamespace(user=self.user)}

    def creer_achat_recu(self):
        serializer = AchatSerializer(
            data={
                "numero": "A-001",
                "fournisseur": self.fournisseur.pk,
                "statut": "RECU",
                "lignes": [{
                    "produit": self.produit.pk,
                    "quantite": 12,
                    "prix_achat": "250",
                }],
            },
            context=self.context,
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)
        return serializer.save(utilisateur=self.user)

    def test_reception_ajoute_au_stock_et_journalise_le_mouvement(self):
        self.creer_achat_recu()

        self.assertEqual(Stock.objects.get(produit=self.produit).quantite, 12)
        mouvement = MouvementStock.objects.get(produit=self.produit)
        self.assertEqual(mouvement.type_mouvement, MouvementStock.ENTREE)
        self.assertEqual(mouvement.quantite, 12)
        self.assertEqual(mouvement.utilisateur, self.user)

    def test_annulation_achat_recu_retire_le_stock(self):
        achat = self.creer_achat_recu()
        serializer = AchatSerializer(
            achat,
            data={"statut": "ANNULE"},
            partial=True,
            context=self.context,
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)
        serializer.save()

        self.assertEqual(Stock.objects.get(produit=self.produit).quantite, 0)
        self.assertEqual(MouvementStock.objects.count(), 2)

    def test_annulation_refuse_si_les_bouteilles_sont_deja_sorties(self):
        achat = self.creer_achat_recu()
        Stock.objects.filter(produit=self.produit).update(quantite=4)
        serializer = AchatSerializer(
            achat,
            data={"statut": "ANNULE"},
            partial=True,
            context=self.context,
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)

        with self.assertRaises(ValidationError):
            serializer.save()

        achat.refresh_from_db()
        self.assertEqual(achat.statut, "RECU")
        self.assertEqual(Stock.objects.get(produit=self.produit).quantite, 4)
        self.assertEqual(MouvementStock.objects.count(), 1)
