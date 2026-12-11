import random
from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from pharmacies.models import Pharmacy, Medicine, Stock, Reservation
from .seed_demo import MEDICINES


class Command(BaseCommand):
    help = "Génère des stocks et des réservations FICTIFS (démonstration uniquement)."

    def handle(self, *args, **options):
        rng = random.Random(7)

        medicines = []
        for name, generic, dosage, form, base in MEDICINES:
            med, _ = Medicine.objects.get_or_create(
                name=name,
                dosage=dosage,
                defaults={"generic_name": generic, "form": form},
            )
            medicines.append((med, base))

        # Stocks fictifs pour les pharmacies qui n'en ont pas encore
        for pharmacy in Pharmacy.objects.all():
            if pharmacy.stocks.exists():
                continue
            for med, base in rng.sample(medicines, rng.randint(9, 14)):
                Stock.objects.create(
                    pharmacy=pharmacy,
                    medicine=med,
                    quantity=rng.choice([0, 2, 3, 4, 8, 15, 25, 40, 60]),
                    price_fcfa=round(base * rng.uniform(0.9, 1.15) / 25) * 25,
                )

        # Réservations fictives sur 30 jours
        Reservation.objects.filter(customer_name__startswith="Démo ").delete()
        now = timezone.now()
        available = list(Stock.objects.filter(quantity__gt=0))
        for i in range(160 if available else 0):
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

        self.stdout.write(self.style.SUCCESS("Stocks et réservations fictifs prêts."))