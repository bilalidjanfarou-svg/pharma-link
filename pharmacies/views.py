from rest_framework import viewsets, permissions, generics
from rest_framework.exceptions import PermissionDenied, ValidationError
from .models import Pharmacy, Medicine, Stock, Reservation
from .serializers import (
    PharmacySerializer,
    MedicineSerializer,
    StockSerializer,
    MyStockSerializer,
    ReservationCreateSerializer,
    MyReservationSerializer,
)


class PharmacyViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pharmacy.objects.all()
    serializer_class = PharmacySerializer
    filterset_fields = ["region", "city", "neighborhood", "is_on_duty"]
    search_fields = ["name", "address"]


class MedicineViewSet(viewsets.ModelViewSet):
    queryset = Medicine.objects.all()
    serializer_class = MedicineSerializer
    search_fields = ["name", "generic_name"]


class StockViewSet(viewsets.ReadOnlyModelViewSet):
    """Recherche publique : uniquement les produits en stock."""
    queryset = Stock.objects.select_related("pharmacy", "medicine").filter(quantity__gt=0)
    serializer_class = StockSerializer
    filterset_fields = ["pharmacy__region", "pharmacy__city", "pharmacy__neighborhood", "pharmacy__is_on_duty"]
    search_fields = ["medicine__name", "medicine__generic_name"]
    ordering_fields = ["price_fcfa", "updated_at"]

class MyStockViewSet(viewsets.ModelViewSet):
    """Gestion du stock par la pharmacie connectée (uniquement le sien)."""
    serializer_class = MyStockSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Stock.objects.filter(pharmacy__owner=self.request.user).select_related("medicine")

    def perform_create(self, serializer):
        pharmacy = getattr(self.request.user, "pharmacy", None)
        if pharmacy is None:
            raise PermissionDenied("Aucune pharmacie n'est associée à ce compte.")
        if Stock.objects.filter(pharmacy=pharmacy, medicine=serializer.validated_data["medicine"]).exists():
            raise ValidationError("Ce médicament est déjà dans votre stock. Modifiez sa quantité.")
        serializer.save(pharmacy=pharmacy)

class ReservationCreateView(generics.CreateAPIView):
    """Le patient crée une réservation, sans compte."""
    queryset = Reservation.objects.all()
    serializer_class = ReservationCreateSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []  # ignore un éventuel ancien token dans le navigateur


class MyReservationViewSet(viewsets.ModelViewSet):
    """La pharmacie connectée voit ses réservations et change leur statut."""
    serializer_class = MyReservationSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return Reservation.objects.filter(
            stock__pharmacy__owner=self.request.user
        ).select_related("stock__medicine")

    def perform_update(self, serializer):
        reservation = serializer.instance
        previous = reservation.status
        new = serializer.validated_data.get("status", previous)
        if previous != "confirmed" and new == "confirmed":
            stock = reservation.stock
            if stock.quantity < reservation.quantity:
                raise ValidationError("Stock insuffisant pour confirmer cette réservation.")
            stock.quantity -= reservation.quantity
            stock.save()
        serializer.save()