from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum
from .models import DoctorProfile, Patient, Session, Expense
from .serializers import (
    RegisterSerializer, DoctorProfileSerializer, 
    PatientSerializer, SessionSerializer, ExpenseSerializer
)

# 1. التسجيل
class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "تم إنشاء الحساب بنجاح"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# 2. إدارة الأطباء
class DoctorProfileViewSet(viewsets.ModelViewSet):
    queryset = DoctorProfile.objects.all()
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.IsAuthenticated]


# 3. إدارة المرضى
class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all()
    serializer_class = PatientSerializer
    permission_classes = [permissions.IsAuthenticated]


# 4. إدارة الجلسات والمواعيد (الجديد)
class SessionViewSet(viewsets.ModelViewSet):
    queryset = Session.objects.all().order_by('-id')
    serializer_class = SessionSerializer
    permission_classes = [permissions.IsAuthenticated]


# 5. إدارة المصاريف
class ExpenseViewSet(viewsets.ModelViewSet):
    queryset = Expense.objects.all().order_by('-date')
    serializer_class = ExpenseSerializer
    permission_classes = [permissions.IsAuthenticated]


# 6. التقرير المالي العام
class FinancialReportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # حساب إجمالي دخل الجلسات المكتملة
        total_income = Session.objects.filter(status='COMPLETED').aggregate(Sum('session_fee'))['session_fee__sum'] or 0.00
        
        # حساب إجمالي مستحقات الأطباء للجلسات المكتملة
        # (يفترض أن أجر الطبيب يحسب بناءً على hourly_rate للأنشطة المكتملة)
        completed_sessions = Session.objects.filter(status='COMPLETED').select_related('doctor')
        total_doctor_payouts = sum([s.doctor.hourly_rate for s in completed_sessions if s.doctor])

        # حساب إجمالي المصاريف النثرية
        total_expenses = Expense.objects.aggregate(Sum('amount'))['amount__sum'] or 0.00
        
        # صافي الربح
        net_profit = float(total_income) - float(total_doctor_payouts) - float(total_expenses)

        return Response({
            "total_income": total_income,
            "total_doctor_payouts": total_doctor_payouts,
            "total_expenses": total_expenses,
            "net_profit": net_profit
        })