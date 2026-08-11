from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    # التأكد من إضافة include بالشكل ده:
    path('api/', include('accounts.urls')),
]