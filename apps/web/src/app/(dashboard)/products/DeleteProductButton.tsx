'use client'

import { Trash2 } from 'lucide-react'
import { deleteProduct } from './actions'

export default function DeleteProductButton({ id }: { id: string }) {
  return (
    <form action={async (formData) => {
        // Optimistic UI updates could be added here
        await deleteProduct(formData)
    }}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-md transition-colors" title="Delete Product">
        <Trash2 className="h-4 w-4" />
      </button>
    </form>
  )
}
