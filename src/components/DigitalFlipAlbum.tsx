import React, { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Upload, ChevronLeft, ChevronRight, Trash2, Image as ImageIcon, Download, Type, Plus } from "lucide-react";

function readFiles(files: FileList) {
  return Promise.all(
    Array.from(files).map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve({
              id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
              name: file.name,
              src: reader.result,
              caption: "",
              note: "",
            });
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })
    )
  );
}

function chunkIntoSpreads(items: any[]) {
  const spreads = [];
  for (let i = 0; i < items.length; i += 2) {
    spreads.push([items[i], items[i + 1] || null]);
  }
  return spreads;
}

function Cover({ title, subtitle, count }: { title: string; subtitle: string; count: number }) {
  return (
    <div className="h-full w-full rounded-3xl bg-blue-900 text-white p-8 md:p-12 flex flex-col justify-between shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
      <div className="flex justify-between items-start relative z-10">
        <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-full text-xs font-black tracking-widest uppercase">
          Digital Album
        </div>
        <div className="text-amber-400 font-black text-sm">{count} תמונות</div>
      </div>

      <div className="space-y-4 text-right relative z-10">
        <h1 className="text-3xl md:text-5xl font-black leading-tight">{title || "האלבום שלי"}</h1>
        <p className="text-base md:text-lg text-white/75 font-medium">{subtitle || "אלבום דיגיטלי לדפדוף עם הוספה חופשית של תמונות"}</p>
      </div>

      <div className="text-xs text-white/50 text-right relative z-10">
        אפשר להעלות כמה תמונות שרוצים, לדפדף ביניהן, ולהוסיף כיתובים לכל עמוד.
      </div>
    </div>
  );
}

function EmptyPage() {
  return (
    <div className="h-full w-full rounded-3xl bg-slate-50 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
      <Plus className="h-12 w-12 mb-4 opacity-20" />
      <div className="text-lg font-bold">העמוד הזה מחכה לתמונה נוספת</div>
    </div>
  );
}

function PhotoPage({ item, onUpdate, onDelete }: { item: any; onUpdate: any; onDelete: any }) {
  if (!item) return null;

  return (
    <div className="h-full w-full rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img src={item.src} alt={item.name} className="w-full h-full object-cover" />
        <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold">
          {item.name}
        </div>
      </div>
      <div className="p-6 flex-grow flex flex-col gap-4">
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block text-right">כותרת</label>
          <input
            value={item.caption}
            onChange={(e) => onUpdate(item.id, { caption: e.target.value })}
            placeholder="כותרת לתמונה"
            className="w-full text-right font-bold text-slate-800 border-b border-slate-100 focus:border-blue-500 outline-none py-1 transition"
          />
        </div>
        <div className="space-y-1 flex-grow">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block text-right">הערות</label>
          <textarea
            value={item.note}
            onChange={(e) => onUpdate(item.id, { note: e.target.value })}
            placeholder="הערה / סיפור קצר על התמונה"
            className="w-full text-right text-sm text-slate-600 border-b border-slate-100 focus:border-blue-500 outline-none py-1 transition resize-none h-24"
          />
        </div>
        <button
          onClick={() => onDelete(item.id)}
          className="flex items-center justify-center gap-2 text-red-500 hover:text-red-600 text-xs font-black transition py-2 hover:bg-red-50 rounded-xl"
        >
          <Trash2 className="h-4 w-4" />
          מחק תמונה
        </button>
      </div>
    </div>
  );
}

export default function DigitalFlipAlbum() {
  const [title, setTitle] = useState("האלבום שלי");
  const [subtitle, setSubtitle] = useState("רגעים, זיכרונות ותמונות שאפשר לדפדף ביניהן");
  const [photos, setPhotos] = useState<any[]>([]);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const spreads = useMemo(() => {
    const photoSpreads = chunkIntoSpreads(photos);
    return [["cover", null], ...photoSpreads];
  }, [photos]);

  const totalSpreads = spreads.length;
  const isFirst = spreadIndex === 0;
  const isLast = spreadIndex === totalSpreads - 1;

  const addPhotos = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newItems = await readFiles(fileList);
    setPhotos((prev) => [...prev, ...newItems]);
    if (spreadIndex === 0 && newItems.length > 0) setSpreadIndex(1);
  };

  const updatePhoto = (id: string, patch: any) => {
    setPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const deletePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
    setSpreadIndex((current) => Math.max(0, Math.min(current, Math.ceil((photos.length - 1) / 2))));
  };

  const exportHtml = () => {
    const html = `
      <!DOCTYPE html>
      <html lang="he" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; padding: 40px; }
          .container { max-width: 800px; mx-auto; background: white; padding: 40px; border-radius: 24px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
          h1 { color: #1e3a8a; margin-bottom: 8px; }
          p { color: #64748b; margin-bottom: 32px; }
          .photo { margin-bottom: 40px; border-bottom: 1px solid #f1f5f9; padding-bottom: 40px; }
          .photo img { width: 100%; border-radius: 16px; margin-bottom: 16px; }
          .photo h3 { margin: 0 0 8px 0; color: #0f172a; }
          .photo p { margin: 0; color: #475569; }
        </style>
      </head>
      <body>
        <div className="container">
          <h1>${title}</h1>
          <p>${subtitle}</p>
          <div className="stats">סה״כ תמונות: ${photos.length}</div>
          <hr />
          ${photos
            .map(
              (p) => `
            <div className="photo">
              <img src="${p.src}" />
              <h3>${p.caption || p.name}</h3>
              <p>${p.note || ""}</p>
            </div>
          `
            )
            .join("")}
        </div>
      </body>
      </html>
    `;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "album"}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentSpread = spreads[spreadIndex] || [null, null];
  const [left, right] = currentSpread;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12" dir="rtl">
      <div className="grid lg:grid-cols-3 gap-12">
        {/* Controls */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 space-y-8">
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-blue-900">ניהול האלבום</h3>
              <p className="text-slate-500 font-bold text-sm">העלה כמה תמונות שתרצה, ערוך כותרות, ודפדף בין העמודים.</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-wider block mr-2">שם האלבום</label>
                <div className="relative">
                  <Type className="h-5 w-5 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full pr-12 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-wider block mr-2">כותרת משנה</label>
                <textarea
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-600 transition font-medium resize-none h-24"
                />
              </div>
            </div>

            <div className="space-y-4">
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => addPhotos(e.target.files)}
              />
              <button
                onClick={() => inputRef.current?.click()}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-blue-700 transition shadow-lg shadow-blue-200"
              >
                <Upload className="h-5 w-5" />
                הוסף תמונות לאלבום
              </button>
              <p className="text-[10px] text-slate-400 text-center font-bold">
                אין הגבלה מובנית במספר התמונות. הכמות תלויה בזיכרון ובביצועי הדפדפן.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
                <div className="text-2xl font-black text-slate-900">{photos.length}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">תמונות</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl text-center border border-slate-100">
                <div className="text-2xl font-black text-slate-900">{Math.max(1, totalSpreads)}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">כפולות</div>
              </div>
            </div>

            <button
              onClick={exportHtml}
              className="w-full border-2 border-slate-200 text-slate-600 py-4 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-slate-50 transition"
            >
              <Download className="h-5 w-5" />
              ייצוא האלבום כקובץ HTML
            </button>
          </div>
        </div>

        {/* Album View */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <button
                onClick={() => inputRef.current?.click()}
                className="bg-white border border-slate-200 text-slate-600 px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 transition shadow-sm"
              >
                <Plus className="h-4 w-4" />
                הוסף עוד
              </button>
            </div>
            <div className="text-right">
              <h4 className="text-lg font-black text-slate-900">דפדוף באלבום</h4>
              <p className="text-sm font-bold text-slate-500">עמוד {spreadIndex + 1} מתוך {totalSpreads}</p>
            </div>
          </div>

          <div className="relative perspective-[2000px]">
            <div className="rounded-[3rem] bg-slate-200/50 p-4 md:p-8 shadow-inner border border-slate-200">
              <div className="grid md:grid-cols-2 gap-6 min-h-[600px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`left-${spreadIndex}`}
                    initial={{ rotateY: -15, opacity: 0, x: 50 }}
                    animate={{ rotateY: 0, opacity: 1, x: 0 }}
                    exit={{ rotateY: 15, opacity: 0, x: -50 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="origin-right"
                  >
                    {left === "cover" ? (
                      <Cover title={title} subtitle={subtitle} count={photos.length} />
                    ) : (
                      <PhotoPage item={left} onUpdate={updatePhoto} onDelete={deletePhoto} />
                    )}
                  </motion.div>
                </AnimatePresence>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`right-${spreadIndex}`}
                    initial={{ rotateY: 15, opacity: 0, x: -50 }}
                    animate={{ rotateY: 0, opacity: 1, x: 0 }}
                    exit={{ rotateY: -15, opacity: 0, x: 50 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="origin-left"
                  >
                    {right === null ? (
                      left === "cover" ? (
                        photos[0] ? (
                          <PhotoPage item={photos[0]} onUpdate={updatePhoto} onDelete={deletePhoto} />
                        ) : (
                          <div className="h-full w-full rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center p-12 text-slate-400">
                            <ImageIcon className="h-16 w-16 mb-6 opacity-20" />
                            <div className="text-2xl font-black text-slate-900 mb-4">האלבום מוכן לתמונות</div>
                            <p className="text-sm font-medium max-w-xs">העלה תמונות כדי להתחיל לדפדף. אפשר להוסיף עוד ועוד תמונות לאורך הזמן.</p>
                          </div>
                        )
                      ) : (
                        <EmptyPage />
                      )
                    ) : (
                      <PhotoPage item={right} onUpdate={updatePhoto} onDelete={deletePhoto} />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6">
            <button
              disabled={isFirst}
              onClick={() => setSpreadIndex((i) => Math.max(0, i - 1))}
              className="flex items-center gap-3 px-8 py-4 bg-white border-2 border-slate-200 rounded-2xl font-black text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-white transition shadow-sm"
            >
              <ChevronRight className="h-5 w-5" />
              הקודם
            </button>
            <button
              disabled={isLast}
              onClick={() => setSpreadIndex((i) => Math.min(totalSpreads - 1, i + 1))}
              className="flex items-center gap-3 px-8 py-4 bg-white border-2 border-slate-200 rounded-2xl font-black text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:hover:bg-white transition shadow-sm"
            >
              הבא
              <ChevronLeft className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
