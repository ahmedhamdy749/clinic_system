from django.db import models
from django.contrib.auth.models import AbstractUser

# 1. نموذج المستخدمين (أدمن / دكتور)
class User(AbstractUser):
    ROLE_CHOICES = (
        ('ADMIN', 'مدير المركز'),
        ('DOCTOR', 'طبيب'),
    )
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='ADMIN')

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


# 2. ملف الطبيب
class DoctorProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='doctor_profile')
    specialty = models.CharField(max_length=100, default='علاج طبيعي أطفال', verbose_name="التخصص")
    hourly_rate = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, verbose_name="أجر الجلسة/الساعة")
    phone_number = models.CharField(max_length=15, blank=True, null=True, verbose_name="رقم الهاتف")
    is_active = models.BooleanField(default=True, verbose_name="نشط")

    def __str__(self):
        return f"د. {self.user.get_full_name() or self.user.username}"


# 3. بيانات الأطفال / المرضى
class Patient(models.Model):
    GENDER_CHOICES = (
        ('MALE', 'ذكر'),
        ('FEMALE', 'أنثى'),
    )

    full_name = models.CharField(max_length=150, verbose_name="اسم الطفل بالكامل")
    age = models.IntegerField(verbose_name="العمر")
    gender = models.CharField(max_length=6, choices=GENDER_CHOICES, default='MALE', verbose_name="النوع")
    guardian_name = models.CharField(max_length=150, verbose_name="اسم ولي الأمر")
    guardian_phone = models.CharField(max_length=15, verbose_name="رقم هاتف ولي الأمر")
    medical_condition = models.TextField(blank=True, null=True, verbose_name="التشخيص / الحالة المرضية")
    
    assigned_doctor = models.ForeignKey(
        DoctorProfile, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='patients',
        verbose_name="الطبيب المعالج"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.full_name


# 4. جدول الجلسات والمواعيد (الجديد)
class Session(models.Model):
    DAYS_OF_WEEK = [
        ('SAT', 'السبت'),
        ('SUN', 'الأحد'),
        ('MON', 'الإثنين'),
        ('TUE', 'الثلاثاء'),
        ('WED', 'الأربعاء'),
        ('THU', 'الخميس'),
        ('FRI', 'الجمعة'),
    ]

    STATUS_CHOICES = [
        ('SCHEDULED', 'مجدولة'),
        ('COMPLETED', 'تم الحضور'),
        ('CANCELLED', 'ملغاة'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='sessions', verbose_name="المريض")
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='sessions', verbose_name="الطبيب")
    
    date = models.DateField(null=True, blank=True, verbose_name="تاريخ الجلسة المحدد")
    day_of_week = models.CharField(max_length=3, choices=DAYS_OF_WEEK, null=True, blank=True, verbose_name="اليوم الأسبوعي الثابت")
    start_time = models.TimeField(verbose_name="وقت البدء")
    
    session_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00, verbose_name="سعر الجلسة")
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='SCHEDULED', verbose_name="حالة الجلسة")
    is_recurring = models.BooleanField(default=False, verbose_name="موعد أسبوعي ثابت؟")

    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)

    def __str__(self):
        return f"جلسة {self.patient.full_name} مع د. {self.doctor.user.username}"


# 5. المصاريف النثرية للمركز
class Expense(models.Model):
    title = models.CharField(max_length=200, verbose_name="بند المصروف")
    amount = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="المبلغ")
    description = models.TextField(blank=True, null=True, verbose_name="تفاصيل إضافية")
    date = models.DateField(auto_now_add=True, verbose_name="التاريخ")

    def __str__(self):
        return f"{self.title} - {self.amount} ج.م"