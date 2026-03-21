import React, { useState } from 'react';
import { Building2, MapPin, Home, CheckCircle2, AlertCircle, ArrowRight, FileArchive, Download } from 'lucide-react';
import { getProjects, Project, Unit } from '../utils/crmData';
import Apartment3DViewer from '../components/Apartment3DViewer';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export default function CRMProjects() {
  const [projects] = useState<Project[]>(getProjects());
  const [selectedProject, setSelectedProject] = useState<Project | null>(projects[0]);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);

  const handleExportProjectsZip = async () => {
    const zip = new JSZip();
    const folder = zip.folder("projects_export");
    
    projects.forEach(project => {
      const projectContent = `
Project Name: ${project.name}
Location: ${project.location}
Total Units: ${project.units.length}

Units Detail:
${project.units.map(u => `Unit ${u.number}: Floor ${u.floor}, Rooms ${u.rooms}, Area ${u.area}sqm, Price ${u.price}, Status ${u.status}`).join('\n')}
      `;
      folder?.file(`${project.name.replace(/\s+/g, '_')}_details.txt`, projectContent);
    });

    const blob = await zip.generateAsync({ type: "blob" });
    saveAs(blob, `crm_projects_export_${new Date().toLocaleDateString()}.zip`);
  };

  return (
    <div className="space-y-8">
      {/* Project Selection */}
      <div className="flex justify-between items-center">
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide flex-1">
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProject(p)}
              className={`flex-shrink-0 px-8 py-4 rounded-2xl font-black transition-all shadow-sm border ${
                selectedProject?.id === p.id 
                  ? 'bg-blue-900 text-white border-blue-900 scale-105' 
                  : 'bg-white text-slate-600 border-slate-100 hover:border-blue-200'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        
        <button 
          onClick={handleExportProjectsZip}
          className="bg-orange-600 text-white px-6 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-orange-700 transition shadow-lg ml-4"
        >
          <FileArchive className="w-5 h-5" />
          <span className="hidden sm:inline">ייצוא פרויקטים (ZIP)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Unit Inventory */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-black text-slate-800">מלאי יחידות - {selectedProject?.name}</h3>
              <div className="flex gap-4 text-xs font-bold">
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-emerald-500 rounded-full"></span> פנוי</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-red-500 rounded-full"></span> נמכר</div>
                <div className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded-full"></span> שמור</div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {selectedProject?.units.map((unit) => (
                <button
                  key={unit.id}
                  onClick={() => setSelectedUnit(unit)}
                  className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
                    selectedUnit?.id === unit.id ? 'border-blue-600 bg-blue-50' : 'border-slate-100 hover:border-blue-200'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-400">דירה {unit.number}</span>
                  <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-black ${
                    unit.status === 'available' ? 'bg-emerald-100 text-emerald-700' :
                    unit.status === 'sold' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {unit.floor}
                  </span>
                  <span className="text-[10px] font-bold uppercase text-slate-500">{unit.status}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3D Viewer Section */}
          {selectedUnit && (
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-black text-slate-800">הדמיה תלת מימדית - דירה {selectedUnit.number}</h3>
                <button className="text-blue-600 font-bold hover:underline">פתח במסך מלא</button>
              </div>
              <Apartment3DViewer unitId={selectedUnit.id} />
            </div>
          )}
        </div>

        {/* Unit Details Sidebar */}
        <div className="space-y-6">
          {selectedUnit ? (
            <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 sticky top-8">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 bg-blue-900 rounded-2xl flex items-center justify-center text-white">
                  <Home className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-800">דירה {selectedUnit.number}</h3>
                  <p className="text-slate-400 font-bold">{selectedProject?.name}</p>
                </div>
              </div>

              <div className="space-y-4 mb-8">
                {[
                  { label: 'קומה', value: selectedUnit.floor },
                  { label: 'חדרים', value: selectedUnit.rooms },
                  { label: 'שטח', value: `${selectedUnit.area} מ"ר` },
                  { label: 'מחיר', value: `₪ ${selectedUnit.price.toLocaleString()}` },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between py-3 border-b border-slate-50">
                    <span className="text-slate-400 font-bold">{item.label}</span>
                    <span className="text-slate-800 font-black">{item.value}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <button className="w-full bg-blue-900 text-white py-4 rounded-xl font-black hover:bg-blue-800 transition shadow-lg">
                  שיוך לקוח לדירה
                </button>
                <button className="w-full border-2 border-blue-900 text-blue-900 py-4 rounded-xl font-black hover:bg-blue-50 transition">
                  הפקת הצעת מחיר
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-100 p-12 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center text-slate-400">
              <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
              <p className="font-bold">בחר דירה מהמלאי כדי לצפות בפרטים</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
