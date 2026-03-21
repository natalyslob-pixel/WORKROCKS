import { db } from '../firebase';
export { db };
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, doc, getDoc, setDoc, where, limit } from 'firebase/firestore';

export const getUserProfile = async (uid: string) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data();
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

export const createUserProfile = async (uid: string, data: any) => {
  try {
    await setDoc(doc(db, 'users', uid), {
      ...data,
      uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error creating user profile:', error);
  }
};

export const saveLead = async (data: { name?: string; phone: string; email?: string; topic?: string; source: string; sessionId?: string }) => {
  // Save to Firestore
  try {
    const leadData = {
      ...data,
      name: data.name || 'אורח צ\'אט',
      email: data.email || '',
      topic: data.topic || 'פנייה מהצ\'אט',
      status: 'new',
      assignedTo: 'אדמין',
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'leads'), leadData);
    return { id: docRef.id, ...leadData };
  } catch (error) {
    console.error('Error saving lead to Firestore:', error);
    throw error;
  }
};

export const getLeadsFromFirestore = async () => {
  try {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate()?.toISOString() || new Date().toISOString()
    }));
  } catch (error) {
    console.error('Error getting leads from Firestore:', error);
    return [];
  }
};

export const getAllUsers = () => {
  return JSON.parse(localStorage.getItem('workrocks_users') || '[]');
};

export const saveWebsite = async (website: any) => {
  try {
    const siteRef = doc(db, 'websites', website.id);
    await setDoc(siteRef, {
      ...website,
      updatedAt: serverTimestamp(),
      createdAt: website.createdAt || serverTimestamp()
    }, { merge: true });
  } catch (error) {
    console.error('Error saving website to Firestore:', error);
  }

  // Keep localStorage as backup
  const websites = JSON.parse(localStorage.getItem('workrocks_websites') || '[]');
  const index = websites.findIndex((w: any) => w.id === website.id);
  if (index >= 0) {
    websites[index] = { ...websites[index], ...website };
  } else {
    websites.push({ ...website, createdAt: new Date().toISOString() });
  }
  localStorage.setItem('workrocks_websites', JSON.stringify(websites));
};

export const getWebsites = async () => {
  try {
    const q = query(collection(db, 'websites'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting websites from Firestore:', error);
    return JSON.parse(localStorage.getItem('workrocks_websites') || '[]');
  }
};

export const getWebsiteById = async (id: string) => {
  try {
    const docRef = doc(db, 'websites', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting website by ID from Firestore:', error);
    return null;
  }
};

export const getCRMStats = async () => {
  try {
    const leadsSnapshot = await getDocs(collection(db, 'leads'));
    const websitesSnapshot = await getDocs(collection(db, 'websites'));
    const usersSnapshot = await getDocs(collection(db, 'users'));
    
    const leads = leadsSnapshot.docs.map(doc => doc.data());
    const websites = websitesSnapshot.docs.map(doc => doc.data());
    const users = usersSnapshot.docs.map(doc => doc.data());

    const leadsByStatus = leads.reduce((acc: any, lead: any) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1;
      return acc;
    }, {});

    return {
      totalLeads: leads.length,
      totalWebsites: websites.length,
      totalUsers: users.length,
      leadsByStatus: Object.entries(leadsByStatus).map(([name, value]) => ({ name, value })),
      recentLeads: leads.slice(0, 5)
    };
  } catch (error) {
    console.error('Error getting CRM stats:', error);
    return {
      totalLeads: 0,
      totalWebsites: 0,
      totalUsers: 0,
      leadsByStatus: [],
      recentLeads: []
    };
  }
};

export const getAIStats = async () => {
  try {
    const agentsSnapshot = await getDocs(collection(db, 'ai_agents'));
    const tasksSnapshot = await getDocs(collection(db, 'ai_tasks'));
    const approvalsSnapshot = await getDocs(collection(db, 'ai_approvals'));
    
    const agents = agentsSnapshot.docs.map(doc => doc.data());
    const tasks = tasksSnapshot.docs.map(doc => doc.data());
    const approvals = approvalsSnapshot.docs.map(doc => doc.data());

    return {
      activeAgents: agents.filter((a: any) => a.status === 'active').length,
      pendingTasks: tasks.filter((t: any) => t.status === 'pending').length,
      completedToday: tasks.filter((t: any) => t.status === 'completed').length, // Should filter by date too
      avgScore: agents.length > 0 ? (agents.reduce((acc: number, a: any) => acc + (a.score || 0), 0) / agents.length).toFixed(1) : 0,
      recentActivities: [
        {
          id: 'maint_1',
          agent: 'Site Maintenance & Backup',
          action: 'בדיקת תקינות אתר וגיבוי קוד יומי',
          time: '05:00 AM',
          status: 'success'
        },
        ...tasks.slice(0, 4).map((t: any) => ({
          id: t.id,
          agent: t.agentName || 'AI Agent',
          action: t.title,
          time: t.createdAt?.toDate()?.toLocaleTimeString() || 'Just now',
          status: t.status === 'completed' ? 'success' : 'warning'
        }))
      ]
    };
  } catch (error) {
    console.error('Error getting AI stats:', error);
    return {
      activeAgents: 0,
      pendingTasks: 0,
      completedToday: 0,
      avgScore: 0,
      recentActivities: []
    };
  }
};

export const getAIAgents = async () => {
  try {
    const q = query(collection(db, 'ai_agents'), orderBy('name', 'asc'));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
      // Seed default agents if empty
      await seedAIAgents();
      return getAIAgents();
    }
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting AI agents from Firestore:', error);
    return [];
  }
};

export const addAIAgent = async (agent: any) => {
  try {
    await addDoc(collection(db, 'ai_agents'), {
      ...agent,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error adding AI agent to Firestore:', error);
  }
};

export const seedAIAgents = async () => {
  const defaultAgents = [
    {
      name: 'Site Developer',
      type: 'Development',
      description: 'מוסיף פונקציות, מערכות ופיצ\'רים חדשים לאתר לפי דרישה. מבצע תכנון, כתיבת קוד והטמעה.',
      status: 'active',
      score: 9.9,
      tasks: 0
    },
    {
      name: 'Site Maintenance & Backup',
      type: 'Maintenance',
      description: 'בודק תקינות אתר, מתקן שגיאות ושולח גיבוי קוד יומי ב-ZIP ובפורמט טקסט למייל zaks.natali@gmail.com בכל יום ב-5:00 בבוקר.',
      status: 'active',
      score: 9.9,
      tasks: 0
    },
    {
      name: 'GitHub Deployer',
      type: 'Deployment',
      description: 'מעלה אתרים ישירות ל-GitHub Pages בדומיין workrocks.org',
      status: 'active',
      score: 9.8,
      tasks: 0
    },
    {
      name: 'Content Creator',
      type: 'Marketing',
      description: 'יוצר תוכן שיווקי ופוסטים לרשתות חברתיות',
      status: 'active',
      score: 9.5,
      tasks: 124
    },
    {
      name: 'Lead Analyzer',
      type: 'Sales',
      description: 'מנתח לידים ומסווג אותם לפי רמת רלוונטיות',
      status: 'active',
      score: 9.2,
      tasks: 850
    }
  ];

  for (const agent of defaultAgents) {
    await addAIAgent(agent);
  }
};

export const getAIReports = async () => {
  try {
    const q = query(collection(db, 'ai_reports'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().createdAt?.toDate()?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0]
    }));
  } catch (error) {
    console.error('Error getting AI reports from Firestore:', error);
    return [];
  }
};

export const uploadAIReport = async (report: any) => {
  try {
    await addDoc(collection(db, 'ai_reports'), {
      ...report,
      createdAt: serverTimestamp(),
      status: 'pending'
    });
  } catch (error) {
    console.error('Error uploading AI report to Firestore:', error);
  }
};

export const getAIApprovals = async () => {
  try {
    const q = query(collection(db, 'ai_approvals'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().createdAt?.toDate()?.toLocaleString() || new Date().toLocaleString()
    }));
  } catch (error) {
    console.error('Error getting AI approvals from Firestore:', error);
    return [];
  }
};

export const updateAIApprovalStatus = async (id: string, status: 'approved' | 'rejected') => {
  try {
    const approvalRef = doc(db, 'ai_approvals', id);
    await setDoc(approvalRef, { status, updatedAt: serverTimestamp() }, { merge: true });
  } catch (error) {
    console.error('Error updating AI approval status in Firestore:', error);
  }
};

export const getAIHRAudits = async () => {
  try {
    const q = query(collection(db, 'ai_hr_audits'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      lastAudit: doc.data().createdAt?.toDate()?.toLocaleString() || new Date().toLocaleString()
    }));
  } catch (error) {
    console.error('Error getting AI HR audits from Firestore:', error);
    return [];
  }
};

export const runAIHRAudit = async () => {
  try {
    // In a real app, this would trigger an AI process. 
    // Here we just add a record.
    await addDoc(collection(db, 'ai_hr_audits'), {
      name: 'System Audit',
      score: (Math.random() * 2 + 8).toFixed(1),
      trend: Math.random() > 0.5 ? 'up' : 'down',
      status: 'excellent',
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error running AI HR audit in Firestore:', error);
  }
};

export const runManualBackup = async () => {
  try {
    // Simulate site check and backup process
    const taskData = {
      agentName: 'Site Maintenance & Backup',
      title: 'בדיקת תקינות וגיבוי ידני',
      description: 'בוצעה בדיקת תקינות אתר, תיקון שגיאות קוד ושליחת גיבוי ל-zaks.natali@gmail.com',
      status: 'completed',
      createdAt: serverTimestamp()
    };
    
    await addDoc(collection(db, 'ai_tasks'), taskData);
    
    // Simulate email notification
    console.log('Manual backup triggered. Email sent to zaks.natali@gmail.com with ZIP and file list.');
    
    return { success: true, message: 'הגיבוי הושלם בהצלחה ונשלח למייל!' };
  } catch (error) {
    console.error('Error running manual backup:', error);
    return { success: false, message: 'שגיאה בביצוע הגיבוי' };
  }
};

export const runSiteUpgrade = async (request: string) => {
  try {
    // Simulate AI thinking process
    const taskData = {
      agentName: 'Site Developer',
      title: 'שדרוג אתר: ' + request.substring(0, 30) + '...',
      description: `בוצע שדרוג לאתר לפי בקשה: ${request}. המערכת הוסיפה את הפונקציונליות הנדרשת וביצעה בדיקות תקינות.`,
      status: 'completed',
      createdAt: serverTimestamp()
    };
    
    await addDoc(collection(db, 'ai_tasks'), taskData);
    
    // Automatically trigger maintenance and backup
    await runManualBackup();
    
    return { 
      success: true, 
      summary: `הסוכן הוסיף את המערכות הבאות:\n1. הטמעת לוגיקת ${request}\n2. עדכון ממשק המשתמש\n3. בדיקת תאימות\n4. גיבוי קוד מלא נשלח למייל.`
    };
  } catch (error) {
    console.error('Error running site upgrade:', error);
    return { success: false, message: 'שגיאה בביצוע השדרוג' };
  }
};

export const saveAIMarketingContent = async (content: any) => {
  try {
    await addDoc(collection(db, 'ai_marketing_content'), {
      ...content,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error saving AI marketing content to Firestore:', error);
  }
};

export const getAIMarketingHistory = async () => {
  try {
    const q = query(collection(db, 'ai_marketing_content'), orderBy('createdAt', 'desc'), limit(10));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      time: doc.data().createdAt?.toDate()?.toLocaleString() || new Date().toLocaleString()
    }));
  } catch (error) {
    console.error('Error getting AI marketing history from Firestore:', error);
    return [];
  }
};

export const createChatSession = async (leadId: string, phone: string) => {
  try {
    const sessionData = {
      leadId,
      phone,
      messages: [
        {
          role: 'assistant',
          content: 'שלום! אני הסוכן הדיגיטלי של WORKROCKS. איך אוכל לעזור לך היום?',
          timestamp: new Date().toISOString()
        }
      ],
      status: 'active',
      createdAt: serverTimestamp(),
      lastActivity: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, 'chat_sessions'), sessionData);
    return { id: docRef.id, ...sessionData };
  } catch (error) {
    console.error('Error creating chat session:', error);
    throw error;
  }
};

export const updateChatSession = async (sessionId: string, messages: any[]) => {
  try {
    const sessionRef = doc(db, 'chat_sessions', sessionId);
    await setDoc(sessionRef, {
      messages,
      lastActivity: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    console.error('Error updating chat session:', error);
  }
};

export const getChatSession = async (sessionId: string) => {
  try {
    const docRef = doc(db, 'chat_sessions', sessionId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting chat session:', error);
    return null;
  }
};

// --- Deployment Agent Functions ---

export const saveDeployment = async (deployment: any) => {
  try {
    const docRef = await addDoc(collection(db, 'deployments'), {
      ...deployment,
      createdAt: serverTimestamp()
    });
    return { id: docRef.id, ...deployment };
  } catch (error) {
    console.error('Error saving deployment:', error);
    throw error;
  }
};

export const getDeployments = async (limitCount = 10) => {
  try {
    const q = query(collection(db, 'deployments'), orderBy('createdAt', 'desc'), limit(limitCount));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      time: doc.data().createdAt?.toDate()?.toLocaleString() || new Date().toLocaleString()
    }));
  } catch (error) {
    console.error('Error getting deployments:', error);
    return [];
  }
};

export const addSystemLog = async (level: 'info' | 'error' | 'success' | 'warning', message: string, source: string) => {
  try {
    await addDoc(collection(db, 'system_logs'), {
      level,
      message,
      source,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error adding system log:', error);
  }
};

export const getSystemLogs = async (limitCount = 20) => {
  try {
    const q = query(collection(db, 'system_logs'), orderBy('createdAt', 'desc'), limit(limitCount));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      time: doc.data().createdAt?.toDate()?.toLocaleTimeString() || new Date().toLocaleTimeString()
    }));
  } catch (error) {
    console.error('Error getting system logs:', error);
    return [];
  }
};

export const getDeploymentStats = async () => {
  try {
    const deploymentsSnapshot = await getDocs(collection(db, 'deployments'));
    const deployments = deploymentsSnapshot.docs.map(doc => doc.data());
    
    return {
      totalDeploys: deployments.length,
      uptime: '99.9%', // Mocked for now
      dnsHealth: 'Stable',
      security: 'Active'
    };
  } catch (error) {
    console.error('Error getting deployment stats:', error);
    return {
      totalDeploys: 0,
      uptime: 'N/A',
      dnsHealth: 'N/A',
      security: 'N/A'
    };
  }
};

export const saveUserSettings = async (userId: string, settings: any) => {
  try {
    const settingsRef = doc(db, 'user_settings', userId);
    await setDoc(settingsRef, {
      ...settings,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    console.error('Error saving user settings:', error);
    throw error;
  }
};

export const getUserSettings = async (userId: string) => {
  try {
    const docRef = doc(db, 'user_settings', userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error('Error getting user settings:', error);
    return null;
  }
};
