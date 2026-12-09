import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from 'src/store'
import { searchPatientOptions } from 'src/store/apps/patients'
import { PatientListItem } from 'src/types/apps/patientTypes'

const DEBOUNCE_MS = 300

/** Opciones de pacientes activos para un autocompletado, con búsqueda diferida. */
export const usePatientOptions = (enabled: boolean) => {
  const dispatch = useDispatch<AppDispatch>()
  const [input, setInput] = useState('')
  const [options, setOptions] = useState<PatientListItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!enabled) return

    let cancelled = false
    const timer = setTimeout(() => {
      setLoading(true)
      dispatch(searchPatientOptions(input.trim()))
        .unwrap()
        .then(result => !cancelled && setOptions(result))
        .catch(() => !cancelled && setOptions([]))
        .finally(() => !cancelled && setLoading(false))
    }, DEBOUNCE_MS)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [enabled, input, dispatch])

  return { input, setInput, options, loading }
}
