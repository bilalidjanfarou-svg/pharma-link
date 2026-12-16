from django.utils.decorators import method_decorator
from django.views.decorators.cache import cache_page
from rest_framework.pagination import PageNumberPagination
from datetime import timedelta
from django.db.models import Count, Sum, Avg, Q, F
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import viewsets, permissions, generics
from rest_framework.exceptions import PermissionDenied, ValidationError
from .models import Pharmacy, Medicine, Stock, Reservation, Report
from .serializers import (
    PharmacySerializer,
    MedicineSerializer,
    StockSerializer,
    MyStockSerializer,
    ReservationCreateSerializer,
    MyReservationSerializer,
    MyPharmacySerializer,
    ReportSerializer,
)

class ExpireDutyMixin:
    """Désactive les gardes dont la date de fin est dépassée, avant de traiter la requête."""

    def initial(self, request, *args, **kwargs):
        Pharmacy.objects.filter(is_on_duty=True, duty_until__lt=timezone.now()).update(is_on_duty=False)
        return super().initial(request, *args, **kwargs)

class StockPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = "page_size"
    max_page_size = 50


class PharmacyViewSet(ExpireDutyMixin, viewsets.ReadOnlyModelViewSet):
    queryset = Pharmacy.objects.all()
    serializer_class = PharmacySerializer
    filterset_fields = ["region", "city", "neighborhood", "is_on_duty"]
    search_fields = ["name", "address"]


class MedicineViewSet(viewsets.ModelViewSet):
    queryset = Medicine.objects.all()
    serializer_class = MedicineSerializer
    search_fields = ["name", "generic_name"]


class StockViewSet(ExpireDutyMixin, viewsets.ReadOnlyModelViewSet):
    """Recherche publique : uniquement les produits en stock."""
    queryset = Stock.objects.select_related("pharmacy", "medicine").filter(quantity__gt=0)
    serializer_class = StockSerializer
    pagination_class = StockPagination
    filterset_fields = ["pharmacy__region", "pharmacy__city", "pharmacy__neighborhood", "pharmacy__is_on_duty"]
    search_fields = ["medicine__name", "medicine__generic_name"]
    ordering_fields = ["price_fcfa", "updated_at", "id"]
    ordering = ["pharmacy__name", "id"]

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
    throttle_scope = "reservations"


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
        
@method_decorator(cache_page(300), name="get")
class AnalyticsView(APIView):
    """Statistiques globales (publiques, sans aucune donnée personnelle)."""
    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request):
        status_names = dict(Reservation.STATUS_CHOICES)

        # Stocks et pharmacies par région
        stock_rows = Stock.objects.values("pharmacy__region").annotate(
            ok=Count("id", filter=Q(quantity__gte=5)),
            low=Count("id", filter=Q(quantity__gt=0, quantity__lt=5)),
            out=Count("id", filter=Q(quantity=0)),
        )
        stock_by_region = {r["pharmacy__region"]: r for r in stock_rows}
        pharmacies_by_region = {
            r["region"]: r["n"]
            for r in Pharmacy.objects.values("region").annotate(n=Count("id"))
        }
        by_region = []
        for code, name in Pharmacy.REGION_CHOICES:
            row = stock_by_region.get(code, {})
            by_region.append({
                "region": name,
                "pharmacies": pharmacies_by_region.get(code, 0),
                "ok": row.get("ok", 0),
                "low": row.get("low", 0),
                "out": row.get("out", 0),
            })

        # Médicaments les plus disponibles et leur prix moyen
        top_medicines = [
            {"medicine": r["medicine__name"], "pharmacies": r["n"], "avg_price": round(r["avg"])}
            for r in Stock.objects.filter(quantity__gt=0)
            .values("medicine__name")
            .annotate(n=Count("pharmacy", distinct=True), avg=Avg("price_fcfa"))
            .order_by("-n", "medicine__name")[:8]
        ]

        # Réservations
        reservations = Reservation.objects.all()
        by_status = [
            {"status": status_names[r["status"]], "count": r["n"]}
            for r in reservations.values("status").annotate(n=Count("id"))
        ]

        today = timezone.localdate()
        start = today - timedelta(days=29)
        per_day = {
            r["day"]: r["n"]
            for r in reservations.filter(created_at__date__gte=start)
            .annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(n=Count("id"))
        }
        by_day = []
        for i in range(30):
            d = start + timedelta(days=i)
            by_day.append({"day": d.strftime("%d/%m"), "count": per_day.get(d, 0)})

        top_reserved = [
            {"medicine": r["stock__medicine__name"], "quantity": r["total"]}
            for r in reservations.values("stock__medicine__name")
            .annotate(total=Sum("quantity"))
            .order_by("-total")[:6]
        ]

        confirmed_value = reservations.filter(status="confirmed").aggregate(
            total=Sum(F("quantity") * F("stock__price_fcfa"))
        )["total"] or 0

        return Response({
            "kpis": {
                "pharmacies": Pharmacy.objects.count(),
                "cities": Pharmacy.objects.values("city").distinct().count(),
                "medicines": Medicine.objects.count(),
                "available": Stock.objects.filter(quantity__gt=0).count(),
                "reservations": reservations.count(),
                "confirmed_value": confirmed_value,
            },
            "by_region": by_region,
            "top_medicines": top_medicines,
            "reservations_by_status": by_status,
            "reservations_by_day": by_day,
            "top_reserved": top_reserved,
        })

class MyPharmacyView(ExpireDutyMixin, generics.RetrieveUpdateAPIView):
    """Profil de la pharmacie connectée (lecture et modification limitée)."""
    serializer_class = MyPharmacySerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        pharmacy = getattr(self.request.user, "pharmacy", None)
        if pharmacy is None:
            raise PermissionDenied("Aucune pharmacie n'est associée à ce compte.")
        return pharmacy

    def perform_update(self, serializer):
        if "is_on_duty" in serializer.validated_data:
            on_duty = serializer.validated_data["is_on_duty"]
            serializer.save(duty_until=timezone.now() + timedelta(days=7) if on_duty else None)
        else:
            serializer.save()

class ReportCreateView(generics.CreateAPIView):
    """Signalement d'une erreur sur une pharmacie, sans compte."""
    queryset = Report.objects.all()
    serializer_class = ReportSerializer
    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    throttle_scope = "reports" 

















