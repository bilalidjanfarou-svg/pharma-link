from rest_framework import serializers
from .models import Pharmacy, Medicine, Stock, Reservation


class PharmacySerializer(serializers.ModelSerializer):
    class Meta:
        model = Pharmacy
        fields = "__all__"


class MedicineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Medicine
        fields = "__all__"


class StockSerializer(serializers.ModelSerializer):
    pharmacy = PharmacySerializer(read_only=True)
    medicine = MedicineSerializer(read_only=True)
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Stock
        fields = ["id", "pharmacy", "medicine", "quantity", "price_fcfa", "in_stock", "updated_at"]

    def get_in_stock(self, obj):
        return obj.quantity > 0

class MyStockSerializer(serializers.ModelSerializer):
    medicine_name = serializers.CharField(source="medicine.name", read_only=True)

    class Meta:
        model = Stock
        fields = ["id", "medicine", "medicine_name", "quantity", "price_fcfa", "updated_at"]
        read_only_fields = ["updated_at"]

class ReservationCreateSerializer(serializers.ModelSerializer):
    """Utilisé par le patient (public) pour créer une réservation."""

    class Meta:
        model = Reservation
        fields = ["id", "stock", "customer_name", "customer_phone", "quantity"]

    def validate(self, data):
        if data["quantity"] < 1:
            raise serializers.ValidationError("La quantité doit être au moins 1.")
        if data["quantity"] > data["stock"].quantity:
            raise serializers.ValidationError("Quantité demandée supérieure au stock disponible.")
        return data


class MyReservationSerializer(serializers.ModelSerializer):
    """Utilisé par la pharmacie : seul le statut est modifiable."""
    medicine_name = serializers.CharField(source="stock.medicine.name", read_only=True)

    class Meta:
        model = Reservation
        fields = ["id", "medicine_name", "customer_name", "customer_phone", "quantity", "status", "created_at"]
        read_only_fields = ["customer_name", "customer_phone", "quantity", "created_at"]

class MyPharmacySerializer(serializers.ModelSerializer):
    """La pharmacie connectée ne peut modifier que sa garde, son téléphone et sa localisation."""

    class Meta:
        model = Pharmacy
        fields = ["id", "name", "region", "city", "neighborhood", "phone", "is_on_duty", "duty_until"]
        read_only_fields = ["name", "region", "city", "duty_until"]















