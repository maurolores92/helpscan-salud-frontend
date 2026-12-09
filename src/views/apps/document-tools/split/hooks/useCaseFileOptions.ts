import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from 'src/store'
import { searchCaseFileOptions } from 'src/store/apps/caseFiles'
import { CaseFileListItem } from 'src/types/apps/caseFileTypes'

const DEBOUNCE_MS = 300

/** Expedientes en curso para elegir el destino de los documentos generados. */
export const useCaseFileOptions = (enabled: boolean) => {
  const dispatch = useDispatch<AppDispatch>()
  const [input, setInput] = useState('')
  const [options, setOptions] = useState<CaseFileListItem[]>([])
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const requestKey = `${enabled}|${input.trim()}`

  useEffect(() => {
    if (!enabled) return

    let cancelled = false
    const timer = setTimeout(() => {
      dispatch(searchCaseFileOptions(input.trim()))
        .unwrap()
        .then(result => !cancelled && setOptions(result))
        .catch(() => !cancelled && setOptions([]))
        .finally(() => !cancelled && setLoadedKey(requestKey))
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [enabled, input, requestKey, dispatch])

  return { setInput, options, loading: enabled && loadedKey !== requestKey }
}
