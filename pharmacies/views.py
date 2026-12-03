from rest_framework import viewsets
from .models import Pharmacy, Medicine, Stock
from .serializers import PharmacySerializer, MedicineSerializer, StockSerializer


class PharmacyViewSet(viewsets.ModelViewSet):
    queryset = Pharmacy.objects.all()
    serializer_class = PharmacySerializer
    filterset_fields = ["city", "neighborhood", "is_on_duty"]
    search_fields = ["name", "address"]


class MedicineViewSet(viewsets.ModelViewSet):
    queryset = Medicine.objects.all()
    serializer_class = MedicineSerializer
    search_fields = ["name", "generic_name"]


class StockViewSet(viewsets.ModelViewSet):
    queryset = Stock.objects.select_related("pharmacy", "medicine").filter(quantity__gt=0)
    serializer_class = StockSerializer
    filterset_fields = ["pharmacy__city", "pharmacy__neighborhood", "pharmacy__is_on_duty"]
    search_fields = ["medicine__name", "medicine__generic_name"]