'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  ClipboardList, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  Download, 
  Loader2, 
  UploadCloud, 
  Plus
} from 'lucide-react'

type ImportMethod = 'csv' | 'excel' | 'paste'

interface ParsedItem {
  baseProductUrl: string
  competitorUrl: string
  trackedVariant?: string
  marketplace?: string
  notes?: string
  productId?: string
  baseProductName?: string
  status?: 'valid' | 'invalid' | 'duplicate' | 'pending'
  error?: string
}

interface ImportResult {
  baseProductName?: string
  competitorUrl: string
  title?: string
  status: 'success' | 'skipped' | 'failed'
  error?: string
}

export default function BulkCompetitorImportButton({ products }: { products: any[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [method, setMethod] = useState<ImportMethod | null>(null)
  
  // File upload state
  const [file, setFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Textarea state for pasted URLs
  const [pastedText, setPastedText] = useState('')
  
  // Parsed and validated items
  const [items, setItems] = useState<ParsedItem[]>([])
  const [loading, setLoading] = useState(false)
  const [validationError, setValidationError] = useState('')
  
  // Import execution state
  const [importing, setImporting] = useState(false)
  const [currentImportIndex, setCurrentImportIndex] = useState(0)
  const [importResults, setImportResults] = useState<ImportResult[]>([])
  const [counts, setCounts] = useState({ success: 0, failed: 0, skipped: 0 })

  const router = useRouter()

  const resetState = () => {
    setStep(1)
    setMethod(null)
    setFile(null)
    setPastedText('')
    setItems([])
    setValidationError('')
    setImporting(false)
    setCurrentImportIndex(0)
    setImportResults([])
    setCounts({ success: 0, failed: 0, skipped: 0 })
  }

  const handleOpen = () => {
    resetState()
    setIsOpen(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    if (counts.success > 0) {
      router.refresh()
    }
  }

  const handleMethodSelect = (selectedMethod: ImportMethod) => {
    setMethod(selectedMethod)
    setStep(2)
  }

  // Templates generation
  const downloadCSVTemplate = () => {
    const csvContent = "Base Product URL,Competitor URL,Tracked Variant,Marketplace,Notes\n" +
      "https://www.amazon.in/dp/B08XYZ1234,https://www.flipkart.com/p/p/itm123456,40,Flipkart,Example competitor 1\n" +
      "https://www.flipkart.com/p/p/itm123456,https://www.amazon.in/dp/B08XYZ1234,L,Amazon,Example competitor 2\n";
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", "competitor_import_template.csv")
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const downloadExcelTemplate = async () => {
    try {
      const XLSX = await import('xlsx')
      const ws_data = [
        ["Base Product URL", "Competitor URL", "Tracked Variant", "Marketplace", "Notes"],
        ["https://www.amazon.in/dp/B08XYZ1234", "https://www.flipkart.com/p/p/itm123456", "40", "Flipkart", "Example competitor 1"],
        ["https://www.flipkart.com/p/p/itm123456", "https://www.amazon.in/dp/B08XYZ1234", "L", "Amazon", "Example competitor 2"]
      ];
      const ws = XLSX.utils.aoa_to_sheet(ws_data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "Template")
      
      const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.setAttribute("href", url)
      link.setAttribute("download", "competitor_import_template.xlsx")
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error("Failed to generate Excel template:", err)
      alert("Failed to download template.")
    }
  }

  const parseCSVContent = (text: string): ParsedItem[] => {
    const lines = text.split(/\r?\n/)
    if (lines.length === 0) return []
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''))
    const parsed: ParsedItem[] = []
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue
      
      const columns: string[] = []
      let current = ''
      let inQuotes = false
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j]
        if (char === '"' || char === "'") {
          inQuotes = !inQuotes
        } else if (char === ',' && !inQuotes) {
          columns.push(current.trim())
          current = ''
        } else {
          current += char
        }
      }
      columns.push(current.trim())
      
      const item: any = {}
      headers.forEach((header, index) => {
        const hLower = header.toLowerCase().replace(/\s+/g, '')
        const val = columns[index] ? columns[index].replace(/^["']|["']$/g, '').trim() : ''
        
        if (hLower.includes('baseproduct')) item.baseProductUrl = val
        else if (hLower.includes('competitorurl')) item.competitorUrl = val
        else if (hLower.includes('variant')) item.trackedVariant = val
        else if (hLower.includes('marketplace')) item.marketplace = val
        else if (hLower.includes('notes')) item.notes = val
      })
      
      if (item.baseProductUrl && item.competitorUrl) {
        parsed.push(item)
      }
    }
    return parsed
  }

  const parseExcelContent = async (file: File): Promise<ParsedItem[]> => {
    const XLSX = await import('xlsx')
    const data = await file.arrayBuffer()
    const workbook = XLSX.read(data, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json(sheet) as any[]
    
    return rows.map((row: any) => {
      const mapped: any = {}
      Object.keys(row).forEach(key => {
        const keyClean = key.toLowerCase().replace(/\s+/g, '')
        const val = String(row[key] || '').trim()
        
        if (keyClean.includes('baseproduct')) mapped.baseProductUrl = val
        else if (keyClean.includes('competitorurl')) mapped.competitorUrl = val
        else if (keyClean.includes('variant')) mapped.trackedVariant = val
        else if (keyClean.includes('marketplace')) mapped.marketplace = val
        else if (keyClean.includes('notes')) mapped.notes = val
      })
      return mapped
    }).filter(row => row.baseProductUrl && row.competitorUrl)
  }

  const parsePastedContent = (text: string): ParsedItem[] => {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0)
    const pairs: ParsedItem[] = []
    
    // Check if lines contain space/comma-separated URLs on the same line
    const hasInlinePairs = lines.some(line => {
      const parts = line.split(/[\s,]+/)
      return parts.length >= 2 && parts.every(p => p.startsWith('http://') || p.startsWith('https://'))
    })

    if (hasInlinePairs) {
      lines.forEach(line => {
        const parts = line.split(/[\s,]+/)
        if (parts.length >= 2) {
          pairs.push({
            baseProductUrl: parts[0],
            competitorUrl: parts[1]
          })
        }
      })
    } else {
      // Alternating lines
      for (let i = 0; i < lines.length; i += 2) {
        if (lines[i] && lines[i + 1]) {
          pairs.push({
            baseProductUrl: lines[i],
            competitorUrl: lines[i + 1]
          })
        }
      }
    }
    return pairs
  }

  const handleNextToPreview = async () => {
    setValidationError('')
    setLoading(true)
    
    let rawItems: ParsedItem[] = []

    try {
      if (method === 'paste') {
        rawItems = parsePastedContent(pastedText)
      } else if (method === 'csv') {
        if (!file) {
          setValidationError('Please select a CSV file to upload')
          setLoading(false)
          return
        }
        const text = await file.text()
        rawItems = parseCSVContent(text)
      } else if (method === 'excel') {
        if (!file) {
          setValidationError('Please select an Excel file to upload')
          setLoading(false)
          return
        }
        rawItems = await parseExcelContent(file)
      }

      if (rawItems.length === 0) {
        setValidationError('No valid competitor pairs found. Make sure your input has both Base Product URLs and Competitor URLs.')
        setLoading(false)
        return
      }

      // Deduplicate rawItems locally by (baseProductUrl + competitorUrl)
      const uniqueItemsMap = new Map<string, ParsedItem>()
      rawItems.forEach(item => {
        const compositeKey = `${item.baseProductUrl.trim().toLowerCase()}|${item.competitorUrl.trim().toLowerCase()}`
        if (!uniqueItemsMap.has(compositeKey)) {
          uniqueItemsMap.set(compositeKey, item)
        }
      })
      const uniqueItems = Array.from(uniqueItemsMap.values())

      // Validate on server
      const res = await fetch('/api/competitors/bulk-validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: uniqueItems })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to validate competitors')
      }

      setItems(data.items)
      setStep(3)
    } catch (err: any) {
      console.error(err)
      setValidationError(err.message || 'Error occurred during parsing/validation')
    } finally {
      setLoading(false)
    }
  }

  const startImport = async () => {
    setImporting(true)
    setStep(4)
    
    const results: ImportResult[] = []
    
    let localSuccess = 0
    let localFailed = 0
    let localSkipped = 0

    // Record duplicates as skipped immediately
    const initialSkipped = items.filter(item => item.status === 'duplicate')
    localSkipped += initialSkipped.length
    initialSkipped.forEach(item => {
      results.push({
        baseProductName: item.baseProductName || item.baseProductUrl,
        competitorUrl: item.competitorUrl,
        status: 'skipped',
        error: 'Already exists'
      })
    })

    const itemsToProcess = items.filter(item => item.status === 'valid')

    for (let i = 0; i < itemsToProcess.length; i++) {
      setCurrentImportIndex(i)
      const item = itemsToProcess[i]

      try {
        const res = await fetch('/api/competitors/bulk-import-item', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: item.productId,
            competitorUrl: item.competitorUrl,
            trackedVariant: item.trackedVariant
          })
        })

        const data = await res.json()
        if (res.ok && data.success) {
          if (data.skipped) {
            localSkipped++
            results.push({
              baseProductName: item.baseProductName,
              competitorUrl: item.competitorUrl,
              status: 'skipped',
              error: 'Already exists'
            })
          } else {
            localSuccess++
            results.push({
              baseProductName: item.baseProductName,
              competitorUrl: item.competitorUrl,
              title: data.competitor?.title || item.competitorUrl,
              status: 'success'
            })
          }
        } else {
          localFailed++
          results.push({
            baseProductName: item.baseProductName,
            competitorUrl: item.competitorUrl,
            status: 'failed',
            error: data.error || 'Could not scrape competitor product'
          })
        }
      } catch (err: any) {
        localFailed++
        results.push({
          baseProductName: item.baseProductName,
          competitorUrl: item.competitorUrl,
          status: 'failed',
          error: err.message || 'Scrape request failed'
        })
      }

      setCounts({ success: localSuccess, failed: localFailed, skipped: localSkipped })
      setImportResults([...results])
    }

    setImporting(false)
  }

  const validCompetitorsCount = items.filter(i => i.status === 'valid').length

  return (
    <>
      <button 
        onClick={handleOpen}
        className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors border border-primary text-primary hover:bg-primary/5 h-9 px-4 py-2 rounded-md"
      >
        <Plus className="mr-2 h-4 w-4" /> Bulk Import
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card text-card-foreground w-full max-w-2xl rounded-xl shadow-lg border relative flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Bulk Competitor Import Wizard</h2>
                <p className="text-sm text-muted-foreground mt-1">Attach many competitors to existing base products</p>
              </div>
              <button 
                onClick={handleClose} 
                className="text-muted-foreground hover:text-foreground text-xl font-medium"
                disabled={importing && step === 4}
              >
                &times;
              </button>
            </div>

            {/* Stepper UI Progress Header */}
            <div className="px-6 py-4 bg-muted/30 border-b flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${step >= 1 ? 'bg-primary text-primary-foreground border-primary' : 'border-muted-foreground'}`}>1</span>
                <span>Select Method</span>
              </div>
              <div className="h-px bg-muted flex-1 mx-4"></div>
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${step >= 2 ? 'bg-primary text-primary-foreground border-primary' : 'border-muted-foreground'}`}>2</span>
                <span>Configure Input</span>
              </div>
              <div className="h-px bg-muted flex-1 mx-4"></div>
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${step >= 3 ? 'bg-primary text-primary-foreground border-primary' : 'border-muted-foreground'}`}>3</span>
                <span>Preview</span>
              </div>
              <div className="h-px bg-muted flex-1 mx-4"></div>
              <div className="flex items-center gap-2">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${step >= 4 ? 'bg-primary text-primary-foreground border-primary' : 'border-muted-foreground'}`}>4</span>
                <span>Import Status</span>
              </div>
            </div>

            {/* Modal Body / Scrollable Content */}
            <div className="p-6 overflow-y-auto flex-1">
              
              {/* STEP 1: SELECT METHOD */}
              {step === 1 && (
                <div className="space-y-4">
                  <h3 className="text-base font-semibold mb-3">Choose import method:</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    <button 
                      onClick={() => handleMethodSelect('csv')}
                      className="border-2 rounded-xl p-5 hover:border-primary hover:bg-primary/5 transition-all text-left flex flex-col items-start space-y-3"
                    >
                      <div className="p-3 rounded-lg bg-primary/10 text-primary">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">Upload CSV</h4>
                        <p className="text-xs text-muted-foreground mt-1">Import links with a CSV file</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => handleMethodSelect('excel')}
                      className="border-2 rounded-xl p-5 hover:border-primary hover:bg-primary/5 transition-all text-left flex flex-col items-start space-y-3"
                    >
                      <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500">
                        <FileSpreadsheet className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">Upload Excel</h4>
                        <p className="text-xs text-muted-foreground mt-1">Import structured Excel columns (.xlsx)</p>
                      </div>
                    </button>

                    <button 
                      onClick={() => handleMethodSelect('paste')}
                      className="border-2 rounded-xl p-5 hover:border-primary hover:bg-primary/5 transition-all text-left flex flex-col items-start space-y-3"
                    >
                      <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-500">
                        <ClipboardList className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">Paste Link Pairs</h4>
                        <p className="text-xs text-muted-foreground mt-1">Paste Base URL and Competitor URL pairs</p>
                      </div>
                    </button>

                  </div>
                </div>
              )}

              {/* STEP 2: INPUT CONFIGURATION */}
              {step === 2 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-semibold">
                      {method === 'paste' ? 'Paste Base and Competitor URLs' : `Upload ${method === 'csv' ? 'CSV' : 'Excel'} File`}
                    </h3>
                    
                    {method !== 'paste' && (
                      <button 
                        onClick={method === 'csv' ? downloadCSVTemplate : downloadExcelTemplate}
                        className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download Template
                      </button>
                    )}
                  </div>

                  {validationError && (
                    <div className="bg-destructive/10 text-destructive p-3.5 rounded-lg text-sm font-medium flex items-start gap-2 border border-destructive/20">
                      <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {method === 'paste' ? (
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-muted-foreground block">
                        Base Product URL & Competitor Product URL (one pair per line, or alternating lines)
                      </label>
                      <textarea
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                        placeholder="Alternating format:&#10;https://amazon.in/dp/B08XYZ1234  (Base Product)&#10;https://flipkart.com/p/p/itm123456    (Competitor Product)&#10;&#10;Or comma-separated format:&#10;https://amazon.in/dp/B08XYZ1234, https://flipkart.com/p/p/itm123456"
                        className="w-full h-52 p-3 font-mono text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 bg-background"
                      />
                      <p className="text-xs text-muted-foreground leading-normal">
                        Deduplicated automatically. Only Amazon India and Flipkart links are supported. Base Product URLs must already exist in your tracked products.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed rounded-xl p-8 hover:bg-muted/30 transition-all text-center cursor-pointer flex flex-col items-center justify-center space-y-3"
                      >
                        <UploadCloud className="w-10 h-10 text-muted-foreground" />
                        <div>
                          <p className="font-bold text-sm">
                            {file ? file.name : `Click to choose ${method === 'csv' ? 'CSV' : 'Excel'} file`}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {file ? `${(file.size / 1024).toFixed(1)} KB` : `Only .${method} files are supported`}
                          </p>
                        </div>
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept={method === 'csv' ? '.csv' : '.xlsx'}
                          onChange={(e) => setFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons for Step 2 */}
                  <div className="flex justify-between pt-4 border-t">
                    <button 
                      onClick={() => setStep(1)}
                      className="px-4 py-2 border rounded-md hover:bg-muted text-sm font-medium flex items-center gap-2"
                      disabled={loading}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                    <button 
                      onClick={handleNextToPreview}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 text-sm font-medium flex items-center gap-2"
                      disabled={loading || (method === 'paste' && !pastedText.trim()) || (method !== 'paste' && !file)}
                    >
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      {loading ? 'Validating...' : 'Next (Validate)'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: PREVIEW & VALIDATION */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold">Import Preview</h3>
                    <div className="text-xs text-muted-foreground font-semibold px-2.5 py-1 bg-muted rounded-full">
                      {items.length} pairs parsed
                    </div>
                  </div>

                  {/* Quick stats banner */}
                  <div className="grid grid-cols-3 gap-3 p-3.5 bg-muted/40 rounded-lg text-center text-xs font-semibold">
                    <div className="text-emerald-500">
                      ✓ {validCompetitorsCount} Valid
                    </div>
                    <div className="text-amber-500">
                      ⚠ {items.filter(i => i.status === 'duplicate').length} Duplicate (Skip)
                    </div>
                    <div className="text-destructive">
                      ❌ {items.filter(i => i.status === 'invalid').length} Invalid
                    </div>
                  </div>

                  {/* Preview List Table */}
                  <div className="border rounded-lg overflow-hidden max-h-72 overflow-y-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="bg-muted sticky top-0 font-bold border-b z-10">
                        <tr>
                          <th className="p-3">Status</th>
                          <th className="p-3">Base Product</th>
                          <th className="p-3">Competitor URL</th>
                          <th className="p-3">Variant</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y font-medium text-muted-foreground bg-card">
                        {items.map((item, idx) => (
                          <tr key={idx} className="hover:bg-muted/10">
                            <td className="p-3">
                              {item.status === 'valid' && (
                                <span className="inline-flex items-center gap-1 text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold">
                                  <CheckCircle2 className="w-3 h-3" /> Ready
                                </span>
                              )}
                              {item.status === 'duplicate' && (
                                <span className="inline-flex items-center gap-1 text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full font-bold" title="Already tracked for this product">
                                  <AlertTriangle className="w-3 h-3" /> Duplicate
                                </span>
                              )}
                              {item.status === 'invalid' && (
                                <span className="inline-flex items-center gap-1 text-destructive bg-destructive/10 px-2 py-0.5 rounded-full font-bold" title={item.error}>
                                  <XCircle className="w-3 h-3" /> Invalid
                                </span>
                              )}
                            </td>
                            <td className="p-3 max-w-[150px]">
                              <span className="text-foreground block truncate font-bold" title={item.baseProductName || item.baseProductUrl}>
                                {item.baseProductName || 'Not Found'}
                              </span>
                              <span className="block truncate text-[10px] text-muted-foreground" title={item.baseProductUrl}>
                                {item.baseProductUrl}
                              </span>
                            </td>
                            <td className="p-3 max-w-[200px]">
                              {item.marketplace === 'Amazon' && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mr-1.5 rounded bg-slate-900 text-white font-bold text-[9px]">
                                  Amazon
                                </span>
                              )}
                              {item.marketplace === 'Flipkart' && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 mr-1.5 rounded bg-yellow-400 text-slate-950 font-bold text-[9px]">
                                  Flipkart
                                </span>
                              )}
                              <span className="text-[10px] text-muted-foreground hover:underline" title={item.competitorUrl}>
                                {item.competitorUrl}
                              </span>
                            </td>
                            <td className="p-3">
                              {item.trackedVariant || <span className="text-gray-400 italic">None</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Navigation Buttons for Step 3 */}
                  <div className="flex justify-between pt-4 border-t">
                    <button 
                      onClick={() => setStep(2)}
                      className="px-4 py-2 border rounded-md hover:bg-muted text-sm font-medium flex items-center gap-2"
                      disabled={loading}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                    <button 
                      onClick={startImport}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 text-sm font-medium flex items-center gap-2"
                      disabled={validCompetitorsCount === 0}
                    >
                      Import {validCompetitorsCount} Competitor{validCompetitorsCount !== 1 ? 's' : ''}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: IMPORT PROGRESS & SUMMARY */}
              {step === 4 && (
                <div className="space-y-5">
                  
                  {importing ? (
                    <div className="space-y-4 py-4 text-center">
                      <div className="flex flex-col items-center justify-center space-y-3">
                        <Loader2 className="w-10 h-10 animate-spin text-primary" />
                        <h3 className="text-base font-bold">Importing Competitors...</h3>
                        <p className="text-sm text-muted-foreground max-w-md leading-normal">
                          Scraping competitor details and scheduling monitor scans. This triggers crawling jobs and might take a minute. Please don't close this window.
                        </p>
                      </div>

                      {/* Progress bar */}
                      <div className="space-y-1.5 text-left max-w-md mx-auto">
                        <div className="flex justify-between text-xs font-semibold text-muted-foreground">
                          <span>Progress</span>
                          <span>
                            {currentImportIndex + 1} / {items.filter(i => i.status === 'valid').length}
                          </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-3.5 overflow-hidden border">
                          <div 
                            className="bg-primary h-full transition-all duration-300 rounded-full" 
                            style={{ 
                              width: `${Math.round(
                                ((currentImportIndex + 1) / items.filter(i => i.status === 'valid').length) * 100
                              )}%` 
                            }}
                          />
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate italic pt-1">
                          Processing: {items.filter(i => i.status === 'valid')[currentImportIndex]?.competitorUrl}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Summary Banner */}
                      <div className="bg-muted/30 border border-muted p-5 rounded-xl text-center space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                        <h3 className="font-bold text-lg">Import Process Complete</h3>
                        <p className="text-xs text-muted-foreground">All valid competitors have been imported and price history initialized.</p>
                      </div>

                      {/* Summary Counter Grid */}
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="p-4 border rounded-xl bg-card">
                          <span className="block text-2xl font-black text-emerald-500">{counts.success}</span>
                          <span className="text-xs font-bold text-muted-foreground">Successfully Imported</span>
                        </div>
                        <div className="p-4 border rounded-xl bg-card">
                          <span className="block text-2xl font-black text-destructive">{counts.failed}</span>
                          <span className="text-xs font-bold text-muted-foreground">Failed</span>
                        </div>
                        <div className="p-4 border rounded-xl bg-card">
                          <span className="block text-2xl font-black text-amber-500">{counts.skipped}</span>
                          <span className="text-xs font-bold text-muted-foreground">Skipped Duplicates</span>
                        </div>
                      </div>

                      {/* Detail Results Log */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Transaction Logs</h4>
                        <div className="border rounded-lg overflow-hidden max-h-48 overflow-y-auto divide-y bg-card text-xs">
                          {importResults.map((res, index) => (
                            <div key={index} className="p-2.5 flex items-center justify-between font-medium">
                              <div className="min-w-0 flex-1 pr-3 text-left">
                                <span className="font-bold text-foreground truncate block">
                                  {res.title || res.competitorUrl}
                                </span>
                                <span className="text-[10px] text-muted-foreground truncate block">
                                  Base product: {res.baseProductName}
                                </span>
                              </div>
                              <div className="flex-shrink-0">
                                {res.status === 'success' && (
                                  <span className="text-emerald-500 font-bold">Imported</span>
                                )}
                                {res.status === 'skipped' && (
                                  <span className="text-amber-500 font-bold" title={res.error}>Skipped</span>
                                )}
                                {res.status === 'failed' && (
                                  <span className="text-destructive font-bold" title={res.error}>
                                    Failed: {res.error}
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Close button at the end */}
                  {!importing && (
                    <div className="flex justify-end pt-4 border-t">
                      <button 
                        onClick={handleClose}
                        className="px-6 py-2.5 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 text-sm font-semibold shadow-sm"
                      >
                        Finish & Close
                      </button>
                    </div>
                  )}

                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </>
  )
}
