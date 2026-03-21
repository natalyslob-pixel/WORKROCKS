import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  Shield, 
  User as UserIcon, 
  Mail, 
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Save,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '../firebase';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

type UserRole = 'admin' | 'agent' | 'client_user' | 'user';

interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: any;
  lastLogin?: any;
}

export default function CRMUsers() {
  const { t } = useLanguage();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newRole, setNewRole] = useState<UserRole>('user');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      })) as UserProfile[];
      setUsers(usersData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching users:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleUpdateRole = async () => {
    if (!selectedUser) return;
    setIsSaving(true);
    try {
      const userRef = doc(db, 'users', selectedUser.uid);
      await updateDoc(userRef, { role: newRole });
      setMessage({ type: 'success', text: 'תפקיד המשתמש עודכן בהצלחה' });
      setIsEditing(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Error updating role:", error);
      setMessage({ type: 'error', text: 'שגיאה בעדכון התפקיד' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleDeleteUser = async (uid: string) => {
    if (!window.confirm('האם אתה בטוח שברצונך למחוק משתמש זה? פעולה זו אינה הפיכה.')) return;
    try {
      await deleteDoc(doc(db, 'users', uid));
      setMessage({ type: 'success', text: 'המשתמש נמחק בהצלחה' });
    } catch (error) {
      console.error("Error deleting user:", error);
      setMessage({ type: 'error', text: 'שגיאה במחיקת המשתמש' });
    } finally {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const roleColors = {
    admin: 'bg-red-100 text-red-700 border-red-200',
    agent: 'bg-blue-100 text-blue-700 border-blue-200',
    client_user: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    user: 'bg-slate-100 text-slate-700 border-slate-200'
  };

  const roleLabels = {
    admin: 'מנהל מערכת',
    agent: 'סוכן',
    client_user: 'לקוח',
    user: 'משתמש רגיל'
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900">ניהול משתמשים</h1>
          <p className="text-slate-500 font-bold">ניהול הרשאות ותפקידים במערכת</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="חיפוש משתמש..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 pl-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium w-64 outline-none focus:ring-2 focus:ring-blue-600 transition"
            />
          </div>
          <div className="flex bg-white border border-slate-200 rounded-xl p-1">
            {(['all', 'admin', 'agent', 'client_user', 'user'] as const).map((role) => (
              <button
                key={role}
                onClick={() => setRoleFilter(role)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
                  roleFilter === role 
                    ? 'bg-slate-900 text-white shadow-lg' 
                    : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                {role === 'all' ? 'הכל' : roleLabels[role as UserRole]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl flex items-center gap-3 font-bold ${
            message.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-red-50 text-red-700 border border-red-100'
          }`}
        >
          {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </motion.div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">משתמש</th>
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">תפקיד</th>
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider">תאריך הצטרפות</th>
                <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-wider text-left">פעולות</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                      <p className="text-slate-400 font-bold">טוען משתמשים...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Users className="w-12 h-12 text-slate-200" />
                      <p className="text-slate-400 font-bold">לא נמצאו משתמשים</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-black">
                          {u.name?.[0] || <UserIcon className="w-5 h-5" />}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500 font-medium">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${roleColors[u.role]}`}>
                        {roleLabels[u.role]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
                        <Calendar className="w-4 h-4" />
                        {u.createdAt?.toDate ? u.createdAt.toDate().toLocaleDateString('he-IL') : 'לא ידוע'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setSelectedUser(u);
                            setNewRole(u.role);
                            setIsEditing(true);
                          }}
                          className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition"
                          title="ערוך תפקיד"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                        {currentUser?.uid !== u.uid && (
                          <button 
                            onClick={() => handleDeleteUser(u.uid)}
                            className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition"
                            title="מחק משתמש"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Role Modal */}
      <AnimatePresence>
        {isEditing && selectedUser && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditing(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            ></motion.div>
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-200">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">עריכת תפקיד משתמש</h3>
                    <p className="text-slate-500 font-bold">{selectedUser.name}</p>
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-3">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-wider">בחר תפקיד חדש</label>
                  <div className="grid grid-cols-1 gap-3">
                    {(['admin', 'agent', 'client_user', 'user'] as const).map((role) => (
                      <button
                        key={role}
                        onClick={() => setNewRole(role)}
                        className={`p-4 rounded-xl border-2 text-right transition-all flex items-center justify-between ${
                          newRole === role 
                            ? 'border-blue-600 bg-blue-50 text-blue-900' 
                            : 'border-slate-100 bg-white text-slate-600 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-black">{roleLabels[role]}</span>
                          <span className="text-[10px] font-bold opacity-70">
                            {role === 'admin' && 'גישה מלאה לכל המערכת והגדרות'}
                            {role === 'agent' && 'גישה לניהול לידים, פרויקטים ומשימות'}
                            {role === 'client_user' && 'גישה לפורטל הלקוחות האישי'}
                            {role === 'user' && 'גישה בסיסית בלבד'}
                          </span>
                        </div>
                        {newRole === role && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-2 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition"
                >
                  ביטול
                </button>
                <button 
                  onClick={handleUpdateRole}
                  disabled={isSaving || newRole === selectedUser.role}
                  className={`px-8 py-2 rounded-xl font-black flex items-center gap-2 transition shadow-lg ${
                    isSaving || newRole === selectedUser.role
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white shadow-blue-200 hover:bg-blue-700'
                  }`}
                >
                  {isSaving ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  שמור שינויים
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
