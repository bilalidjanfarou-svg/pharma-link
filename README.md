# Pharma-Link

Plateforme web qui permet de trouver en temps réel les pharmacies qui ont un médicament en stock.

## Problème

Quand un patient cherche un médicament, il doit souvent faire le tour de plusieurs pharmacies. Pharma-Link lui montre directement où le produit est disponible, à quel prix et à quelle distance.

## Fonctionnalités prévues

- Recherche de médicaments par nom ou nom générique
- Liste des pharmacies qui ont le produit en stock, avec prix en FCFA
- Pharmacies de garde
- Date de dernière mise à jour du stock
- Réservation et appel de la pharmacie
- Espace pharmacie pour gérer son stock

## Technologies

- Backend : Python, Django, Django REST Framework
- Frontend : React
- Base de données : SQLite (développement)

## Installation du backend

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API : http://127.0.0.1:8000/api/stocks/

## Statut

Projet en cours de développement.