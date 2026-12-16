from django.contrib import admin
from .models import Pharmacy, Medicine, Stock, Reservation, Report


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ("created_at", "pharmacy", "reason", "message", "resolved")
    list_filter = ("resolved", "reason")
    list_editable = ("resolved",)


admin.site.register(Pharmacy)
admin.site.register(Medicine)
admin.site.register(Stock)
admin.site.register(Reservation)