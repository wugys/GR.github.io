import React, { useState, useRef, useEffect } from 'react';
import { ProposalData, AppStep } from './types';
import { generateProposal } from './services/geminiService';
import { ProposalCard } from './components/ProposalCard';
import { ScannerEffect } from './components/ScannerEffect';
import { 
  Printer, Loader2, Link2, FileText, 
  Upload, Image as ImageIcon, DollarSign, 
  ArrowRight, Download, RefreshCcw, ExternalLink, CheckCircle, X, Plus
} from 'lucide-react';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.URL_INPUT);
  const [url, setUrl] = useState('');
  
  // Data State
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [manualPrice, setManualPrice] = useState('');
  const [leadTime, setLeadTime] = useState('');
  const [quantity, setQuantity] = useState(''); 
  const [scenarioFiles, setScenarioFiles] = useState<File[]>([]);
  
  const [proposalData, setProposalData] = useState<ProposalData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Download Modal State
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadInfo, setDownloadInfo] = useState({
    clientName: '',
    version: 'V1'
  });

  // Input Refs
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Effect to handle scroll on step change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const handleOpenUrl = () => {
    if (!url) return;
    window.open(url, '_blank');
    setStep(AppStep.PRINT_GUIDE);
  };

  const handlePrintDone = () => {
    setStep(AppStep.UPLOAD_DATA);
  };

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf') {
        setPdfFile(file);
      } else {
        alert("請上傳 PDF 格式的檔案");
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files) as File[];
      const validFiles = files.filter(f => f.type.startsWith('image/'));
      if (validFiles.length > 0) {
        setScenarioFiles(prev => [...prev, ...validFiles].slice(0, 3));
      }
    }
  };

  const removeImage = (index: number) => {
    setScenarioFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (!pdfFile || !manualPrice || !leadTime || !quantity) {
      alert("請填寫所有必要欄位並上傳 PDF");
      return;
    }
    
    setIsLoading(true);
    setStep(AppStep.ANALYZING);

    try {
      const data = await generateProposal(pdfFile, manualPrice, leadTime, quantity, scenarioFiles);
      setProposalData(data);
      setStep(AppStep.PREVIEW_EXPORT);
    } catch (error) {
      console.error(error);
      alert("提案生成失敗，請檢查網路連線或 PDF 內容是否正確。");
      setStep(AppStep.UPLOAD_DATA);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * [B] 重置提案的單一入口函式
   * 確保所有狀態清空、解除鎖定，並將畫面導回首頁頂部
   */
  const resetProposalFlow = (e?: React.MouseEvent) => {
    if (e) e.preventDefault(); // [C] 確保事件不向上傳遞或觸發連結預設行為
    
    console.log("[NewProposal] clicked");
    
    if (confirm("確定要開始新的提案嗎？目前的資料與預覽將被清除。")) {
       // 1. 解除所有鎖定狀態
       setIsLoading(false);
       setIsDownloading(false);
       
       // 2. 清空所有提案相關 State
       setProposalData(null);
       setPdfFile(null);
       setScenarioFiles([]);
       setManualPrice('');
       setLeadTime('');
       setQuantity('');
       setUrl('');
       setDownloadInfo({ clientName: '', version: 'V1' });
       setShowDownloadModal(false);
       
       // 3. 切換至起始步驟
       setStep(AppStep.URL_INPUT);
       
       // 4. 強制滾動回頁面頂部
       window.scrollTo({ top: 0, behavior: "smooth" });
       
       // 5. 若有使用 localStorage 可在此清空 (本專案目前未使用持久化)
       // localStorage.removeItem("proposalDraft");
       
       console.log("[NewProposal] reset done");
    }
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    const element = document.getElementById('proposal-preview');
    if (!element) {
      setIsDownloading(false);
      return;
    }

    const captureTarget = element.querySelector('#proposal-card-root') as HTMLElement;
    if (!captureTarget) {
      setIsDownloading(false);
      return;
    }

    window.scrollTo(0, 0);

    const date = new Date();
    const yy = date.getFullYear().toString().slice(-2); 
    const mm = (date.getMonth() + 1).toString().padStart(2, '0');
    const dd = date.getDate().toString().padStart(2, '0');
    const dateStr = `${yy}${mm}${dd}`;

    const sanitize = (str: string) => str.replace(/[^\w\u4e00-\u9fa5]/g, '');
    const client = sanitize(downloadInfo.clientName || '客戶');
    const budget = sanitize(manualPrice);
    const qty = sanitize(quantity);
    const lead = sanitize(leadTime);
    const prodName = sanitize(proposalData?.productName || '產品提案');
    
    const filename = `${dateStr}-${client}-預算${budget}-數量${qty}-交期${lead}-${prodName}.pdf`;

    const opt = {
      margin: 0,
      filename: filename,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { 
        scale: 2,
        useCORS: true, 
        backgroundColor: "#ffffff",
        width: 794,
        height: 1122,
        windowWidth: 794,
        windowHeight: 1122,
        x: 0,
        y: 0,
        scrollX: 0,
        scrollY: 0
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
      // @ts-ignore
      const html2pdf = window.html2pdf;
      if (!html2pdf) throw new Error("html2pdf library not found");
      await html2pdf().from(captureTarget).set(opt).save();
      setShowDownloadModal(false);
    } catch (err) {
      console.error(err);
      alert("PDF 下載失敗，請重試。");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f4] text-stone-900 font-sans">
      <nav className="bg-white border-b border-stone-200 sticky top-0 z-50 no-print">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-stone-900 text-white flex items-center justify-center rounded font-serif font-bold text-sm">C</div>
            <div className="font-bold text-stone-800 tracking-tight">銓宏國際 <span className="text-stone-400 font-normal text-xs ml-1 tracking-normal">Proposal Tool</span></div>
          </div>
          <div className="flex items-center gap-6 text-[10px] uppercase tracking-widest text-stone-400 font-bold">
             <div className={`${step === 1 ? 'text-stone-900 underline underline-offset-4' : ''}`}>1. Link</div>
             <div className={`${step === 2 ? 'text-stone-900 underline underline-offset-4' : ''}`}>2. Save PDF</div>
             <div className={`${step === 3 ? 'text-stone-900 underline underline-offset-4' : ''}`}>3. Upload</div>
             <div className={`${step >= 4 ? 'text-stone-900 underline underline-offset-4' : ''}`}>4. Export</div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {step === AppStep.URL_INPUT && (
          <div className="max-w-xl mx-auto bg-white p-12 rounded-2xl shadow-xl animate-fade-in-up">
            <h2 className="text-2xl font-serif font-bold mb-6 text-center">開始產品提案</h2>
            <p className="text-sm text-stone-500 text-center mb-8 font-medium">請輸入供應商網址以開始分析產品細節。</p>
            <div className="space-y-4">
               <input 
                 type="text" 
                 value={url}
                 onChange={(e) => setUrl(e.target.value)}
                 placeholder="請貼上阿里巴巴或產品網址..."
                 className="w-full px-4 py-4 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-stone-900 focus:ring-1 focus:ring-stone-900/10 transition-all"
               />
               <button onClick={handleOpenUrl} disabled={!url} className="w-full py-4 bg-stone-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg hover:bg-black transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                 開啟網址預覽 <ExternalLink size={18} />
               </button>
            </div>
          </div>
        )}

        {step === AppStep.PRINT_GUIDE && (
          <div className="max-w-xl mx-auto bg-white p-12 rounded-2xl shadow-xl animate-fade-in-up text-center">
            <Printer size={48} className="mx-auto mb-6 text-stone-900" />
            <h2 className="text-2xl font-serif font-bold mb-4">列印網頁內容為 PDF</h2>
            <p className="text-sm text-stone-500 mb-8">系統需要掃描產品詳細規格，請協助以下列印設定：</p>
            <div className="bg-stone-50 p-8 rounded-2xl text-left mb-10 space-y-4 text-sm text-stone-700 border border-stone-100">
               <div className="flex gap-3">
                 <span className="font-bold text-stone-300">01.</span>
                 <p>在開啟的產品分頁按下 <b>Ctrl + P</b></p>
               </div>
               <div className="flex gap-3">
                 <span className="font-bold text-stone-300">02.</span>
                 <p>目的地印表機選擇「<b>另存為 PDF</b>」</p>
               </div>
               <div className="flex gap-3">
                 <span className="font-bold text-stone-300">03.</span>
                 <p>展開「更多設定」並勾選「<b>背景圖形</b>」後儲存檔案</p>
               </div>
            </div>
            <button onClick={handlePrintDone} className="w-full py-4 bg-stone-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-md hover:bg-black transition-all">
              已儲存 PDF，下一步 <ArrowRight size={18} />
            </button>
          </div>
        )}

        {step === AppStep.UPLOAD_DATA && (
          <div className="max-w-4xl mx-auto bg-white p-12 rounded-3xl shadow-xl animate-fade-in-up">
             <h2 className="text-2xl font-serif font-bold mb-10 text-center">匯入資料與情境圖</h2>
             <div className="grid md:grid-cols-2 gap-10">
                <div className="space-y-6">
                   <div 
                     onClick={() => pdfInputRef.current?.click()} 
                     className={`h-40 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all ${pdfFile ? 'border-green-500 bg-green-50' : 'border-stone-200 hover:border-stone-400 hover:bg-stone-50'}`}
                   >
                     <input ref={pdfInputRef} type="file" accept="application/pdf" className="hidden" onChange={handlePdfChange} />
                     {pdfFile ? <CheckCircle className="text-green-600 mb-2" size={28} /> : <Upload className="text-stone-300 mb-2" size={28} />}
                     <p className="text-xs font-bold text-stone-500 px-4 text-center truncate w-full">
                       {pdfFile ? pdfFile.name : '點擊上傳產頁 PDF'}
                     </p>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-300" />
                        <input type="text" value={manualPrice} onChange={(e) => setManualPrice(e.target.value)} placeholder="未稅單價" className="w-full pl-9 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-stone-900" />
                      </div>
                      <input type="text" value={leadTime} onChange={(e) => setLeadTime(e.target.value)} placeholder="交期 (如: 30天)" className="px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-stone-900" />
                      <input type="text" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="建議數量 (如: 1000)" className="col-span-2 px-4 py-3 bg-stone-50 border border-stone-200 rounded-xl text-sm focus:outline-none focus:border-stone-900" />
                   </div>
                </div>
                <div>
                   <label className="block text-[11px] font-bold text-stone-400 uppercase tracking-widest mb-3">展示情境照片 (最多3張)</label>
                   <div className="grid grid-cols-2 gap-4">
                      {scenarioFiles.map((file, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-stone-100 shadow-sm group">
                           <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" alt="scenario" />
                           <button onClick={(e) => { e.stopPropagation(); removeImage(idx); }} className="absolute top-1.5 right-1.5 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                             <X size={12} />
                           </button>
                        </div>
                      ))}
                      {scenarioFiles.length < 3 && (
                        <div onClick={() => imageInputRef.current?.click()} className="aspect-square border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-stone-300 cursor-pointer hover:border-stone-400 hover:text-stone-400 transition-all bg-stone-50/50">
                           <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
                           <Plus size={24} />
                           <span className="text-[10px] mt-1 font-bold">上傳圖片</span>
                        </div>
                      )}
                   </div>
                </div>
             </div>
             <button onClick={handleGenerate} disabled={!pdfFile || !manualPrice || isLoading} className="w-full mt-12 py-4 bg-stone-900 text-white rounded-2xl font-bold shadow-xl disabled:opacity-50 flex items-center justify-center gap-3 hover:bg-black transition-all">
               {isLoading ? <Loader2 className="animate-spin" size={20} /> : <FileText size={20} />}
               生成專業提案報告
             </button>
          </div>
        )}

        {step === AppStep.ANALYZING && (
          <div className="py-32 text-center relative max-w-xl mx-auto bg-white rounded-3xl shadow-xl p-12 overflow-hidden">
            <ScannerEffect />
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-8 text-stone-900" />
            <h2 className="text-2xl font-serif font-bold mb-4 tracking-tight">AI 深度分析產品資料</h2>
            <p className="text-sm text-stone-400 leading-relaxed font-medium">
              我們正在分析 PDF 中的規格與亮點，<br/>並為您轉化為具備商業說服力的精簡文案。
            </p>
          </div>
        )}

        {step === AppStep.PREVIEW_EXPORT && proposalData && (
          <div className="animate-fade-in-up">
             {/* [D] 修正 sticky header 的 z-index 並確保點擊穿透正確 */}
             <div className="flex justify-between items-center mb-10 max-w-[794px] mx-auto sticky top-20 z-[60] bg-white/90 backdrop-blur-md p-4 rounded-full border border-stone-100 shadow-xl no-print pointer-events-auto">
                {/* [C] 新增提案按鈕綁定 */}
                <button 
                  onClick={resetProposalFlow} 
                  className="px-6 py-2.5 bg-stone-100 text-stone-900 rounded-full hover:bg-stone-200 transition-all flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider active:scale-95"
                >
                  <Plus size={18} /> 新增提案
                </button>
                <button onClick={() => setShowDownloadModal(true)} className="px-10 py-3 bg-stone-900 text-white rounded-full flex items-center gap-2 text-sm font-bold shadow-2xl shadow-stone-900/20 hover:scale-105 active:scale-95 transition-all">
                  <Download size={18} /> 儲存 PDF 報告
                </button>
             </div>

             <div className="flex justify-center pb-32">
               <div className="shadow-[0_60px_100px_-40px_rgba(0,0,0,0.15)] bg-white ring-1 ring-stone-100">
                 <div id="proposal-preview">
                   <ProposalCard data={proposalData} />
                 </div>
               </div>
             </div>
          </div>
        )}

        {showDownloadModal && (
          <div className="fixed inset-0 z-[100] bg-stone-900/40 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden p-10 animate-fade-in-up">
              <h3 className="font-serif font-bold text-2xl mb-8 text-stone-900">下載設定</h3>
              <div className="space-y-8">
                <div>
                  <label className="block text-xs font-bold text-stone-400 uppercase tracking-widest mb-3">報價對象 / 客戶名稱</label>
                  <input 
                    type="text" 
                    value={downloadInfo.clientName} 
                    onChange={(e) => setDownloadInfo(prev => ({...prev, clientName: e.target.value}))} 
                    placeholder="請輸入客戶簡稱 (用於檔名)" 
                    className="w-full px-5 py-4 bg-stone-50 border border-stone-200 rounded-2xl text-sm focus:outline-none focus:border-stone-900 shadow-inner" 
                    autoFocus 
                  />
                </div>
                <div className="flex justify-end gap-6 items-center">
                   <button onClick={() => setShowDownloadModal(false)} className="text-xs font-bold text-stone-400 hover:text-stone-900 transition-colors uppercase tracking-widest">取消</button>
                   <button 
                     onClick={handleDownloadPDF} 
                     disabled={isDownloading || !downloadInfo.clientName} 
                     className="px-10 py-4 bg-stone-900 text-white text-xs rounded-2xl font-bold tracking-widest shadow-xl disabled:opacity-30 disabled:shadow-none hover:bg-black transition-all active:scale-95 flex items-center gap-2"
                   >
                     {isDownloading ? <Loader2 className="animate-spin" size={14} /> : "開始下載 PDF"}
                   </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <style>{`
        @keyframes fade-in-up { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
        .animate-fade-in-up { animation: fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .animate-scan {
          animation: scan 2.5s ease-in-out infinite alternate;
        }
      `}</style>
    </div>
  );
};

export default App;