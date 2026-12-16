from django.db import models
from django.conf import settings
from django.utils import timezone


class Pharmacy(models.Model):
    REGION_CHOICES = [
        ("savanes", "Savanes"),
        ("kara", "Kara"),
        ("centrale", "Centrale"),
        ("plateaux", "Plateaux"),
        ("maritime", "Maritime"),
    ]
    name = models.CharField(max_length=150)
    region = models.CharField(max_length=20, choices=REGION_CHOICES, default="maritime")
    city = models.CharField(max_length=80, default="Lomé")
    neighborhood = models.CharField(max_length=100, blank=True)
    address = models.CharField(max_length=255, blank=True)
    phone = models.CharField(max_length=30, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    is_on_duty = models.BooleanField(default=False)  # pharmacie de garde
    duty_until = models.DateTimeField(null=True, blank=True)  # fin de la garde en cours
    opening_time = models.TimeField(null=True, blank=True)  # heure d'ouverture
    closing_time = models.TimeField(null=True, blank=True)  # heure de fermeture
    open_sunday = models.BooleanField(default=False)
    owner = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="pharmacy",
    )  # compte qui gère cette pharmacie

    class Meta:
        verbose_name_plural = "pharmacies"

    def __str__(self):
        return f"{self.name} ({self.city})"

    def is_open_now(self):
        """True ou False, ou None si les horaires ne sont pas renseignés."""
        if self.is_on_duty:
            return True
        if not self.opening_time or not self.closing_time:
            return None
        now = timezone.localtime()
        if now.weekday() == 6 and not self.open_sunday:
            return False
        current = now.time()
        if self.closing_time > self.opening_time:
            return self.opening_time <= current < self.closing_time
        return current >= self.opening_time or current < self.closing_time

    


class Medicine(models.Model):
    name = models.CharField(max_length=150)           # ex : Doliprane
    generic_name = models.CharField(max_length=150, blank=True)  # ex : Paracétamol
    dosage = models.CharField(max_length=50, blank=True)         # ex : 500 mg
    form = models.CharField(max_length=50, blank=True)           # comprimé, sirop...

    def __str__(self):
        return f"{self.name} {self.dosage}".strip()


class Stock(models.Model):
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, related_name="stocks")
    medicine = models.ForeignKey(Medicine, on_delete=models.CASCADE, related_name="stocks")
    quantity = models.PositiveIntegerField(default=0)
    price_fcfa = models.PositiveIntegerField()
    updated_at = models.DateTimeField(auto_now=True)  # fraîcheur de l'info

    class Meta:
        unique_together = ("pharmacy", "medicine")  # un seul stock par couple

    def __str__(self):
        return f"{self.medicine} @ {self.pharmacy} ({self.quantity})"

class Reservation(models.Model):
    STATUS_CHOICES = [
        ("pending", "En attente"),
        ("confirmed", "Confirmée"),
        ("cancelled", "Annulée"),
    ]

    stock = models.ForeignKey(Stock, on_delete=models.CASCADE, related_name="reservations")
    customer_name = models.CharField(max_length=100)
    customer_phone = models.CharField(max_length=30)
    quantity = models.PositiveIntegerField(default=1)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.customer_name} → {self.stock} ({self.get_status_display()})"
    
class Report(models.Model):
    REASON_CHOICES = [
        ("phone", "Numéro de téléphone incorrect"),
        ("closed", "Pharmacie fermée ou introuvable"),
        ("location", "Localisation incorrecte"),
        ("stock", "Stock ou prix incorrect"),
        ("other", "Autre problème"),
    ]

    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, related_name="reports")
    reason = models.CharField(max_length=10, choices=REASON_CHOICES)
    message = models.CharField(max_length=300, blank=True)
    resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.pharmacy} : {self.get_reason_display()}"










