from rest_framework.routers import DefaultRouter
from .views import PharmacyViewSet, MedicineViewSet, StockViewSet

router = DefaultRouter()
router.register("pharmacies", PharmacyViewSet)
router.register("medicines", MedicineViewSet)
router.register("stocks", StockViewSet)

urlpatterns = router.urls