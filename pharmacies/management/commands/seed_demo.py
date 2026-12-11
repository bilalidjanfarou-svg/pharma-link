import random

from django.core.management.base import BaseCommand
from datetime import timedelta

from django.utils import timezone

from pharmacies.models import Pharmacy, Medicine, Stock, Reservation

# région -> ville -> quartiers
LOCATIONS = {
    "maritime": {
        "Lomé": ["Tokoin", "Hédzranawoé", "Adidogomé", "Bè", "Agoè", "Nyékonakpoè", "Kodjoviakopé"],
        "Aného": ["Centre-ville", "Marché"],
        "Tsévié": ["Centre-ville", "Gare"],
        "Vogan": ["Centre-ville", "Marché"],
        "Tabligbo": ["Centre-ville", "Marché"],
    },
    "plateaux": {
        "Atakpamé": ["Centre-ville", "Marché", "Gare"],
        "Kpalimé": ["Centre-ville", "Marché", "Gare"],
        "Notsé": ["Centre-ville", "Marché"],
        "Badou": ["Centre-ville", "Marché"],
        "Amlamé": ["Centre-ville", "Marché"],
    },
    "centrale": {
        "Sokodé": ["Centre-ville", "Marché", "Gare"],
        "Tchamba": ["Centre-ville", "Marché"],
        "Sotouboua": ["Centre-ville", "Marché"],
        "Blitta": ["Centre-ville", "Gare"],
    },
    "kara": {
        "Kara": ["Centre-ville", "Marché", "Gare"],
        "Bassar": ["Centre-ville", "Marché"],
        "Niamtougou": ["Centre-ville", "Marché"],
        "Bafilo": ["Centre-ville", "Marché"],
    },
    "savanes": {
        "Dapaong": ["Centre-ville", "Marché", "Gare"],
        "Mango": ["Centre-ville", "Marché"],
        "Cinkassé": ["Centre-ville", "Frontière"],
    },
}

SUFFIXES = [
    "du Marché", "de la Paix", "de l'Espoir", "Saint-Joseph",
    "du Carrefour", "de la Gare", "Moderne", "de la Providence",
]

# nom, nom générique, dosage, forme, prix de base en FCFA (valeurs de démonstration)
MEDICINES = [
    ("Paracétamol", "Paracétamol", "500 mg", "Comprimé", 1000),
    ("Paracétamol sirop", "Paracétamol", "120 mg/5 ml", "Sirop", 1500),
    ("Amoxicilline", "Amoxicilline", "500 mg", "Gélule", 2500),
    ("Artéméther-Luméfantrine", "Artéméther-Luméfantrine", "20/120 mg", "Comprimé", 2000),
    ("Ibuprofène", "Ibuprofène", "400 mg", "Comprimé", 1500),
    ("Sels de réhydratation orale", "SRO", "", "Sachet", 300),
    ("Métronidazole", "Métronidazole", "500 mg", "Comprimé", 1200),
    ("Cotrimoxazole", "Sulfaméthoxazole-triméthoprime", "480 mg", "Comprimé", 1000),
    ("Albendazole", "Albendazole", "400 mg", "Comprimé", 800),
    ("Zinc", "Sulfate de zinc", "20 mg", "Comprimé dispersible", 1000),
    ("Oméprazole", "Oméprazole", "20 mg", "Gélule", 2000),
    ("Diclofénac", "Diclofénac", "50 mg", "Comprimé", 1500),
    ("Cétirizine", "Cétirizine", "10 mg", "Comprimé", 1200),
    ("Salbutamol", "Salbutamol", "100 µg", "Inhalateur", 3500),
    ("Fer + acide folique", "Fer-acide folique", "200/0,4 mg", "Comprimé", 1000),
    ("Vitamine C", "Acide ascorbique", "500 mg", "Comprimé", 1000),
    ("Ciprofloxacine", "Ciprofloxacine", "500 mg", "Comprimé", 2500),
    ("Loratadine", "Loratadine", "10 mg", "Comprimé", 1500),
    ("Sérum physiologique", "Chlorure de sodium", "0,9 %", "Unidose", 500),
]


class Command(BaseCommand):
    help = "Ajoute des pharmacies, médicaments et stocks de démonstration (5 régions du Togo)."

    def handle(self, *args, **options):
        rng = random.Random(42)

        medicines = []
        for name, generic, dosage, form, base in MEDICINES:
            med, _ = Medicine.objects.get_or_create(
                name=name,
                dosage=dosage,
                defaults={"generic_name": generic, "form": form},
            )
            medicines.append((med, base))

        index = 0
        pharmacy_count = 0
        for region, cities in LOCATIONS.items():
            for city, neighborhoods in cities.items():
                for neighborhood in neighborhoods:
                    suffix = SUFFIXES[index % len(SUFFIXES)]
                    index += 1
                    pharmacy, _ = Pharmacy.objects.get_or_create(
                        name=f"Pharmacie {suffix}",
                        city=city,
                        defaults={
                            "region": region,
                            "neighborhood": neighborhood,
                            "is_on_duty": rng.random() < 0.2,
                        },
                    )
                    pharmacy_count += 1

                    for med, base in rng.sample(medicines, rng.randint(9, 14)):
                        price = round(base * rng.uniform(0.9, 1.15) / 25) * 25
                        Stock.objects.update_or_create(
                            pharmacy=pharmacy,
                            medicine=med,
                            defaults={
                                "quantity": rng.choice([0, 2, 3, 4, 8, 15, 25, 40, 60]),
                                "price_fcfa": price,
                            },
                        )

    # Réservations de démonstration (30 derniers jours)
        Reservation.objects.filter(customer_name__startswith="Démo ").delete()
        now = timezone.now()
        available = list(Stock.objects.filter(quantity__gt=0))
        for i in range(160):
            stock = rng.choice(available)
            reservation = Reservation.objects.create(
                stock=stock,
                customer_name=f"Démo {i + 1}",
                customer_phone="00 00 00 00",
                quantity=rng.randint(1, min(3, stock.quantity)),
                status=rng.choices(["pending", "confirmed", "cancelled"], weights=[25, 60, 15])[0],
            )
            days_ago = int(rng.triangular(0, 29, 5))
            Reservation.objects.filter(pk=reservation.pk).update(
                created_at=now - timedelta(days=days_ago, hours=rng.randint(0, 23))
            )

        self.stdout.write(self.style.SUCCESS(
            f"{pharmacy_count} pharmacies et {len(medicines)} médicaments de démonstration prêts."
        ))