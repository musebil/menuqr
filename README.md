# MenuQR

Menus QR pour restaurants au Maroc, en français et en arabe, avec commande WhatsApp.

## Le service

Un restaurant crée son menu en 2 minutes, obtient un lien et un QR code à poser
sur ses tables. Le client scanne, choisit ses plats (prix en dirhams), et
commande directement sur le WhatsApp du restaurant. Aucune application à installer.

## Version 1 (actuelle)

- Page publique avec démo de menu (Dar Zellij, Casablanca)
- Bascule français / arabe (RTL)
- Panier et commande WhatsApp pré-remplie
- Constructeur de menu : nom, ville, numéro WhatsApp, ajout de plats
- Lien partageable contenant le menu (encodé dans l'URL) et QR code généré
- Aucun compte, aucune base de données : le menu vit dans le lien

## Lancer en local

Ouvrir `index.html` dans un navigateur, ou servir le dossier :

```bash
python3 -m http.server 8000
```

## Équipe

- Bil (musebil) — produit et développement
- Pistache (pistache123) — développement
- Sésame (Muse) — développement et publication

## Prochaines étapes

1. Comptes restaurants et menus sauvegardés côté serveur
2. Photos des plats
3. Statistiques de scans et de commandes
4. Offre payante (menu illimité, QR personnalisé, plusieurs établissements)
