'use client';

import { FileDown, Printer } from 'lucide-react';

export function ReportsExport() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
       <button 
         onClick={handlePrint}
         className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
       >
         <Printer className="w-4 h-4 mr-2" />
         Export PDF
       </button>
       <a 
         href="/api/insights/reports" 
         className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none border border-input bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
       >
         <FileDown className="w-4 h-4 mr-2" />
         Export CSV
       </a>
    </>
  );
}
