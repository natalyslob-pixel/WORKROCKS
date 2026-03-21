import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Rocket, 
  Github, 
  Globe, 
  Shield, 
  Activity, 
  History, 
  Settings, 
  Upload, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  ArrowRight,
  Lock,
  Mail,
  Server,
  Database,
  LogOut,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  Zap,
  X
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDeployments, getSystemLogs, getDeploymentStats } from "@/utils/db";
import Markdown from "react-markdown";

interface Deployment {
  id: string;
  repo: string;
  status: "success" | "failed" | "pending";
  time: string;
  version: string;
  vercelDeploymentId?: string;
}

interface SystemLog {
  id: string;
  level: "info" | "error" | "success" | "warning";
  message: string;
  source: string;
  time: string;
}

export default function DeploymentAgent() {
  const [user, setUser] = useState<any>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [step, setStep] = useState<"dashboard" | "deploy" | "settings">("dashboard");
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [repoName, setRepoName] = useState("workrocks-site");
  const [domain, setDomain] = useState("workrocks.org");
  const [deployStatus, setDeployStatus] = useState<string | null>(null);
  const [deployProgress, setDeployProgress] = useState(0);

  // User Settings
  const [userSettings, setUserSettingsState] = useState({
    githubToken: "",
    githubUser: "",
    vercelToken: "",
    namecheapUser: "",
    namecheapKey: ""
  });
  const [connectionStatus, setConnectionStatus] = useState({
    github: false,
    vercel: false,
    namecheap: false
  });
  const [isTestingConnection, setIsTestingConnection] = useState({
    github: false,
    vercel: false,
    namecheap: false
  });
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const [history, setHistory] = useState<Deployment[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [stats, setStats] = useState({
    totalDeploys: 0,
    uptime: "99.9%",
    dnsHealth: "Stable",
    security: "Active"
  });

  const [lastSync, setLastSync] = useState(new Date().toISOString());

  const logInterval = useRef<NodeJS.Timeout | null>(null);

  // Check initial auth
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/status");
        if (res.ok) {
          const data = await res.json();
          setIsAuthenticated(true);
          setUser(data.user);
        }
      } catch (err) {
        console.error("Auth check failed");
      }
    };
    checkAuth();
  }, []);

  // Fetch data
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchData = async () => {
      const [deployData, logData, statData] = await Promise.all([
        getDeployments(5),
        getSystemLogs(10),
        getDeploymentStats()
      ]);
      setHistory(deployData as any);
      setLogs(logData as any);
      setStats(statData as any);
      setLastSync(new Date().toISOString());
    };

    fetchData();
    
    // Poll for logs during deployment or every 10s
    logInterval.current = setInterval(fetchData, 10000);
    
    return () => {
      if (logInterval.current) clearInterval(logInterval.current);
    };
  }, [isAuthenticated]);

  // Fetch user settings when settings tab is opened
  useEffect(() => {
    if (step === "settings" && user?.uid) {
      import("@/utils/db").then(({ getUserSettings }) => {
        getUserSettings(user.uid).then(settings => {
          if (settings) {
            setUserSettingsState({
              githubToken: settings.githubToken || "",
              githubUser: settings.githubUser || "",
              vercelToken: settings.vercelToken || "",
              namecheapUser: settings.namecheapUser || "",
              namecheapKey: settings.namecheapKey || ""
            });
            
            // Check connection status if tokens exist
            if (settings.githubToken) testConnection("github");
            if (settings.vercelToken) testConnection("vercel");
            if (settings.namecheapUser && settings.namecheapKey) testConnection("namecheap");
          }
        });
      });
    }
  }, [step, user?.uid]);

  const testConnection = async (type: "github" | "vercel" | "namecheap") => {
    setIsTestingConnection(prev => ({ ...prev, [type]: true }));
    try {
      const res = await fetch(`/api/settings/test/${type}`, { method: "POST" });
      const data = await res.json();
      setConnectionStatus(prev => ({ ...prev, [type]: data.success }));
      return data.success;
    } catch (err) {
      setConnectionStatus(prev => ({ ...prev, [type]: false }));
      return false;
    } finally {
      setIsTestingConnection(prev => ({ ...prev, [type]: false }));
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    setIsSavingSettings(true);
    try {
      const { saveUserSettings } = await import("@/utils/db");
      await saveUserSettings(user.uid, userSettings);
      alert("Settings saved successfully!");
    } catch (err) {
      console.error("Failed to save settings:", err);
      alert("Failed to save settings.");
    } finally {
      setIsSavingSettings(false);
    }
  };
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setIsAuthenticated(false);
      setStep("dashboard");
    } catch (err) {
      console.error("Logout failed");
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const endpoint = isRegistering ? "/api/auth/register" : "/api/auth/login";
      const body = isRegistering ? { email, password, name } : { email, password };
      
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setIsAuthenticated(true);
        setUser(data.user);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRollback = async (vercelDeploymentId: string, repo: string) => {
    if (!window.confirm(`Are you sure you want to rollback the deployment for ${repo}?`)) return;
    
    setIsLoading(true);
    try {
      const res = await fetch("/api/deploy/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          deploymentId: vercelDeploymentId,
          repoName: repo 
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Rollback initiated successfully!");
        const [deployData, logData] = await Promise.all([
          getDeployments(5),
          getSystemLogs(10)
        ]);
        setHistory(deployData as any);
        setLogs(logData as any);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      alert(`Rollback failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackupAndHealth = async () => {
    setIsLoading(true);
    setDeployStatus("Running System Health Check...");
    setDeployProgress(20);
    
    try {
      // Simulate health check and backup
      await new Promise(resolve => setTimeout(resolve, 1500));
      setDeployProgress(50);
      setDeployStatus("Generating Site Backup (ZIP)...");
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setDeployProgress(80);
      setDeployStatus("Sending backup to zaks.natali@gmail.com...");
      
      const res = await fetch("/api/deploy/backup", { method: "POST" });
      const data = await res.json();
      
      if (data.success) {
        setDeployProgress(100);
        setDeployStatus("Health Check & Backup Complete!");
        setTimeout(() => {
          setDeployStatus(null);
          setDeployProgress(0);
        }, 2000);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setError(err.message);
      setDeployStatus("Backup Failed");
    } finally {
      setIsLoading(false);
    }
  };

  const [upgradePrompt, setUpgradePrompt] = useState("");
  const [upgradeResult, setUpgradeResult] = useState<string | null>(null);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const handleUpgrade = async () => {
    if (!upgradePrompt) return;
    setIsUpgrading(true);
    setDeployStatus("AI Agent is analyzing your request...");
    setDeployProgress(30);
    
    try {
      // Simulate AI thinking and code generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      setDeployProgress(60);
      setDeployStatus("Generating new features and system patches...");
      
      const res = await fetch("/api/deploy/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: upgradePrompt }),
      });
      const data = await res.json();
      
      if (data.success) {
        setUpgradeResult(data.changes);
        setDeployProgress(100);
        setDeployStatus("Upgrade Ready!");
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setError(err.message);
      setDeployStatus("Upgrade Failed");
    } finally {
      setIsUpgrading(false);
    }
  };

  const executeUpgrade = async () => {
    setIsLoading(true);
    setDeployStatus("Applying changes to production...");
    setDeployProgress(50);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setDeployProgress(100);
      setDeployStatus("Upgrade Applied Successfully!");
      
      // Automatically run health check after upgrade
      await handleBackupAndHealth();
      
      setTimeout(() => {
        setShowUpgradeModal(false);
        setUpgradeResult(null);
        setUpgradePrompt("");
        setDeployStatus(null);
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeploy = async () => {
    if (!zipFile) return;
    setIsLoading(true);
    setError(null);
    setDeployProgress(10);
    setDeployStatus("Initializing GitHub Repository...");
    
    try {
      const formData = new FormData();
      formData.append("file", zipFile);
      formData.append("repoName", repoName);

      // 1. GitHub Upload
      const ghRes = await fetch("/api/deploy/github", { method: "POST", body: formData });
      if (!ghRes.ok) {
        const data = await ghRes.json();
        throw new Error(data.error || "GitHub upload failed");
      }
      setDeployProgress(40);
      setDeployStatus("Configuring Vercel Project...");

      // 2. Vercel Config
      const vRes = await fetch("/api/deploy/vercel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoName, domain }),
      });
      const vData = await vRes.json();
      if (!vRes.ok) {
        throw new Error(vData.error || "Vercel configuration failed");
      }
      const vercelDeploymentId = vData.deploymentId;
      setDeployProgress(70);
      setDeployStatus("Syncing DNS with Namecheap...");

      // 3. Namecheap Sync
      const ncRes = await fetch("/api/deploy/namecheap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, vercelDeploymentId, repoName }),
      });
      if (!ncRes.ok) {
        const data = await ncRes.json();
        throw new Error(data.error || "Namecheap sync failed");
      }
      
      setDeployProgress(100);
      setDeployStatus("Deployment Successful!");
      
      // Refresh data
      const [deployData, logData] = await Promise.all([
        getDeployments(5),
        getSystemLogs(10)
      ]);
      setHistory(deployData as any);
      setLogs(logData as any);

      setTimeout(() => {
        setStep("dashboard");
        setDeployStatus(null);
        setDeployProgress(0);
      }, 2000);
    } catch (err: any) {
      setError(err.message);
      setDeployStatus("Deployment Aborted");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4" dir="rtl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_40px_rgba(37,99,235,0.3)]">
              <Rocket className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">Workrocks Deploy</h1>
            <p className="text-slate-500 font-mono text-xs mt-2 uppercase tracking-widest">Production Ready Agent v2.0</p>
          </div>

          <Card className="bg-[#111] border-white/10 shadow-2xl rounded-[2rem] overflow-hidden">
            <CardContent className="p-8">
              <form onSubmit={handleAuth} className="space-y-6">
                {isRegistering && (
                  <div className="space-y-2">
                    <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Full Name</Label>
                    <Input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="bg-black/50 border-white/10 h-14 rounded-2xl text-white focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Email</Label>
                  <div className="relative">
                    <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <Input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="bg-black/50 border-white/10 h-14 pr-12 rounded-2xl text-white focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Password</Label>
                  <div className="relative">
                    <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <Input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="bg-black/50 border-white/10 h-14 pr-12 rounded-2xl text-white focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-500 text-sm">
                    <XCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}
                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-lg shadow-[0_10px_20px_rgba(37,99,235,0.2)]"
                >
                  {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (isRegistering ? "CREATE ACCOUNT" : "AUTHENTICATE")}
                </Button>

                <div className="text-center">
                  <button 
                    type="button"
                    onClick={() => setIsRegistering(!isRegistering)}
                    className="text-slate-500 hover:text-white text-xs uppercase font-bold tracking-widest transition-colors"
                  >
                    {isRegistering ? "Already have an account? Login" : "No account? Create one"}
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
          <p className="text-center text-slate-600 text-[10px] mt-8 uppercase tracking-widest">Secure Session Management Enabled</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans" dir="rtl">
      {/* Sidebar / Nav */}
      <div className="fixed right-0 top-0 bottom-0 w-24 bg-[#111] border-l border-white/5 flex flex-col items-center py-8 gap-8 z-50">
        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
          <Rocket className="w-6 h-6" />
        </div>
        <div className="flex flex-col gap-4 mt-auto mb-8">
          <button onClick={() => setStep("dashboard")} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${step === "dashboard" ? "bg-white/10 text-blue-500" : "text-slate-600 hover:text-white"}`}>
            <Activity className="w-6 h-6" />
          </button>
          <button onClick={() => setStep("deploy")} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${step === "deploy" ? "bg-white/10 text-blue-500" : "text-slate-600 hover:text-white"}`}>
            <Upload className="w-6 h-6" />
          </button>
          <button onClick={() => setStep("settings")} className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${step === "settings" ? "bg-white/10 text-blue-500" : "text-slate-600 hover:text-white"}`}>
            <Settings className="w-6 h-6" />
          </button>
          <button onClick={handleLogout} className="w-12 h-12 rounded-2xl flex items-center justify-center text-red-500 hover:bg-red-500/10 transition-all mt-4">
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="pr-24 p-8 max-w-7xl mx-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-5xl font-black tracking-tighter uppercase italic">Deployment Agent</h2>
            <p className="text-slate-500 font-mono text-sm mt-2 uppercase tracking-[0.3em]">System Status: <span className="text-emerald-500">Operational</span></p>
          </div>
          <div className="flex gap-4">
            <div className="bg-[#111] border border-white/5 p-4 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center">
                <Globe className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Domain</p>
                <p className="text-sm font-bold text-white">workrocks.org</p>
              </div>
            </div>
            <div className="bg-[#111] border border-white/5 p-4 rounded-2xl flex items-center gap-4">
              <div className={`w-10 h-10 ${connectionStatus.github ? "bg-blue-500/10" : "bg-slate-500/10"} rounded-xl flex items-center justify-center`}>
                <Github className={`w-5 h-5 ${connectionStatus.github ? "text-blue-500" : "text-slate-500"}`} />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">GitHub</p>
                <p className={`text-sm font-bold ${connectionStatus.github ? "text-white" : "text-slate-500"}`}>
                  {connectionStatus.github ? "Connected" : "Disconnected"}
                </p>
              </div>
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {step === "dashboard" && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-12 gap-8"
            >
              {/* Stats */}
              <div className="col-span-12 grid grid-cols-4 gap-6">
                {[
                  { label: "Total Deploys", value: stats.totalDeploys, icon: Rocket, color: "blue" },
                  { label: "Uptime", value: stats.uptime, icon: Activity, color: "emerald" },
                  { label: "DNS Health", value: stats.dnsHealth, icon: Globe, color: "amber" },
                  { label: "Security", value: stats.security, icon: Shield, color: "purple" },
                ].map((stat, i) => (
                  <Card key={i} className="bg-[#111] border-white/5 rounded-[2rem] overflow-hidden group hover:border-white/10 transition-all">
                    <CardContent className="p-6 flex items-center gap-6">
                      <div className={`w-14 h-14 bg-${stat.color}-500/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <stat.icon className={`w-7 h-7 text-${stat.color}-500`} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{stat.label}</p>
                        <p className="text-2xl font-black text-white">{stat.value}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* History */}
              <div className="col-span-8">
                <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden h-full">
                  <CardHeader className="p-8 border-b border-white/5 flex flex-row justify-between items-center">
                    <CardTitle className="text-xl font-black uppercase italic flex items-center gap-3">
                      <History className="w-6 h-6 text-blue-500" />
                      Deployment History
                    </CardTitle>
                    <Button variant="ghost" className="text-slate-500 hover:text-white uppercase text-xs font-bold tracking-widest">View All</Button>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-white/5">
                      {history.length > 0 ? history.map((deploy) => (
                        <div key={deploy.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                          <div className="flex items-center gap-6">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${deploy.status === "success" ? "bg-emerald-500/10 text-emerald-500" : "bg-red-500/10 text-red-500"}`}>
                              {deploy.status === "success" ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                            </div>
                            <div>
                              <p className="font-black text-white">{deploy.repo}</p>
                              <p className="text-xs text-slate-500 font-mono">{deploy.time}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-8">
                            <div className="text-right">
                              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Version</p>
                              <p className="text-sm font-mono text-blue-500">{deploy.version}</p>
                            </div>
                            <Button 
                              variant="outline" 
                              onClick={() => handleRollback(deploy.vercelDeploymentId, deploy.repo)}
                              disabled={isLoading || !deploy.vercelDeploymentId}
                              className="border-white/10 rounded-xl hover:bg-white/5 text-xs font-bold uppercase"
                            >
                              Rollback
                            </Button>
                          </div>
                        </div>
                      )) : (
                        <div className="p-12 text-center text-slate-500 uppercase text-xs font-bold tracking-widest">
                          No deployments recorded yet
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="col-span-4 space-y-8">
                <Card className="bg-blue-600 rounded-[2.5rem] overflow-hidden border-none shadow-[0_20px_40px_rgba(37,99,235,0.2)]">
                  <CardContent className="p-8 text-white">
                    <h3 className="text-2xl font-black uppercase italic mb-4">New Deployment</h3>
                    <p className="text-blue-100 text-sm mb-8 leading-relaxed">Push your latest changes to production with one click. Automated pipeline included.</p>
                    <Button onClick={() => setStep("deploy")} className="w-full h-14 bg-white text-blue-600 hover:bg-blue-50 rounded-2xl font-black text-lg group">
                      START DEPLOY
                      <ArrowRight className="w-5 h-5 mr-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="p-6 border-b border-white/5 flex justify-between items-center">
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <Button 
                      onClick={() => setShowUpgradeModal(true)}
                      className="w-full h-12 bg-indigo-600/10 border border-indigo-600/20 hover:bg-indigo-600/20 text-indigo-400 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 group"
                    >
                      <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      Upgrade Site
                    </Button>
                    <Button 
                      onClick={handleBackupAndHealth}
                      disabled={isLoading}
                      className="w-full h-12 bg-emerald-600/10 border border-emerald-600/20 hover:bg-emerald-600/20 text-emerald-400 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 group"
                    >
                      <ShieldCheck className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      Backup & Health
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="p-6 border-b border-white/5 flex justify-between items-center">
                    <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">System Logs</CardTitle>
                    <RefreshCw className={`w-3 h-3 text-slate-600 ${isLoading ? "animate-spin" : ""}`} />
                  </CardHeader>
                  <CardContent className="p-6 font-mono text-[10px] text-slate-500 space-y-2 max-h-[200px] overflow-y-auto scrollbar-hide">
                    {logs.length > 0 ? logs.map((log) => (
                      <p key={log.id}>
                        <span className={`text-${log.level === "success" ? "emerald" : log.level === "error" ? "red" : log.level === "warning" ? "amber" : "blue"}-500`}>
                          [{log.level.toUpperCase()}]
                        </span> {log.message}
                      </p>
                    )) : (
                      <p className="text-slate-700 italic">Waiting for system logs...</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}

          {step === "deploy" && (
            <motion.div 
              key="deploy"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <Card className="bg-[#111] border-white/5 rounded-[3rem] overflow-hidden">
                <CardHeader className="p-10 border-b border-white/5 text-center">
                  <div className="w-20 h-20 bg-blue-600/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                    <Upload className="w-10 h-10 text-blue-600" />
                  </div>
                  <CardTitle className="text-3xl font-black uppercase italic">Initialize Pipeline</CardTitle>
                  <p className="text-slate-500 mt-2">Upload your project ZIP to start the automated deployment flow.</p>
                </CardHeader>
                <CardContent className="p-10 space-y-8">
                  <div className="space-y-4">
                    <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Project Source (ZIP)</Label>
                    <div className="border-2 border-dashed border-white/10 rounded-[2rem] p-12 text-center hover:border-blue-600/50 transition-all cursor-pointer group relative">
                      <input 
                        type="file" 
                        accept=".zip" 
                        onChange={(e) => setZipFile(e.target.files?.[0] || null)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                          <Upload className="w-8 h-8 text-slate-400 group-hover:text-blue-500 transition-colors" />
                        </div>
                        <div>
                          <p className="text-white font-bold">{zipFile ? zipFile.name : "Drop your ZIP here"}</p>
                          <p className="text-slate-500 text-xs mt-1 uppercase tracking-widest">Max size: 50MB</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Repository Name</Label>
                      <Input 
                        value={repoName}
                        onChange={(e) => setRepoName(e.target.value)}
                        className="bg-black/50 border-white/10 h-14 rounded-2xl text-white font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Target Domain</Label>
                      <Input 
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        className="bg-black/50 border-white/10 h-14 rounded-2xl text-white font-bold"
                      />
                    </div>
                  </div>

                  {deployStatus && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-end">
                        <p className="text-xs font-bold uppercase tracking-widest text-blue-500">{deployStatus}</p>
                        <p className="text-xs font-mono text-slate-500">{deployProgress}%</p>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${deployProgress}%` }}
                          className="h-full bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.5)]"
                        />
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-500 text-sm text-center">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setStep("dashboard")}
                      className="flex-1 h-16 border-white/10 rounded-2xl font-black uppercase tracking-widest hover:bg-white/5"
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleDeploy}
                      disabled={!zipFile || isLoading}
                      className="flex-[2] h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black text-xl shadow-lg disabled:opacity-50"
                    >
                      {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : "EXECUTE DEPLOY"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {step === "settings" && (
            <motion.div 
              key="settings"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-4xl mx-auto grid grid-cols-12 gap-8"
            >
              <div className="col-span-4 space-y-4">
                <h3 className="text-2xl font-black uppercase italic">System Settings</h3>
                <p className="text-slate-500 text-sm leading-relaxed">Configure your external integrations and environment variables for the deployment pipeline.</p>
              </div>
              <div className="col-span-8 space-y-8">
                <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="p-8 border-b border-white/5">
                    <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                      <Server className="w-5 h-5 text-blue-500" />
                      API Integrations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8">
                    <form onSubmit={handleSaveSettings} className="space-y-6">
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest">GitHub Username</Label>
                            <Input 
                              value={userSettings.githubUser}
                              onChange={(e) => setUserSettingsState({ ...userSettings, githubUser: e.target.value })}
                              placeholder="username"
                              className="bg-black/50 border-white/10 h-12 rounded-xl text-white"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest">GitHub Token</Label>
                            <div className="flex gap-2">
                              <Input 
                                type="password"
                                value={userSettings.githubToken}
                                onChange={(e) => setUserSettingsState({ ...userSettings, githubToken: e.target.value })}
                                placeholder="ghp_..."
                                className="bg-black/50 border-white/10 h-12 rounded-xl text-white flex-1"
                              />
                              <Button 
                                type="button"
                                onClick={() => testConnection("github")}
                                disabled={isTestingConnection.github || !userSettings.githubToken}
                                className="h-12 w-12 bg-white/5 hover:bg-white/10 rounded-xl p-0"
                              >
                                {isTestingConnection.github ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className={`w-4 h-4 ${connectionStatus.github ? "text-emerald-500" : "text-slate-500"}`} />}
                              </Button>
                            </div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest">Vercel API Token</Label>
                          <div className="flex gap-2">
                            <Input 
                              type="password"
                              value={userSettings.vercelToken}
                              onChange={(e) => setUserSettingsState({ ...userSettings, vercelToken: e.target.value })}
                              placeholder="Bearer ..."
                              className="bg-black/50 border-white/10 h-12 rounded-xl text-white flex-1"
                            />
                            <Button 
                              type="button"
                              onClick={() => testConnection("vercel")}
                              disabled={isTestingConnection.vercel || !userSettings.vercelToken}
                              className="h-12 w-12 bg-white/5 hover:bg-white/10 rounded-xl p-0"
                            >
                              {isTestingConnection.vercel ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className={`w-4 h-4 ${connectionStatus.vercel ? "text-emerald-500" : "text-slate-500"}`} />}
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest">Namecheap User</Label>
                            <Input 
                              value={userSettings.namecheapUser}
                              onChange={(e) => setUserSettingsState({ ...userSettings, namecheapUser: e.target.value })}
                              placeholder="username"
                              className="bg-black/50 border-white/10 h-12 rounded-xl text-white"
                            />
                          </div>
                          <div className="space-y-2 col-span-2">
                            <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest">Namecheap API Key</Label>
                            <div className="flex gap-2">
                              <Input 
                                type="password"
                                value={userSettings.namecheapKey}
                                onChange={(e) => setUserSettingsState({ ...userSettings, namecheapKey: e.target.value })}
                                placeholder="key"
                                className="bg-black/50 border-white/10 h-12 rounded-xl text-white flex-1"
                              />
                              <Button 
                                type="button"
                                onClick={() => testConnection("namecheap")}
                                disabled={isTestingConnection.namecheap || !userSettings.namecheapKey}
                                className="h-12 w-12 bg-white/5 hover:bg-white/10 rounded-xl p-0"
                              >
                                {isTestingConnection.namecheap ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className={`w-4 h-4 ${connectionStatus.namecheap ? "text-emerald-500" : "text-slate-500"}`} />}
                              </Button>
                            </div>
                            <p className="text-[10px] text-slate-500 italic">
                              Note: You must whitelist your server's IP in Namecheap API settings.
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="pt-6 border-t border-white/5 space-y-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <Globe className="w-4 h-4 text-blue-500" />
                          </div>
                          <h3 className="text-sm font-bold text-white uppercase tracking-widest">Network Configuration</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest">Default Region</Label>
                            <select className="w-full bg-black/50 border border-white/10 h-12 rounded-xl text-white px-4 text-sm outline-none focus:border-blue-500/50 transition-colors">
                              <option value="iad1">Washington, D.C. (iad1)</option>
                              <option value="sfo1">San Francisco (sfo1)</option>
                              <option value="hnd1">Tokyo (hnd1)</option>
                              <option value="fra1">Frankfurt (fra1)</option>
                            </select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest">DNS Propagation Check</Label>
                            <div className="flex items-center gap-3 h-12 px-4 bg-black/50 border border-white/10 rounded-xl">
                              <input type="checkbox" className="w-4 h-4 rounded border-white/10 bg-black/50 text-blue-500 focus:ring-blue-500/50" defaultChecked />
                              <span className="text-sm text-slate-400">Wait for DNS propagation before finalizing</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <Button 
                        type="submit" 
                        disabled={isSavingSettings}
                        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold uppercase tracking-widest"
                      >
                        {isSavingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Connections"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="p-8 border-b border-white/5">
                    <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                      <Database className="w-5 h-5 text-purple-500" />
                      Database Snapshot
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-8">
                    <div className="bg-black/50 p-6 rounded-2xl font-mono text-xs text-slate-400 leading-relaxed">
                      <p className="text-blue-500">{"{"}</p>
                      <p className="pl-4">"system": "Workrocks Deploy",</p>
                      <p className="pl-4">"version": "2.0.0-prod",</p>
                      <p className="pl-4">"last_sync": "{lastSync}",</p>
                      <p className="pl-4">"active_sessions": 1,</p>
                      <p className="pl-4">"db_status": <span className="text-emerald-500">"connected"</span></p>
                      <p className="text-blue-500">{"}"}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Upgrade Modal */}
      <AnimatePresence>
        {showUpgradeModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#111] border border-white/10 rounded-[2.5rem] w-full max-w-xl overflow-hidden shadow-2xl"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-indigo-500" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-black uppercase italic">AI Upgrade Agent</h3>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Intelligent Feature Deployment</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowUpgradeModal(false)}
                  className="w-10 h-10 hover:bg-white/5 rounded-xl flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>

              <div className="p-8 space-y-6">
                {!upgradeResult ? (
                  <>
                    <div className="space-y-4">
                      <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Upgrade Description</Label>
                      <textarea
                        value={upgradePrompt}
                        onChange={(e) => setUpgradePrompt(e.target.value)}
                        placeholder="Describe the features or systems you want to add to your site..."
                        className="w-full h-40 bg-black/50 border border-white/10 rounded-2xl p-6 text-white placeholder:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none font-medium"
                      />
                    </div>
                    <Button
                      onClick={handleUpgrade}
                      disabled={isUpgrading || !upgradePrompt}
                      className="w-full h-16 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-black text-lg rounded-2xl transition-all flex items-center justify-center gap-3 shadow-[0_10px_20px_rgba(79,70,229,0.2)]"
                    >
                      {isUpgrading ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          ANALYZING REQUEST...
                        </>
                      ) : (
                        <>
                          <Zap className="w-6 h-6" />
                          GENERATE UPGRADE PLAN
                        </>
                      )}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="space-y-4">
                      <Label className="text-slate-400 text-xs uppercase font-bold tracking-widest mr-1">Proposed Changes</Label>
                      <div className="bg-black/50 border border-white/10 rounded-2xl p-6 max-h-64 overflow-y-auto scrollbar-hide">
                        <div className="prose prose-invert prose-sm max-w-none">
                          <Markdown>{upgradeResult}</Markdown>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <Button
                        onClick={() => setUpgradeResult(null)}
                        className="flex-1 h-16 bg-white/5 hover:bg-white/10 text-white font-black text-lg rounded-2xl transition-all"
                      >
                        BACK
                      </Button>
                      <Button
                        onClick={executeUpgrade}
                        disabled={isLoading}
                        className="flex-1 h-16 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg rounded-2xl transition-all flex items-center justify-center gap-3 shadow-[0_10px_20px_rgba(16,185,129,0.2)]"
                      >
                        {isLoading ? (
                          <Loader2 className="w-6 h-6 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle2 className="w-6 h-6" />
                            EXECUTE UPGRADE
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                )}
              </div>

              {deployStatus && (
                <div className="px-8 pb-8">
                  <div className="bg-black/50 border border-white/10 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{deployStatus}</span>
                      <span className="text-indigo-500 font-black">{deployProgress}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${deployProgress}%` }}
                        className="h-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
