import csv
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError

from pharmacies.models import Pharmacy

REGIONS = {code for code, _ in Pharmacy.REGION_CHOICES}


class Command(BaseCommand):
    help = "Importe les pharmacies depuis un fichier CSV (séparateur ;)."

    def add_arguments(self, parser):
        parser.add_argument("csv_path", help="Chemin du fichier CSV")
        parser.add_argument(
            "--replace-demo",
            action="store_true",
            help="Supprime d'abord les pharmacies sans compte propriétaire (données de démo)",
        )

    def handle(self, *args, **options):
        path = Path(options["csv_path"])
        if not path.exists():
            raise CommandError(f"Fichier introuvable : {path}")

        if options["replace_demo"]:
            deleted, _ = Pharmacy.objects.filter(owner__isnull=True).delete()
            self.stdout.write(f"{deleted} objets de démonstration supprimés (pharmacies, stocks, réservations).")

        created = updated = 0
        with path.open(encoding="utf-8-sig", newline="") as f:
            for line_no, row in enumerate(csv.DictReader(f, delimiter=";"), start=2):
                region = row["region"].strip()
                if region not in REGIONS:
                    raise CommandError(f"Ligne {line_no} : région inconnue « {region} »")
                _, was_created = Pharmacy.objects.update_or_create(
                    name=row["name"].strip(),
                    city=row["city"].strip(),
                    defaults={
                        "region": region,
                        "neighborhood": row["neighborhood"].strip(),
                        "phone": row["phone"].strip(),
                    },
                )
                if was_created:
                    created += 1
                else:
                    updated += 1

        self.stdout.write(self.style.SUCCESS(f"{created} pharmacies créées, {updated} mises à jour."))