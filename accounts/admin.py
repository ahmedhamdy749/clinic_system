
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, DoctorProfile, Patient, Session, Expense
@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('الأدوار والهاتف', {'fields': ('role', 'phone_number')}),
    )

admin.site.register(DoctorProfile)
admin.site.register(Patient)
admin.site.register(Session)
admin.site.register(Expense)