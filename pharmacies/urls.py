from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework.authtoken.views import obtain_auth_token
from .views import PharmacyViewSet, MedicineViewSet, StockViewSet, MyStockViewSet

router = DefaultRouter()
router.register("pharmacies", PharmacyViewSet)
router.register("medicines", MedicineViewSet)
router.register("stocks", StockViewSet)
router.register("my-stock", MyStockViewSet, basename="my-stock")

urlpatterns = router.urls + [
    path("login/", obtain_auth_token),
]