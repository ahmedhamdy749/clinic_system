from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView, DoctorProfileViewSet, PatientViewSet, 
    SessionViewSet, ExpenseViewSet, FinancialReportView
)

router = DefaultRouter()
router.register(r'doctors', DoctorProfileViewSet, basename='doctor')
router.register(r'patients', PatientViewSet, basename='patient')
router.register(r'sessions', SessionViewSet, basename='session')
router.register(r'expenses', ExpenseViewSet, basename='expense')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('financial-report/', FinancialReportView.as_view(), name='financial_report'),
    path('', include(router.urls)),
]