import { useState } from 'react'
import { pageRange } from '../splitGroupOperations'

/** Selección de hojas: clic alterna una hoja, Shift + clic selecciona el rango desde la última elegida. */
export const usePageSelection = () => {
  const [selected, setSelected] = useState<number[]>([])
  const [anchor, setAnchor] = useState<number | null>(null)

  const togglePage = (page: number, withRange: boolean) => {
    if (withRange && anchor !== null) {
      const range = pageRange(anchor, page)
      setSelected(prev => [...new Set([...prev, ...range])].sort((a, b) => a - b))
    } else {
      setSelected(prev => (prev.includes(page) ? prev.filter(item => item !== page) : [...prev, page].sort((a, b) => a - b)))
    }
    setAnchor(page)
  }

  const selectPages = (pages: number[]) => {
    setSelected([...pages].sort((a, b) => a - b))
    setAnchor(null)
  }

  const clearSelection = () => {
    setSelected([])
    setAnchor(null)
  }

  return { selected, isSelected: (page: number) => selected.includes(page), togglePage, selectPages, clearSelection }
}
