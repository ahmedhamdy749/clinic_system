from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import DoctorProfile, Patient, Session, Expense

User = get_user_model()

# 1. Serializer تسجيل الموظفين والأطباء
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    specialty = serializers.CharField(write_only=True, required=False, default='علاج طبيعي أطفال')
    hourly_rate = serializers.DecimalField(write_only=True, required=False, max_digits=10, decimal_places=2, default=0.00)
    phone_number = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'password', 'first_name', 'last_name', 'role', 'specialty', 'hourly_rate', 'phone_number']

    def create(self, validated_data):
        specialty = validated_data.pop('specialty', 'علاج طبيعي أطفال')
        hourly_rate = validated_data.pop('hourly_rate', 0.00)
        phone_number = validated_data.pop('phone_number', '')

        # إنشاء المستخدم
        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
            role=validated_data.get('role', 'DOCTOR')
        )

        # إنشاء ملف الطبيب تلقائياً إذا كان الدور DOCTOR
        if user.role == 'DOCTOR':
            DoctorProfile.objects.create(
                user=user,
                specialty=specialty,
                hourly_rate=hourly_rate,
                phone_number=phone_number
            )
        return user


# 2. Serializer عرض الأطباء
class DoctorProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    first_name = serializers.CharField(source='user.first_name', read_only=True)
    last_name = serializers.CharField(source='user.last_name', read_only=True)
    doctor_name = serializers.SerializerMethodField()

    class Meta:
        model = DoctorProfile
        fields = ['id', 'user', 'username', 'first_name', 'last_name', 'doctor_name', 'specialty', 'hourly_rate', 'phone_number', 'is_active']

    def get_doctor_name(self, obj):
        full_name = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return full_name if full_name else obj.user.username


# 3. Serializer عرض المرضى
class PatientSerializer(serializers.ModelSerializer):
    doctor_name = serializers.SerializerMethodField()

    class Meta:
        model = Patient
        fields = ['id', 'full_name', 'age', 'gender', 'guardian_name', 'guardian_phone', 'medical_condition', 'assigned_doctor', 'doctor_name', 'created_at']

    def get_doctor_name(self, obj):
        if obj.assigned_doctor and obj.assigned_doctor.user:
            full_name = f"{obj.assigned_doctor.user.first_name} {obj.assigned_doctor.user.last_name}".strip()
            return full_name if full_name else obj.assigned_doctor.user.username
        return None


# 4. Serializer الجلسات والمواعيد (الجديد)
class SessionSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.full_name', read_only=True)
    doctor_name = serializers.SerializerMethodField()
    day_of_week_display = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = Session
        fields = [
            'id', 'patient', 'patient_name', 'doctor', 'doctor_name', 
            'date', 'day_of_week', 'day_of_week_display', 'start_time', 
            'session_fee', 'status', 'is_recurring', 'created_at'
        ]

    def get_doctor_name(self, obj):
        if obj.doctor and obj.doctor.user:
            full_name = f"{obj.doctor.user.first_name} {obj.doctor.user.last_name}".strip()
            return full_name if full_name else obj.doctor.user.username
        return None


# 5. Serializer المصاريف النثرية
class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = ['id', 'title', 'amount', 'description', 'date']