'use client'

import { useState } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function AddProductButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)
    const payload = Object.fromEntries(formData.entries())

    try {
      const res = await fetch('/api/products/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to import product')
      }

      setIsOpen(false)
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 text-sm font-medium transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Product
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card text-card-foreground w-full max-w-md p-6 rounded-xl shadow-lg relative">
            <h2 className="text-xl font-bold mb-4">Import Product</h2>
            {error && <div className="mb-4 text-sm text-destructive">{error}</div>}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Product URL</label>
                <input name="url" type="url" required className="w-full px-3 py-2 border rounded-md" placeholder="https://mystore.com/products/..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Category</label>
                  <input name="category" required className="w-full px-3 py-2 border rounded-md" placeholder="Electronics" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Brand</label>
                  <input name="brand" required className="w-full px-3 py-2 border rounded-md" placeholder="Nike" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">SKU (Optional)</label>
                  <input name="sku" className="w-full px-3 py-2 border rounded-md" placeholder="NK-AM" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Size Option (Optional)</label>
                  <input name="size" className="w-full px-3 py-2 border rounded-md" placeholder="M, XL, 42..." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Min Margin %</label>
                  <input name="minMargin" type="number" required className="w-full px-3 py-2 border rounded-md" placeholder="20" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Max Discount %</label>
                  <input name="maxDiscount" type="number" required className="w-full px-3 py-2 border rounded-md" placeholder="10" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Target Price (₹) (Optional)</label>
                <input name="targetPrice" type="number" className="w-full px-3 py-2 border rounded-md" placeholder="2999" />
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2 border rounded-md hover:bg-muted" disabled={loading}>
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 flex items-center gap-2" disabled={loading}>
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {loading ? 'Importing & Scraping...' : 'Import Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
