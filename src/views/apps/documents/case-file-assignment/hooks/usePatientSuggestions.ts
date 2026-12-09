import { useState } from 'react'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { AppDispatch } from 'src/store'
import { getRejectionMessage } from 'src/store/apiThunkErrors'
import { acceptPatientSuggestions } from 'src/store/apps/documentTools'

/** Confirmar en bloque los pacientes sugeridos por la IA (barra de selección). */
export const usePatientSuggestions = (reload: () => void) => {
  const dispatch = useDispatch<AppDispatch>()
  const [busy, setBusy] = useState(false)

  const run = async (action: () => Promise<string>, fallbackError: string) => {
    setBusy(true)
    try {
      toast.success(await action())
      reload()
    } catch (err) {
      toast.error(getRejectionMessage(err, fallbackError))
    } finally {
      setBusy(false)
    }
  }

  return {
    busy,
    accept: (documentIds: number[]) =>
      run(async () => {
        const { accepted } = await dispatch(acceptPatientSuggestions(documentIds)).unwrap()

        return `${accepted} documento(s) asociados a su paciente`
      }, 'No se pudo confirmar el paciente')
  }
}
