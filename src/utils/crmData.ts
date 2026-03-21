import { saveLead, getAllUsers, getLeadsFromFirestore, getWebsites } from './db';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import * as XLSX from 'xlsx';

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: 'new' | 'initial_material' | 'meeting_pending' | 'meeting_held' | 'quote_sent' | 'hot' | 'follow_up' | 'not_relevant' | 'relevant';
  source: string;
  assignedTo: string;
  notRelevantReason?: string;
  createdAt: string;
  topic: string;
}

export interface Project {
  id: string;
  name: string;
  location: string;
  status: 'planning' | 'construction' | 'completed';
  units: Unit[];
}

export interface Unit {
  id: string;
  number: string;
  floor: number;
  rooms: number;
  area: number;
  price: number;
  status: 'available' | 'sold' | 'reserved';
  projectId: string;
}

export interface PaymentStep {
  id: string;
  label: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  proofUrl?: string;
}

export const getLeads = (): Lead[] => {
  return JSON.parse(localStorage.getItem('workrocks_leads') || '[]');
};

export const updateLeadStatus = async (leadId: string, status: Lead['status'], reason?: string) => {
  // Update Firestore if it's a Firestore lead (id doesn't start with lead_)
  if (!leadId.startsWith('lead_')) {
    try {
      const leadRef = doc(db, 'leads', leadId);
      await updateDoc(leadRef, {
        status,
        ...(reason && { notRelevantReason: reason })
      });
    } catch (error) {
      console.error('Error updating lead status in Firestore:', error);
    }
  }

  const leads = getLeads();
  const updated = leads.map(l => l.id === leadId ? { ...l, status, notRelevantReason: reason } : l);
  localStorage.setItem('workrocks_leads', JSON.stringify(updated));
};

export const exportLeadsToExcel = (leads: Lead[], fileName: string = 'leads_report.xlsx') => {
  const worksheet = XLSX.utils.json_to_sheet(leads.map(lead => ({
    'שם': lead.name,
    'טלפון': lead.phone,
    'אימייל': lead.email,
    'נושא': lead.topic,
    'מקור': lead.source,
    'סטטוס': lead.status,
    'אחראי': lead.assignedTo,
    'תאריך יצירה': lead.createdAt,
    'סיבת פסילה': lead.notRelevantReason || ''
  })));
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Leads');
  XLSX.writeFile(workbook, fileName);
};

export const exportAllDataToExcel = async (leads: Lead[], projects: Project[], fileName: string = 'workrocks_full_export.xlsx') => {
  const workbook = XLSX.utils.book_new();

  // Leads Sheet
  const leadsWS = XLSX.utils.json_to_sheet(leads.map(lead => ({
    'שם': lead.name,
    'טלפון': lead.phone,
    'אימייל': lead.email,
    'נושא': lead.topic,
    'מקור': lead.source,
    'סטטוס': lead.status,
    'אחראי': lead.assignedTo,
    'תאריך יצירה': lead.createdAt,
    'סיבת פסילה': lead.notRelevantReason || ''
  })));
  XLSX.utils.book_append_sheet(workbook, leadsWS, 'Leads');

  // Projects Sheet
  const projectsWS = XLSX.utils.json_to_sheet(projects.map(p => ({
    'שם הפרויקט': p.name,
    'מיקום': p.location,
    'סטטוס': p.status,
    'מספר יחידות': p.units.length
  })));
  XLSX.utils.book_append_sheet(workbook, projectsWS, 'Projects');

  // Units Sheet
  const allUnits = projects.flatMap(p => p.units.map(u => ({
    'פרויקט': p.name,
    'מספר יחידה': u.number,
    'קומה': u.floor,
    'חדרים': u.rooms,
    'שטח': u.area,
    'מחיר': u.price,
    'סטטוס': u.status
  })));
  const unitsWS = XLSX.utils.json_to_sheet(allUnits);
  XLSX.utils.book_append_sheet(workbook, unitsWS, 'Units');

  // Users Sheet
  const users = getAllUsers();
  const usersWS = XLSX.utils.json_to_sheet(users.map((u: any) => ({
    'שם משתמש': u.username,
    'תפקיד': u.role,
    'מזהה ארגון': u.tenantId,
    'סטטוס': u.isDeleted ? 'מחוק' : 'פעיל'
  })));
  XLSX.utils.book_append_sheet(workbook, usersWS, 'Users');

  // Websites Sheet
  const websites = await getWebsites();
  const websitesWS = XLSX.utils.json_to_sheet(websites.map((w: any) => ({
    'שם חברה': w.companyName,
    'מזהה': w.id,
    'תאריך יצירה': w.createdAt
  })));
  XLSX.utils.book_append_sheet(workbook, websitesWS, 'Websites');

  XLSX.writeFile(workbook, fileName);
};

export const getProjects = (): Project[] => {
  const saved = localStorage.getItem('workrocks_projects');
  if (saved) return JSON.parse(saved);
  
  // Initial Mock Data
  const initial: Project[] = [
    {
      id: 'p1',
      name: 'מגדלי העיר',
      location: 'תל אביב',
      status: 'construction',
      units: [
        { id: 'u1001', number: '1001', floor: 10, rooms: 4, area: 115, price: 2450000, status: 'available', projectId: 'p1' },
        { id: 'u1002', number: '1002', floor: 10, rooms: 3, area: 90, price: 1950000, status: 'sold', projectId: 'p1' },
        { id: 'u901', number: '901', floor: 9, rooms: 5, area: 140, price: 3200000, status: 'reserved', projectId: 'p1' },
      ]
    }
  ];
  localStorage.setItem('workrocks_projects', JSON.stringify(initial));
  return initial;
};
