// src/components/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import API from '../services/api';

export default function Dashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [financials, setFinancials] = useState({ total_income: 0, total_doctor_payouts: 0, total_expenses: 0, net_profit: 0 });
  
  // Data Lists
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [expenses, setExpenses] = useState([]);

  // Form States
  const [newDoctor, setNewDoctor] = useState({ username: '', password: '', first_name: '', last_name: '', phone_number: '', specialty: 'علاج طبيعي أطفال', hourly_rate: '' });
  const [newPatient, setNewPatient] = useState({ full_name: '', age: '', gender: 'MALE', guardian_name: '', guardian_phone: '', medical_condition: '', assigned_doctor: '' });
  const [newSession, setNewSession] = useState({ patient: '', doctor: '', date: '', day_of_week: 'SAT', start_time: '', session_fee: '', is_recurring: false });
  const [newExpense, setNewExpense] = useState({ title: '', amount: '', description: '' });

  useEffect(() => {
    fetchFinancials();
    fetchDoctors();
    fetchPatients();
    fetchSessions();
    fetchExpenses();
  }, []);

  const fetchFinancials = () => API.get('financial-report/').then(res => setFinancials(res.data)).catch(console.error);
  const fetchDoctors = () => API.get('doctors/').then(res => setDoctors(res.data)).catch(console.error);
  const fetchPatients = () => API.get('patients/').then(res => setPatients(res.data)).catch(console.error);
  const fetchSessions = () => API.get('sessions/').then(res => setSessions(res.data)).catch(console.error);
  const fetchExpenses = () => API.get('expenses/').then(res => setExpenses(res.data)).catch(console.error);

  // 1. إضافة دكتور جديد
  const handleAddDoctor = (e) => {
    e.preventDefault();
    API.post('auth/register/', { ...newDoctor, role: 'DOCTOR' })
      .then(() => {
        fetchDoctors();
        setNewDoctor({ username: '', password: '', first_name: '', last_name: '', phone_number: '', specialty: 'علاج طبيعي أطفال', hourly_rate: '' });
        alert('تمت إضافة الطبيب بنجاح!');
      })
      .catch((err) => alert('خطأ: ' + JSON.stringify(err.response?.data || 'تعذر الإضافة')));
  };

  // 2. إضافة مريض جديد
  const handleAddPatient = (e) => {
    e.preventDefault();
    API.post('patients/', newPatient)
      .then(() => {
        fetchPatients();
        setNewPatient({ full_name: '', age: '', gender: 'MALE', guardian_name: '', guardian_phone: '', medical_condition: '', assigned_doctor: '' });
        alert('تمت إضافة الحالة بنجاح!');
      })
      .catch(() => alert('حدث خطأ أثناء إضافة الحالة'));
  };

  // 3. حجز / جدولة جلسة جديدة
const handleAddSession = (e) => {
    e.preventDefault();

    // تجهيز البيانات بحيث يتبعت null للتاريخ لو كان موعد أسبوعي ثابت
    const payload = {
      ...newSession,
      date: newSession.is_recurring ? null : (newSession.date || null),
      day_of_week: newSession.is_recurring ? newSession.day_of_week : null,
    };

    API.post('sessions/', payload)
      .then(() => {
        fetchSessions();
        fetchFinancials();
        setNewSession({ patient: '', doctor: '', date: '', day_of_week: 'SAT', start_time: '', session_fee: '', is_recurring: false });
        alert('تم حجز/جدولة الجلسة بنجاح!');
      })
      .catch((err) => alert('خطأ في جدولة الجلسة: ' + JSON.stringify(err.response?.data || 'تأكد من البيانات')));
  };

  // 4. إضافة مصروف جديد
  const handleAddExpense = (e) => {
    e.preventDefault();
    API.post('expenses/', newExpense)
      .then(() => {
        fetchExpenses();
        fetchFinancials();
        setNewExpense({ title: '', amount: '', description: '' });
        alert('تمت إضافة المصروف بنجاح!');
      })
      .catch(() => alert('حدث خطأ أثناء الإضافة'));
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'sans-serif', backgroundColor: '#f3f4f6', direction: 'rtl' }}>
      
      {/* 1. الشريط الجانبي (Sidebar) */}
      <div style={{ width: '250px', backgroundColor: '#1e293b', color: 'white', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column' }}>
        <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#2563eb', fontWeight: 'bold' }}>
            نظام إدارة مركز الأمل للعلاج الطبيعي للأطفال
          </h2>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button onClick={() => { setActiveTab('dashboard'); fetchFinancials(); }} style={{ width: '100%', textAlign: 'right', padding: '0.75rem', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'dashboard' ? '#334155' : 'transparent', color: 'white' }}>
            📊 لوحة التحكم
          </button>
          <button onClick={() => setActiveTab('sessions')} style={{ width: '100%', textAlign: 'right', padding: '0.75rem', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'sessions' ? '#334155' : 'transparent', color: 'white' }}>
            📅 جدول المواعيد والجلسات
          </button>
          <button onClick={() => setActiveTab('doctors')} style={{ width: '100%', textAlign: 'right', padding: '0.75rem', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'doctors' ? '#334155' : 'transparent', color: 'white' }}>
            👨‍⚕️ إدارة الأطباء
          </button>
          <button onClick={() => setActiveTab('patients')} style={{ width: '100%', textAlign: 'right', padding: '0.75rem', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'patients' ? '#334155' : 'transparent', color: 'white' }}>
            👶 الحالات / المرضى
          </button>
          <button onClick={() => setActiveTab('expenses')} style={{ width: '100%', textAlign: 'right', padding: '0.75rem', borderRadius: '6px', border: 'none', cursor: 'pointer', backgroundColor: activeTab === 'expenses' ? '#334155' : 'transparent', color: 'white' }}>
            💸 المصاريف النثرية
          </button>
        </nav>
        <button onClick={onLogout} style={{ marginTop: 'auto', width: '100%', padding: '0.75rem', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
          تسجيل الخروج
        </button>
      </div>

      {/* 2. المحتوى الرئيسي */}
      <div style={{ flex: 1, padding: '2rem' }}>
        
        {/* 📊 Tab: Dashboard */}
        {activeTab === 'dashboard' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' }}>التقرير المالي العام</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', borderRight: '5px solid #22c55e' }}>
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>إجمالي دخل الجلسات</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginTop: '0.5rem' }}>{financials.total_income} ج.م</h3>
              </div>
              <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', borderRight: '5px solid #3b82f6' }}>
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>مستحقات الأطباء</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginTop: '0.5rem' }}>{financials.total_doctor_payouts} ج.م</h3>
              </div>
              <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', borderRight: '5px solid #f97316' }}>
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>المصاريف النثرية</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginTop: '0.5rem' }}>{financials.total_expenses} ج.م</h3>
              </div>
              <div style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', borderRight: financials.net_profit >= 0 ? '5px solid #16a34a' : '5px solid #dc2626' }}>
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>صافي الربح / الخسارة</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: financials.net_profit >= 0 ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>{financials.net_profit} ج.م</h3>
              </div>
            </div>
          </div>
        )}

        {/* 📅 Tab: Sessions & Schedule (الجديد) */}
        {activeTab === 'sessions' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' }}>جدول المواعيد والجلسات</h1>
            
            {/* نموذج حجز/جدولة جلسة جديدة */}
            <form onSubmit={handleAddSession} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', direction: 'rtl' }}>
              <h3 style={{ gridColumn: 'span 2', margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1e293b' }}>
                ➕ حجز / جدولة جلسة جديدة
              </h3>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اختر المريض / الطفل:</label>
                <select value={newSession.patient} onChange={(e) => setNewSession({...newSession, patient: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white' }}>
                  <option value="">-- اختر الطفل --</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اختر الطبيب المعالج:</label>
                <select value={newSession.doctor} onChange={(e) => setNewSession({...newSession, doctor: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white' }}>
                  <option value="">-- اختر الطبيب --</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>د. {d.doctor_name || d.username}</option>)}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>نوع الموعد:</label>
                <select value={newSession.is_recurring} onChange={(e) => setNewSession({...newSession, is_recurring: e.target.value === 'true'})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white' }}>
                  <option value="false">جلسة بتاريخ محدد (مرة واحدة)</option>
                  <option value="true">موعد أسبوعي ثابت</option>
                </select>
              </div>

              {!newSession.is_recurring ? (
                <div>
                  <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>تاريخ الجلسة:</label>
                  <input type="date" value={newSession.date} onChange={(e) => setNewSession({...newSession, date: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                </div>
              ) : (
                <div>
                  <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اليوم الأسبوعي:</label>
                  <select value={newSession.day_of_week} onChange={(e) => setNewSession({...newSession, day_of_week: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white' }}>
                    <option value="SAT">السبت</option>
                    <option value="SUN">الأحد</option>
                    <option value="MON">الإثنين</option>
                    <option value="TUE">الثلاثاء</option>
                    <option value="WED">الأربعاء</option>
                    <option value="THU">الخميس</option>
                    <option value="FRI">الجمعة</option>
                  </select>
                </div>
              )}

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>وقت البدء (الساعة):</label>
                <input type="time" value={newSession.start_time} onChange={(e) => setNewSession({...newSession, start_time: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>تكلفة الجلسة (ج.م):</label>
                <input type="number" placeholder="150" value={newSession.session_fee} onChange={(e) => setNewSession({...newSession, session_fee: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
              </div>

              <button type="submit" style={{ gridColumn: 'span 2', padding: '0.75rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginTop: '0.5rem' }}>
                حفظ الموعد
              </button>
            </form>

            {/* جدول المواعيد المخزنة */}
            <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '1rem' }}>الطفل</th>
                    <th style={{ padding: '1rem' }}>الطبيب</th>
                    <th style={{ padding: '1rem' }}>الموعد / اليوم</th>
                    <th style={{ padding: '1rem' }}>الساعة</th>
                    <th style={{ padding: '1rem' }}>التكلفة</th>
                    <th style={{ padding: '1rem' }}>النوع</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>{s.patient_name}</td>
                      <td style={{ padding: '1rem' }}>د. {s.doctor_name}</td>
                      <td style={{ padding: '1rem' }}>{s.is_recurring ? s.day_of_week_display : s.date}</td>
                      <td style={{ padding: '1rem' }}>{s.start_time}</td>
                      <td style={{ padding: '1rem', color: '#059669', fontWeight: 'bold' }}>{s.session_fee} ج.م</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ backgroundColor: s.is_recurring ? '#e0f2fe' : '#fef3c7', color: s.is_recurring ? '#0369a1' : '#b45309', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                          {s.is_recurring ? 'ثابت أسبوعي' : 'جلسة تاريخية'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 👨‍⚕️ Tab: Doctors Management */}
        {activeTab === 'doctors' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' }}>إدارة الأطباء بالمركز</h1>
            
            <form onSubmit={handleAddDoctor} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', direction: 'rtl' }}>
              <h3 style={{ gridColumn: 'span 2', margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: '#1e293b' }}>
                ➕ إنشاء حساب وبيانات طبيب جديد
              </h3>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اسم المستخدم للدخول (Username):</label>
                <input type="text" placeholder="مثال: dr_ahmed" value={newDoctor.username} onChange={(e) => setNewDoctor({...newDoctor, username: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>كلمة مرور الحساب الجديد:</label>
                <input type="password" placeholder="••••••••" value={newDoctor.password} onChange={(e) => setNewDoctor({...newDoctor, password: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اسم الطبيب الأول:</label>
                <input type="text" placeholder="أحمد" value={newDoctor.first_name} onChange={(e) => setNewDoctor({...newDoctor, first_name: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اسم العائلة:</label>
                <input type="text" placeholder="محمد" value={newDoctor.last_name} onChange={(e) => setNewDoctor({...newDoctor, last_name: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>التخصص الطبي:</label>
                <input type="text" placeholder="علاج طبيعي أطفال" value={newDoctor.specialty} onChange={(e) => setNewDoctor({...newDoctor, specialty: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>أجر الجلسة / الساعة (ج.م):</label>
                <input type="number" placeholder="150" value={newDoctor.hourly_rate} onChange={(e) => setNewDoctor({...newDoctor, hourly_rate: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <button type="submit" style={{ gridColumn: 'span 2', padding: '0.75rem', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginTop: '0.5rem' }}>
                حفظ وتأكيد إضافة الطبيب
              </button>
            </form>

            <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '1rem' }}>اسم الطبيب</th>
                    <th style={{ padding: '1rem' }}>التخصص</th>
                    <th style={{ padding: '1rem' }}>أجر الجلسة</th>
                    <th style={{ padding: '1rem' }}>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>د. {doc.doctor_name || doc.username}</td>
                      <td style={{ padding: '1rem' }}>{doc.specialty}</td>
                      <td style={{ padding: '1rem', color: '#2563eb', fontWeight: 'bold' }}>{doc.hourly_rate} ج.م</td>
                      <td style={{ padding: '1rem' }}>
                        <span style={{ backgroundColor: doc.is_active ? '#dcfce7' : '#fee2e2', color: doc.is_active ? '#15803d' : '#b91c1c', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                          {doc.is_active ? 'نشط' : 'غير نشط'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 👶 Tab: Patients */}
        {activeTab === 'patients' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' }}>إدارة الحالات والأطفال</h1>
            
            <form onSubmit={handleAddPatient} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', direction: 'rtl' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اسم الطفل بالكامل:</label>
                <input type="text" placeholder="مثال: يوسف أحمد" value={newPatient.full_name} onChange={(e) => setNewPatient({...newPatient, full_name: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>العمر (بالسنوات):</label>
                <input type="number" placeholder="5" value={newPatient.age} onChange={(e) => setNewPatient({...newPatient, age: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>اسم ولي الأمر:</label>
                <input type="text" placeholder="أحمد محمد" value={newPatient.guardian_name} onChange={(e) => setNewPatient({...newPatient, guardian_name: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>رقم هاتف ولي الأمر:</label>
                <input type="text" placeholder="01012345678" value={newPatient.guardian_phone} onChange={(e) => setNewPatient({...newPatient, guardian_phone: e.target.value})} required style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>الطبيب المعالج للحالة:</label>
                <select value={newPatient.assigned_doctor} onChange={(e) => setNewPatient({...newPatient, assigned_doctor: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', backgroundColor: 'white', boxSizing: 'border-box' }}>
                  <option value="">-- اختر الطبيب المعالج --</option>
                  {doctors.map(doc => (
                    <option key={doc.id} value={doc.id}>
                      د. {doc.doctor_name || doc.username} - ({doc.specialty})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem', color: '#374151' }}>التشخيص / الحالة المرضية:</label>
                <input type="text" placeholder="تأخر حركة..." value={newPatient.medical_condition} onChange={(e) => setNewPatient({...newPatient, medical_condition: e.target.value})} style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>

              <button type="submit" style={{ gridColumn: 'span 2', padding: '0.75rem', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', marginTop: '0.5rem' }}>إضافة حالة جديدة</button>
            </form>

            <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '1rem' }}>الاسم</th>
                    <th style={{ padding: '1rem' }}>العمر</th>
                    <th style={{ padding: '1rem' }}>الطبيب المعالج</th>
                    <th style={{ padding: '1rem' }}>ولي الأمر</th>
                    <th style={{ padding: '1rem' }}>الهاتف</th>
                    <th style={{ padding: '1rem' }}>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {patients.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '1rem', fontWeight: 'bold' }}>{p.full_name}</td>
                      <td style={{ padding: '1rem' }}>{p.age} سنة</td>
                      <td style={{ padding: '1rem', color: '#059669', fontWeight: 'bold' }}>
                        {p.doctor_name ? `د. ${p.doctor_name}` : 'غير محدد'}
                      </td>
                      <td style={{ padding: '1rem' }}>{p.guardian_name}</td>
                      <td style={{ padding: '1rem' }}>{p.guardian_phone}</td>
                      <td style={{ padding: '1rem' }}>{p.medical_condition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 💸 Tab: Expenses */}
        {activeTab === 'expenses' && (
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1f2937', marginBottom: '1.5rem' }}>المصاريف النثرية للمركز</h1>
            <form onSubmit={handleAddExpense} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', marginBottom: '2rem', display: 'flex', gap: '1rem', direction: 'rtl' }}>
              <input type="text" placeholder="بند المصروف (أدوات نظافة، صيانة...)" value={newExpense.title} onChange={(e) => setNewExpense({...newExpense, title: e.target.value})} required style={{ flex: 2, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
              <input type="number" placeholder="المبلغ (ج.م)" value={newExpense.amount} onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})} required style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
              <button type="submit" style={{ padding: '0.75rem 1.5rem', backgroundColor: '#f97316', color: 'white', border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer' }}>تسجيل مصروف</button>
            </form>

            <div style={{ background: 'white', borderRadius: '8px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'right' }}>
                <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <tr>
                    <th style={{ padding: '1rem' }}>البند</th>
                    <th style={{ padding: '1rem' }}>المبلغ</th>
                    <th style={{ padding: '1rem' }}>التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((ex) => (
                    <tr key={ex.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '1rem' }}>{ex.title}</td>
                      <td style={{ padding: '1rem', color: '#dc2626', fontWeight: 'bold' }}>{ex.amount} ج.م</td>
                      <td style={{ padding: '1rem' }}>{ex.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}