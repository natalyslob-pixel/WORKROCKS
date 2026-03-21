import React, { useState, useEffect } from "react";
import { 
  Share2, 
  Search, 
  Mail, 
  TrendingUp, 
  Calendar, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  Facebook, 
  Instagram, 
  Linkedin, 
  Send, 
  Youtube,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  Settings2,
  Play,
  Loader2,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Badge } from "../components/ui/badge";
import { db } from "../utils/db";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";

const PLATFORMS = [
  { id: "Facebook", icon: Facebook, color: "text-blue-500" },
  { id: "Instagram", icon: Instagram, color: "text-pink-500" },
  { id: "LinkedIn", icon: Linkedin, color: "text-blue-700" },
  { id: "Telegram", icon: Send, color: "text-sky-500" },
  { id: "TikTok", icon: Share2, color: "text-white" },
];

export default function SocialAgent() {
  const [activeTab, setActiveTab] = useState<"overview" | "social" | "seo" | "reports">("overview");
  const [isPosting, setIsPosting] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [seoStats, setSeoStats] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    const qPosts = query(collection(db, "social_posts"), orderBy("createdAt", "desc"), limit(10));
    const unsubPosts = onSnapshot(qPosts, (snap) => {
      setPosts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qSeo = query(collection(db, "seo_stats"), orderBy("createdAt", "desc"), limit(10));
    const unsubSeo = onSnapshot(qSeo, (snap) => {
      setSeoStats(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const qReports = query(collection(db, "ai_reports"), orderBy("createdAt", "desc"), limit(10));
    const unsubReports = onSnapshot(qReports, (snap) => {
      setReports(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubPosts();
      unsubSeo();
      unsubReports();
    };
  }, []);

  const handleTriggerDaily = async () => {
    setIsPosting(true);
    try {
      for (const platform of PLATFORMS) {
        await fetch("/api/social/post", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            platform: platform.id,
            title: "Daily Website Promotion",
            description: "Check out our latest deployment and features!",
            url: "https://workrocks.pro"
          })
        });
      }
      await fetch("/api/seo/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: "Deployment Agent", url: "https://workrocks.pro" })
      });
      await fetch("/api/reports/daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "zaks.natali@gmail.com" })
      });
      alert("Daily automation cycle completed successfully!");
    } catch (err) {
      console.error(err);
      alert("Automation cycle failed.");
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans selection:bg-blue-500/30">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center border border-blue-500/20">
                <Share2 className="w-6 h-6 text-blue-500" />
              </div>
              <h1 className="text-4xl font-black uppercase tracking-tighter italic">Social & SEO Agent</h1>
            </div>
            <p className="text-slate-500 font-mono text-sm uppercase tracking-widest">Autonomous Marketing & Search Optimization</p>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              onClick={handleTriggerDaily}
              disabled={isPosting}
              className="h-14 px-8 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest flex items-center gap-3 shadow-2xl shadow-blue-500/20"
            >
              {isPosting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5" />}
              Run Daily Cycle
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { label: "Social Reach", value: "12.4K", icon: Share2, color: "text-blue-500" },
            { label: "SEO Position", value: "#3.4", icon: Search, color: "text-emerald-500" },
            { label: "Reports Sent", value: reports.length.toString(), icon: Mail, color: "text-purple-500" },
            { label: "Agent Status", value: "Active", icon: CheckCircle2, color: "text-blue-400" },
          ].map((stat, i) => (
            <div key={i} className="bg-[#111] border border-white/5 p-6 rounded-[2rem] space-y-2">
              <div className="flex items-center justify-between">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{stat.label}</p>
              <p className="text-3xl font-black italic tracking-tighter">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 p-1 bg-[#111] rounded-2xl w-fit border border-white/5">
          {["overview", "social", "seo", "reports"].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t as any)}
              className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                activeTab === t ? "bg-white text-black" : "text-slate-500 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {activeTab === "overview" && (
              <>
                <div className="lg:col-span-2 space-y-8">
                  <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 border-b border-white/5">
                      <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                        <BarChart3 className="w-5 h-5 text-blue-500" />
                        Performance Metrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                      <div className="h-64 flex items-end gap-2">
                        {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
                          <div key={i} className="flex-1 space-y-2">
                            <div 
                              className="w-full bg-blue-500/20 rounded-t-xl border-t border-x border-blue-500/40 relative group"
                              style={{ height: `${h}%` }}
                            >
                              <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold">
                                {h}%
                              </div>
                            </div>
                            <p className="text-[10px] text-center text-slate-500 font-bold uppercase">Day {i+1}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                      <CardHeader className="p-8 border-b border-white/5">
                        <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                          <Settings2 className="w-5 h-5 text-slate-500" />
                          Agent Config
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-8 space-y-6">
                        <div className="space-y-2">
                          <Label className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Target Website</Label>
                          <Input readOnly value="https://workrocks.pro" className="bg-black/50 border-white/10 h-12 rounded-xl text-white font-mono text-sm" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Report Recipient</Label>
                          <Input readOnly value="zaks.natali@gmail.com" className="bg-black/50 border-white/10 h-12 rounded-xl text-white font-mono text-sm" />
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                      <CardHeader className="p-8 border-b border-white/5">
                        <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                          <Clock className="w-5 h-5 text-slate-500" />
                          Next Schedule
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-8 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center border border-blue-500/20">
                          <Calendar className="w-8 h-8 text-blue-500" />
                        </div>
                        <div>
                          <p className="text-2xl font-black italic tracking-tighter">Tomorrow, 08:00</p>
                          <p className="text-xs text-slate-500 uppercase font-bold tracking-widest">Daily Automation Cycle</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                <div className="space-y-8">
                  <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden h-full">
                    <CardHeader className="p-8 border-b border-white/5">
                      <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                        <Clock className="w-5 h-5 text-blue-500" />
                        Recent Activity
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="divide-y divide-white/5">
                        {posts.slice(0, 5).map((post, i) => (
                          <div key={i} className="p-6 flex items-start gap-4 hover:bg-white/[0.02] transition-colors">
                            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0">
                              <Share2 className="w-5 h-5 text-slate-400" />
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-white">{post.title}</p>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-[8px] uppercase font-black tracking-widest border-white/10 text-slate-500">
                                  {post.platform}
                                </Badge>
                                <span className="text-[10px] text-slate-600 font-bold uppercase">
                                  {new Date(post.createdAt?.toDate?.() || post.createdAt).toLocaleTimeString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {activeTab === "social" && (
              <div className="lg:col-span-3 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {PLATFORMS.map((p) => (
                    <div key={p.id} className="bg-[#111] border border-white/5 p-6 rounded-[2rem] flex flex-col items-center gap-4">
                      <div className={`w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10`}>
                        <p.icon className={`w-6 h-6 ${p.color}`} />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-black uppercase tracking-widest">{p.id}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase">Active</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="p-8 border-b border-white/5 flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                      <Share2 className="w-5 h-5 text-blue-500" />
                      Social Post History
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/5">
                            <th className="p-6 text-[10px] text-slate-500 uppercase font-black tracking-widest">Platform</th>
                            <th className="p-6 text-[10px] text-slate-500 uppercase font-black tracking-widest">Title</th>
                            <th className="p-6 text-[10px] text-slate-500 uppercase font-black tracking-widest">Status</th>
                            <th className="p-6 text-[10px] text-slate-500 uppercase font-black tracking-widest">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {posts.map((post) => (
                            <tr key={post.id} className="hover:bg-white/[0.02] transition-colors group">
                              <td className="p-6">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                                    <Share2 className="w-4 h-4 text-slate-400" />
                                  </div>
                                  <span className="text-xs font-bold text-white">{post.platform}</span>
                                </div>
                              </td>
                              <td className="p-6 text-xs font-medium text-slate-400">{post.title}</td>
                              <td className="p-6">
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] uppercase font-black tracking-widest">
                                  {post.status}
                                </Badge>
                              </td>
                              <td className="p-6 text-[10px] text-slate-600 font-bold uppercase">
                                {new Date(post.createdAt?.toDate?.() || post.createdAt).toLocaleString()}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === "seo" && (
              <div className="lg:col-span-3 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 border-b border-white/5">
                      <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                        <Search className="w-5 h-5 text-emerald-500" />
                        Organic Keywords
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="divide-y divide-white/5">
                        {seoStats.map((stat, i) => (
                          <div key={i} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-white">{stat.keyword}</p>
                              <p className="text-[10px] text-slate-500 font-mono">{stat.url}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-black italic tracking-tighter">#{stat.position}</p>
                              <div className={`flex items-center justify-end gap-1 text-[10px] font-bold ${stat.change >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                                {stat.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                {Math.abs(stat.change)}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="lg:col-span-2 bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 border-b border-white/5">
                      <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                        <TrendingUp className="w-5 h-5 text-emerald-500" />
                        Search Visibility
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                      <div className="h-80 flex items-end gap-1">
                        {Array.from({ length: 30 }).map((_, i) => {
                          const h = 30 + Math.random() * 70;
                          return (
                            <div 
                              key={i} 
                              className="flex-1 bg-emerald-500/20 rounded-t-sm border-t border-emerald-500/40"
                              style={{ height: `${h}%` }}
                            />
                          );
                        })}
                      </div>
                      <div className="flex justify-between mt-4 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                        <span>30 Days Ago</span>
                        <span>Today</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {activeTab === "reports" && (
              <div className="lg:col-span-3 space-y-8">
                <Card className="bg-[#111] border-white/5 rounded-[2.5rem] overflow-hidden">
                  <CardHeader className="p-8 border-b border-white/5">
                    <CardTitle className="text-lg font-black uppercase tracking-widest flex items-center gap-3">
                      <FileText className="w-5 h-5 text-purple-500" />
                      Daily Report History
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-white/5">
                      {reports.map((report) => (
                        <div key={report.id} className="p-8 space-y-4 hover:bg-white/[0.02] transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center border border-purple-500/20">
                                <Mail className="w-6 h-6 text-purple-500" />
                              </div>
                              <div>
                                <h3 className="text-lg font-black italic tracking-tighter">{report.title}</h3>
                                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Sent to zaks.natali@gmail.com</p>
                              </div>
                            </div>
                            <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[10px] uppercase font-black tracking-widest px-4 py-1">
                              {report.status}
                            </Badge>
                          </div>
                          <div className="bg-black/50 border border-white/5 rounded-2xl p-6 font-mono text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">
                            {report.analysis}
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                            <span>Generated by {report.uploadedBy}</span>
                            <span>{new Date(report.createdAt?.toDate?.() || report.createdAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
