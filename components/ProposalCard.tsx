import React from 'react';
import { ProposalData } from '../types';
import { Star, Box, CheckCircle2, Quote, Image as ImageIcon, Layers, Clock, Package } from 'lucide-react';

interface ProposalCardProps {
  data: ProposalData;
}

export const ProposalCard: React.FC<ProposalCardProps> = ({ data }) => {
  const images = data?.userScenarioImages || [];
  const mainImage = images[0] || null;
  const subImages = images.slice(1, 3); 
  const hasSubImages = subImages.length > 0;

  return (
    // A4 dimensions at 96 DPI: 794px x 1122px.
    <div 
      id="proposal-card-root"
      className="bg-white flex flex-col text-stone-900 relative overflow-hidden shadow-none"
      style={{ 
        width: '794px', 
        height: '1122px', 
        boxSizing: 'border-box',
        margin: '0',
        padding: '0'
      }}
    >
      {/* 1. Header Section - Height: 180px */}
      <header className="h-[180px] px-12 pt-12 pb-6 flex justify-between items-start border-b border-stone-100 shrink-0">
        <div className="flex-1 pr-8">
          <div className="flex items-center gap-2 mb-3">
             <div className="w-6 h-6 bg-stone-900 text-white flex items-center justify-center font-serif font-bold text-xs rounded-sm">C</div>
             <p className="text-[10px] font-bold tracking-[0.25em] text-stone-400 uppercase">CHUAN HUNG INTERNATIONAL</p>
          </div>
          <h1 className="text-3xl font-serif font-bold text-stone-900 leading-tight mb-3 truncate max-w-[480px]">
            {data?.productName || '產品提案'}
          </h1>
          <div className="flex items-start gap-2 text-stone-500 italic font-serif text-[13px] border-l-2 border-stone-200 pl-4 py-0.5">
            <Quote size={14} className="opacity-30 shrink-0 mt-0.5" />
            <span className="leading-snug line-clamp-2">{data?.tagline}</span>
          </div>
        </div>
        
        <div className="shrink-0 text-right flex flex-col items-end gap-2">
          <div className="bg-stone-50 border border-stone-200 px-6 py-3 rounded-sm min-w-[140px]">
            <p className="text-[9px] text-stone-400 uppercase tracking-widest mb-1 font-medium text-center">Reference Price</p>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-2xl font-serif font-bold text-stone-900">${data?.price}</span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <div className="flex items-center gap-1 text-[10px] font-medium text-stone-500 bg-white border border-stone-100 px-2.5 py-1 rounded-sm shadow-sm">
               <Package size={11} className="text-stone-400" />
               <span className="tracking-wide">數量: {data?.quantity}</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-medium text-stone-500 bg-white border border-stone-100 px-2.5 py-1 rounded-sm shadow-sm">
               <Clock size={11} className="text-stone-400" />
               <span className="tracking-wide">工期: {data?.leadTime}</span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Visual Gallery Section - Height: 420px */}
      <div className="px-12 py-8 bg-white h-[420px] shrink-0">
         <div className="w-full h-full flex gap-5">
            <div className={`relative h-full bg-stone-50 border border-stone-100 flex items-center justify-center overflow-hidden group ${hasSubImages ? 'w-1/2' : 'w-full'}`}>
               {mainImage ? (
                 <img 
                   src={mainImage} 
                   alt="Main Scenario" 
                   className="relative max-w-full max-h-full object-contain z-10 p-4" 
                 />
               ) : (
                 <div className="flex flex-col items-center gap-2 text-stone-300">
                   <ImageIcon size={40} />
                   <span className="font-serif italic text-sm">Main Visual</span>
                 </div>
               )}
            </div>

            {hasSubImages && (
              <div className="w-1/2 flex flex-col gap-5 h-full">
                 {subImages.map((img, idx) => (
                    <div key={idx} className="relative flex-1 bg-stone-50 border border-stone-100 flex items-center justify-center overflow-hidden">
                       <img 
                         src={img} 
                         alt={`Detail ${idx + 1}`} 
                         className="relative max-w-full max-h-full object-contain z-10 p-3" 
                       />
                    </div>
                 ))}
              </div>
            )}
         </div>
      </div>

      {/* 3. Specs & Features - Height: 240px */}
      <div className="px-12 py-4 grid grid-cols-2 gap-16 border-b border-stone-100 h-[240px] shrink-0 overflow-hidden">
          <div>
            <h3 className="flex items-center gap-2 font-bold text-[10px] uppercase tracking-[0.25em] text-stone-400 mb-5">
              <Box size={11} /> Specification
            </h3>
            <ul className="space-y-3">
              {(data?.specs || []).slice(0, 5).map((spec, i) => (
                <li key={i} className="flex justify-between items-baseline border-b border-stone-50 pb-2 last:border-0 last:pb-0">
                  <span className="font-medium text-stone-900 text-[12px] shrink-0">{spec.split(/[:：]/)[0]}</span>
                  <span className="text-stone-500 text-right text-[12px] max-w-[65%] leading-tight truncate">{spec.split(/[:：]/)[1] || spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
             <h3 className="flex items-center gap-2 font-bold text-[10px] uppercase tracking-[0.25em] text-stone-400 mb-5">
              <CheckCircle2 size={11} /> Highlights
            </h3>
            <ul className="space-y-3">
              {(data?.features || []).slice(0, 4).map((feat, i) => (
                <li key={i} className="flex items-start gap-3 text-[13px] text-stone-700 leading-snug">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-300 mt-1.5 shrink-0"></span>
                  <span className="line-clamp-2">{feat}</span>
                </li>
              ))}
            </ul>
          </div>
      </div>

      {/* 4. Recommendation - Height: 200px */}
      <div className="px-12 py-10 h-[200px] shrink-0 flex flex-col justify-start overflow-hidden">
           <div className="relative pl-6">
             <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-stone-900"></div>
             <h3 className="flex items-center gap-2 font-serif font-bold text-lg text-stone-900 mb-3">
               <Star size={16} className="text-stone-900" fill="currentColor" /> 
               Recommended Reason
             </h3>
             <div className="space-y-2 font-serif text-stone-600 leading-relaxed text-justify text-[14px]">
                {(data?.reasons || []).slice(0, 3).map((r, i) => (
                  <p key={i} className="line-clamp-2">{r}</p>
                ))}
             </div>
           </div>
      </div>

      {/* 5. Footer - Height: 82px */}
      <footer className="px-12 h-[82px] bg-stone-50 border-t border-stone-100 flex items-center shrink-0 mt-auto">
        <div className="w-full flex justify-between items-end">
           <div className="text-[10px] text-stone-400 tracking-wide font-medium">
             © CHUAN HUNG INTERNATIONAL. CONFIDENTIAL PROPOSAL.
           </div>
           <div className="text-right">
              <div className="text-sm font-serif font-bold text-stone-900 tracking-wide">銓宏國際有限公司</div>
              <div className="text-[8px] text-stone-400 tracking-[0.18em] uppercase mt-1">CHUAN HUNG INTERNATIONAL CO.,LTD</div>
           </div>
        </div>
      </footer>
    </div>
  );
};
