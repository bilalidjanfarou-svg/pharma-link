from django.contrib import admin
from .models import Pharmacy, Medicine, Stock, Reservation

admin.site.register(Pharmacy)
admin.site.register(Medicine)
admin.site.register(Stock)
admin.site.register(Reservation)