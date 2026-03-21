import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Home, FileText, CreditCard, CheckCircle2, Clock, MessageSquare, Building, ArrowLeft } from 'lucide-react';

export default function ClientPortal() {
  const { user } = useAuth();

  const paymentSteps = [
    { label: 'מקדמה', date: '01.05.2025', amount: 100000, status: 'paid' },
    { label: 'שלב בנייה 1', date: '01.09.2025', amount: 200000, status: 'pending' },
    { label: 'שלב בנייה 2', date: '01.01.2026', amount: 300000, status: 'pending' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black text-blue-900">שלום, {user?.username}</h1>
            <p className="text-slate-500 font-bold">פורטל דיירים WORKROCKS</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-left">
              <p className="text-xs font-bold text-slate-400 uppercase">פרויקט</p>
              <p className="text-lg font-black text-blue-900">מגדלי העיר</p>
            </div>
            <div className="w-12 h-12 bg-blue-900 rounded-2xl flex items-center justify-center text-white">
              <Building className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Apartment Card */}
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
              <div className="w-full md:w-1/3 aspect-square bg-slate-100 rounded-3xl flex items-center justify-center">
                <Home className="w-16 h-16 text-blue-900 opacity-20" />
              </div>
              <div className="flex-1 space-y-4">
                <h2 className="text-2xl font-black text-slate-800">הדירה שלי - 1001</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <p className="text-xs font-bold text-slate-400">קומה</p>
                    <p className="text-xl font-black text-blue-900">10</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl">
                    <p className="text-xs font-bold text-slate-400">חדרים</p>
                    <p className="text-xl font-black text-blue-900">4</p>
                  </div>
                </div>
                <button className="w-full bg-blue-900 text-white py-4 rounded-xl font-black hover:bg-blue-800 transition shadow-lg">
                  צפייה בתוכנית הדירה
                </button>
              </div>
            </div>

            {/* Payment Schedule */}
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h3 className="text-xl font-black text-slate-800 mb-6">לוח תשלומים</h3>
              <div className="space-y-4">
                {paymentSteps.map((step, i) => (
                  <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        step.status === 'paid' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-400'
                      }`}>
                        {step.status === 'paid' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                      </div>
                      <div>
                        <p className="font-black text-slate-800">{step.label}</p>
                        <p className="text-xs font-bold text-slate-400">{step.date}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className="text-lg font-black text-blue-900">₪ {step.amount.toLocaleString()}</p>
                      <p className={`text-xs font-bold uppercase ${
                        step.status === 'paid' ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        {step.status === 'paid' ? 'שולם' : 'פתוח'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Documents */}
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <h3 className="text-xl font-black text-slate-800 mb-6">מסמכים</h3>
              <div className="space-y-3">
                {[
                  { label: 'חוזה רכישה', icon: FileText },
                  { label: 'טופס הרשמה', icon: FileText },
                  { label: 'מפרט טכני', icon: FileText },
                ].map((doc, i) => (
                  <button key={i} className="w-full flex items-center justify-between p-4 hover:bg-blue-50 rounded-xl border border-slate-50 transition group">
                    <div className="flex items-center gap-3">
                      <doc.icon className="w-5 h-5 text-blue-600" />
                      <span className="font-bold text-slate-700">{doc.label}</span>
                    </div>
                    <ArrowLeft className="w-4 h-4 text-slate-300 group-hover:text-blue-600 transition" />
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="bg-blue-900 p-8 rounded-[2rem] shadow-xl text-white space-y-6">
              <h3 className="text-xl font-black">פעולות מהירות</h3>
              <button className="w-full bg-amber-500 text-blue-900 py-4 rounded-xl font-black hover:bg-amber-400 transition flex items-center justify-center gap-2">
                <CreditCard className="w-5 h-5" />
                העלאת אסמכתא תשלום
              </button>
              <button className="w-full bg-blue-800 text-white py-4 rounded-xl font-black hover:bg-blue-700 transition flex items-center justify-center gap-2">
                <MessageSquare className="w-5 h-5" />
                הודעה לחברה
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
