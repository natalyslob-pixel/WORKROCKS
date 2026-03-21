import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SocialShare from './components/SocialShare';
import AdminSocialAdder from './components/AdminSocialAdder';
import CRMLayout from './components/CRMLayout';
import ChatWidget from './components/ChatWidget';
import HomeButton from './components/HomeButton';
import MarketplaceAgent from './components/MarketplaceAgent';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Members from './pages/Members';
import Forum from './pages/Forum';
import Housing from './pages/Housing';
import Conference from './pages/Conference';
import JoinExpert from './pages/JoinExpert';
import About from './pages/About';
import CRMDashboard from './pages/CRMDashboard';
import CRMLeads from './pages/CRMLeads';
import CRMProjects from './pages/CRMProjects';
import CRMTasks from './pages/CRMTasks';
import CRMUsers from './pages/CRMUsers';
import ClientPortal from './pages/ClientPortal';
import ClientSite from './pages/ClientSite';
import AIAgents from './pages/AIAgents';
import SocialAgent from './pages/SocialAgent';
import RealEstate from './pages/RealEstate';
import PublishListing from './pages/PublishListing';
import AdminApproval from './pages/AdminApproval';
import LeadManagement from './pages/LeadManagement';
import ProjectDetail from './pages/ProjectDetail';
import PropertyDetail from './pages/PropertyDetail';
import VirtualTour from './pages/VirtualTour';
import Marketplace from './pages/Marketplace';
import ProductDetail from './pages/ProductDetail';
import SellProduct from './pages/SellProduct';
import MyOrders from './pages/MyOrders';
import AdminMarketplace from './pages/AdminMarketplace';

function ProtectedRoute({ children, roles }: { children: React.ReactNode, roles?: string[] }) {
  const { user, isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900"></div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" />;
  if (roles && !roles.includes(user!.role)) return <Navigate to="/" />;
  return <>{children}</>;
}

function CopyProtection() {
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const isPrivileged = user && (user.role === 'admin' || user.role === 'agent');
     
    if (!isPrivileged) {
      document.body.style.userSelect = 'none';
      document.body.style.webkitUserSelect = 'none';
    } else {
      document.body.style.userSelect = 'auto';
      document.body.style.webkitUserSelect = 'auto';
    }
   
    const preventAction = (e: Event) => {
      if (!isPrivileged) {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
          return;
        }
        e.preventDefault();
      }
    };

    document.addEventListener('copy', preventAction);
    document.addEventListener('contextmenu', preventAction);

    return () => {
      document.removeEventListener('copy', preventAction);
      document.removeEventListener('contextmenu', preventAction);
      document.body.style.userSelect = 'auto';
      document.body.style.webkitUserSelect = 'auto';
    };
  }, [location.pathname, user]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isCRM = location.pathname.startsWith('/crm');
  const isClient = location.pathname.startsWith('/portal');

  return (
    <div className="flex flex-col min-h-screen">
      <MarketplaceAgent />
      <CopyProtection />
      <AdminSocialAdder />
      <HomeButton />
      {!isCRM && !isClient && <SocialShare />}
      {!isCRM && !isClient && <ChatWidget />}
      {!isCRM && !isClient && <Navbar />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/members" element={<ProtectedRoute><Members /></ProtectedRoute>} />
          <Route path="/members/forum/:categorySlug" element={<ProtectedRoute><Forum /></ProtectedRoute>} />
          <Route path="/housing" element={<Housing />} />
          <Route path="/conference-2026" element={<Conference />} />
          <Route path="/join/expert" element={<JoinExpert />} />
          <Route path="/about" element={<About />} />
          <Route path="/site/:id" element={<ClientSite />} />
          
          {/* CRM Routes */}
          <Route path="/crm" element={<ProtectedRoute roles={['admin', 'agent']}><CRMLayout><CRMDashboard /></CRMLayout></ProtectedRoute>} />
          <Route path="/crm/leads" element={<ProtectedRoute roles={['admin', 'agent']}><CRMLayout><CRMLeads /></CRMLayout></ProtectedRoute>} />
          <Route path="/crm/projects" element={<ProtectedRoute roles={['admin', 'agent']}><CRMLayout><CRMProjects /></CRMLayout></ProtectedRoute>} />
          <Route path="/crm/tasks" element={<ProtectedRoute roles={['admin', 'agent']}><CRMLayout><CRMTasks /></CRMLayout></ProtectedRoute>} />
          <Route path="/crm/users" element={<ProtectedRoute roles={['admin']}><CRMLayout><CRMUsers /></CRMLayout></ProtectedRoute>} />
          
          {/* AI Agents System */}
          <Route path="/agents" element={<ProtectedRoute roles={['admin', 'agent']}><AIAgents /></ProtectedRoute>} />
          <Route path="/agents/social" element={<ProtectedRoute roles={['admin', 'agent']}><SocialAgent /></ProtectedRoute>} />
          
          {/* Client Portal */}
          <Route path="/portal" element={<ProtectedRoute roles={['client_user', 'client_admin', 'admin']}><ClientPortal /></ProtectedRoute>} />
          
          {/* Real Estate Module */}
          <Route path="/real-estate" element={<RealEstate />} />
          <Route path="/real-estate/publish" element={<ProtectedRoute><PublishListing /></ProtectedRoute>} />
          <Route path="/real-estate/admin" element={<ProtectedRoute roles={['admin']}><AdminApproval /></ProtectedRoute>} />
          <Route path="/real-estate/leads" element={<ProtectedRoute><LeadManagement /></ProtectedRoute>} />
          <Route path="/real-estate/project/:id" element={<ProjectDetail />} />
          <Route path="/real-estate/property/:id" element={<PropertyDetail />} />
          <Route path="/virtual-tour" element={<VirtualTour />} />

          {/* Marketplace Module */}
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/marketplace/product/:id" element={<ProductDetail />} />
          <Route path="/marketplace/sell" element={<ProtectedRoute><SellProduct /></ProtectedRoute>} />
          <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
          <Route path="/marketplace/admin" element={<ProtectedRoute roles={['admin']}><AdminMarketplace /></ProtectedRoute>} />
        </Routes>
      </main>
      {!isCRM && !isClient && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
          <AppContent />
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}
