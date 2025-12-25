
import React, { useState, useEffect } from 'react';
import { Calculator, Settings as SettingsIcon, History, Printer, Trash2, Menu, X, Languages, Box, Layers, Download, Calendar, Clock, Weight, Ruler } from 'lucide-react';
import { AppSettings, PrintJob, Language } from './types';
import { DEFAULT_SETTINGS, TRANSLATIONS } from './constants';
import CalculatorView from './components/CalculatorView';
import SettingsView from './components/SettingsView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'calc' | 'settings' | 'history'>('calc');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('print_pro_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });
  
  const [history, setHistory] = useState<PrintJob[]>(() => {
    const saved = localStorage.getItem('print_pro_history');
    return saved ? JSON.parse(saved) : [];
  });

  const t = TRANSLATIONS[settings.language];
  const isAr = settings.language === 'ar';

  useEffect(() => {
    localStorage.setItem('print_pro_settings', JSON.stringify(settings));
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.documentElement.lang = settings.language;
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('print_pro_history', JSON.stringify(history));
  }, [history]);

  const addToHistory = (job: PrintJob) => {
    const newJob = { ...job, id: Date.now().toString(), createdAt: new Date().toISOString() };
    setHistory(prev => [newJob, ...prev].slice(0, 50));
  };

  const deleteFromHistory = (id: string) => {
    setHistory(prev => prev.filter(j => j.id !== id));
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleNavClick = (tab: 'calc' | 'settings' | 'history') => {
    setActiveTab(tab);
    setIsSidebarOpen(false);
  };

  const goHome = () => setActiveTab('calc');

  const toggleLanguage = () => {
    setSettings(prev => ({
      ...prev,
      language: prev.language === 'ar' ? 'en' : 'ar'
    }));
  };

  const downloadInvoice = (job: PrintJob) => {
    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) return;
    
    const matPrice = settings.materialPrices[job.materialType] || 0;
    const materialCost = (job.weight || 0) * matPrice;
    const totalHours = (job.timeHours || 0) + ((job.timeMinutes || 0) / 60);
    const electricityCost = totalHours * settings.electricityPerHour;
    const maintenanceCost = totalHours * settings.maintenancePerHour;
    const laborCost = settings.laborPerJob;
    const subtotal = materialCost + electricityCost + maintenanceCost + laborCost;
    const profit = subtotal * (settings.markupPercentage / 100);
    const totalPrice = subtotal + profit;

    const invT = TRANSLATIONS[settings.language];
    const dateFormatted = new Date(job.createdAt).toLocaleDateString(settings.language === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    const html = `
      <!DOCTYPE html>
      <html lang="${settings.language}" dir="${isAr ? 'rtl' : 'ltr'}">
      <head>
        <meta charset="UTF-8">
        <title>${invT.invoiceTitle} - ${job.name || 'Project'}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap" rel="stylesheet">
        <style>body { font-family: 'Tajawal', sans-serif; }</style>
      </head>
      <body class="bg-slate-50 p-12">
        <div class="max-w-2xl mx-auto bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100">
          <div class="text-center border-b border-slate-50 pb-10 mb-10">
            <h1 class="text-4xl font-black text-slate-900 tracking-tighter italic">X-DIM</h1>
            <p class="text-indigo-600 text-xs font-black uppercase tracking-[0.3em] mt-3">${invT.invoiceTitle}</p>
            <p class="text-slate-400 text-[10px] mt-2 font-bold">${dateFormatted}</p>
          </div>
          <div class="space-y-5 mb-12">
             <div class="flex justify-between border-b border-slate-50 pb-4"><span class="text-slate-400 font-bold uppercase tracking-widest text-[10px]">${invT.projectName}</span><span class="font-black text-slate-800">${job.name || '---'}</span></div>
             <div class="flex justify-between border-b border-slate-50 pb-4"><span class="text-slate-400 font-bold uppercase tracking-widest text-[10px]">${invT.materialType}</span><span class="font-black text-slate-800">${job.materialType}</span></div>
             <div class="flex justify-between border-b border-slate-50 pb-4"><span class="text-slate-400 font-bold uppercase tracking-widest text-[10px]">${invT.weight}</span><span class="font-black text-slate-800">${job.weight} g</span></div>
             <div class="flex justify-between border-b border-slate-50 pb-4"><span class="text-slate-400 font-bold uppercase tracking-widest text-[10px]">${invT.printTime}</span><span class="font-black text-slate-800">${job.timeHours}h ${job.timeMinutes}m</span></div>
             <div class="flex justify-between border-b border-slate-50 pb-4"><span class="text-slate-400 font-bold uppercase tracking-widest text-[10px]">${invT.dimensions}</span><span class="font-black text-slate-800">${job.width}x${job.height}x${job.depth} mm</span></div>
          </div>
          <div class="bg-slate-900 p-10 rounded-[2.5rem] text-white text-center">
            <p class="text-[10px] opacity-60 mb-2 uppercase font-black tracking-[0.2em]">${invT.grandTotal}</p>
            <h3 class="text-5xl font-black italic tracking-tighter">${Math.ceil(totalPrice)} <span class="text-xl opacity-40 font-bold not-italic ml-2">${settings.currency}</span></h3>
          </div>
          <div class="mt-12 flex gap-4 no-print">
            <button onclick="window.print()" class="flex-1 bg-indigo-600 text-white py-5 rounded-3xl font-black uppercase tracking-widest text-xs">${invT.printDownload}</button>
            <button onclick="window.close()" class="flex-1 bg-slate-100 text-slate-600 py-5 rounded-3xl font-black uppercase tracking-widest text-xs">${invT.close}</button>
          </div>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString(isAr ? 'ar-EG' : 'en-US', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className={`min-h-screen bg-[#fcfcfd] flex flex-col font-['Tajawal'] text-slate-900 overflow-x-hidden ${settings.language === 'en' ? 'font-sans' : ''}`}>
      <header className="no-print sticky top-0 z-50 bg-white/90 backdrop-blur-xl px-4 py-3.5 flex justify-between items-center shadow-sm border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div onClick={goHome} className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
               <div className="absolute -inset-1.5 bg-indigo-600 rounded-2xl blur opacity-0 group-hover:opacity-10 transition-all"></div>
               <div className="relative flex items-center justify-center w-11 h-11 bg-slate-900 rounded-xl shadow-lg transform transition group-hover:scale-105 active:scale-95">
                  <Layers className="w-6 h-6 text-white" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-indigo-500 rounded-full border-2 border-white animate-pulse"></div>
               </div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-slate-900 tracking-tighter italic leading-none">X-DIM</h1>
              <div className="h-1 w-full bg-slate-100 rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-indigo-600 transition-all duration-700 w-1/2 group-hover:w-full"></div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
           <button 
             onClick={toggleLanguage} 
             className="flex items-center gap-2.5 px-4 py-2 bg-slate-50 border border-slate-200 rounded-2xl hover:bg-white hover:shadow-md transition-all group active:scale-95"
           >
            <Languages className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
            <span className="text-[10px] font-black uppercase text-slate-700 tracking-widest">{isAr ? 'English' : 'العربية'}</span>
          </button>

          <button onClick={toggleSidebar} className="p-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-2xl shadow-xl active:scale-90 transition-all">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Sidebar Overlay */}
      <div className={`fixed inset-0 z-[60] no-print transition-all duration-500 ${isSidebarOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}>
        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-md" onClick={toggleSidebar} />
        <aside className={`absolute top-0 ${isAr ? 'right-0' : 'left-0'} w-[85%] max-w-sm h-full bg-[#020617] text-white flex flex-col shadow-2xl transition-transform duration-500 ease-out transform ${isSidebarOpen ? 'translate-x-0' : (isAr ? 'translate-x-full' : '-translate-x-full')}`}>
          <div className="p-10 flex justify-between items-center border-b border-white/5">
             <div className="flex items-center gap-3">
               <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center">
                 <Box className="w-7 h-7 text-white" />
               </div>
               <span className="font-black text-3xl tracking-tighter italic">X-DIM</span>
             </div>
             <button onClick={toggleSidebar} className="p-3 hover:bg-white/5 rounded-2xl transition-all">
               <X className="w-7 h-7 text-white/50" />
             </button>
          </div>
          <nav className="flex-1 px-6 py-10 space-y-4">
            <NavItem active={activeTab === 'calc'} onClick={() => handleNavClick('calc')} icon={<Calculator className="w-6 h-6" />} label={t.calcTab} />
            <NavItem active={activeTab === 'history'} onClick={() => handleNavClick('history')} icon={<History className="w-6 h-6" />} label={t.historyTab} />
            <NavItem active={activeTab === 'settings'} onClick={() => handleNavClick('settings')} icon={<SettingsIcon className="w-6 h-6" />} label={t.settingsTab} />
          </nav>
        </aside>
      </div>

      <main className="flex-1 p-4 md:p-10 max-w-screen-xl mx-auto w-full">
        {activeTab === 'calc' && <CalculatorView settings={settings} onJobSaved={addToHistory} />}
        {activeTab === 'settings' && <SettingsView settings={settings} onSettingsChange={setSettings} />}
        {activeTab === 'history' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
             <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">{t.historyTitle}</h2>
                    <div className="h-1 w-8 bg-indigo-600 rounded-full mt-1"></div>
                  </div>
                </div>
                <p className="text-slate-400 text-sm font-medium">{t.historySubtitle}</p>
             </div>
             <div className="grid grid-cols-1 gap-6">
                {history.length === 0 ? (
                  <div className="bg-white p-20 text-center rounded-[3rem] border-2 border-dashed border-slate-200">
                    <History className="w-10 h-10 text-slate-200 mx-auto mb-6" />
                    <p className="text-slate-400 text-base font-bold uppercase tracking-widest">{t.noHistory}</p>
                  </div>
                ) : (
                  history.map(job => (
                    <div key={job.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col lg:flex-row items-start lg:items-center gap-6 hover:shadow-xl transition-all group relative overflow-hidden">
                      <div className="w-24 h-24 bg-slate-50 rounded-[2rem] overflow-hidden shrink-0 border border-slate-100 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-500">
                        {job.imageUrl ? <img src={job.imageUrl} className="w-full h-full object-cover" /> : <Box className="w-10 h-10 text-slate-300" />}
                      </div>
                      
                      <div className="flex-1 w-full overflow-hidden">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-xs font-black text-slate-400 uppercase tracking-tight">{formatDate(job.createdAt)}</span>
                        </div>
                        <h4 className="font-black text-slate-900 truncate text-xl tracking-tighter mb-4 italic">{job.name || (isAr ? 'مشروع بدون اسم' : 'Unnamed Project')}</h4>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                             <Weight className="w-4 h-4 text-indigo-500" />
                             <span className="text-[10px] font-black text-slate-700 uppercase">{job.weight}g</span>
                          </div>
                          <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                             <Clock className="w-4 h-4 text-indigo-500" />
                             <span className="text-[10px] font-black text-slate-700 uppercase">{job.timeHours}h {job.timeMinutes}m</span>
                          </div>
                          <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                             <Layers className="w-4 h-4 text-indigo-500" />
                             <span className="text-[10px] font-black text-slate-700 uppercase">{job.materialType}</span>
                          </div>
                          <div className="flex items-center gap-2 bg-indigo-50 p-3 rounded-2xl border border-indigo-100">
                             <Ruler className="w-4 h-4 text-indigo-500" />
                             <span className="text-[10px] font-black text-indigo-600 uppercase">{job.width}x{job.height}x{job.depth} mm</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto shrink-0 gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                        <div className="text-3xl font-black text-indigo-600 italic tracking-tighter">
                          {Math.ceil((job.weight * (settings.materialPrices[job.materialType] || 0) + (job.timeHours + job.timeMinutes/60) * (settings.electricityPerHour + settings.maintenancePerHour) + settings.laborPerJob) * (1 + settings.markupPercentage/100))}
                          <span className="text-xs mr-2 ml-2 opacity-60 not-italic font-bold tracking-normal">{settings.currency}</span>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => downloadInvoice(job)} 
                            className="p-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 active:scale-90"
                            title={t.printDownload}
                          >
                            <Download className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => deleteFromHistory(job.id)} 
                            className="p-4 bg-slate-50 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90"
                            title={isAr ? 'حذف' : 'Delete'}
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-5 px-8 py-6 rounded-[2rem] transition-all duration-300 ${active ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-500/30 scale-[1.03]' : 'text-slate-400 hover:bg-white/[0.03] hover:text-white'}`}>
    <div className={`${active ? 'text-white' : 'text-slate-500'}`}>{icon}</div>
    <span className="font-black text-sm uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
