from rest_framework import serializers
from .models import Pharmacy, Medicine, Stock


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