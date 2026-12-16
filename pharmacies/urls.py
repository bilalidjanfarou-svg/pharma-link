from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from .views import (
    PharmacyViewSet,
    MedicineViewSet,
    StockViewSet,
    MyStockViewSet,
    ReservationCreateView,
    MyReservationViewSet,
    AnalyticsView,
    MyPharmacyView,
    ReportCreateView,
)

router = DefaultRouter()
router.register("pharmacies", PharmacyViewSet)
router.register("medicines", MedicineViewSet)
router.register("stocks", StockViewSet)
router.register("my-stock", MyStockViewSet, basename="my-stock")
router.register("my-reservations", MyReservationViewSet, basename="my-reservations")

urlpatterns = router.urls + [
    path("login/", obtain_auth_token),
    path("reservations/", ReservationCreateView.as_view()),
    path("reports/", ReportCreateView.as_view()),
    path("analytics/", AnalyticsView.as_view()),
    path("my-pharmacy/", MyPharmacyView.as_view()),
]