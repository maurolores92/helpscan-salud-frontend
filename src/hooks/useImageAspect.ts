import { useEffect, useState } from 'react'

interface MeasuredImage {
  src: string
  aspect: number
}

/** Proporción ancho / alto de una imagen (data URL o URL), o null mientras carga. */
export const useImageAspect = (src: string | null): number | null => {
  const [measured, setMeasured] = useState<MeasuredImage | null>(null)

  useEffect(() => {
    if (!src) return
    let cancelled = false
    const image = new Image()
    image.onload = () => {
      if (cancelled || !image.naturalHeight) return
      setMeasured({ src, aspect: image.naturalWidth / image.naturalHeight })
    }
    image.src = src

    return () => {
      cancelled = true
    }
  }, [src])

  return measured && measured.src === src ? measured.aspect : null
}
