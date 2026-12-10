import { useState } from 'react'
import { SplitGroup } from 'src/types/apps/documentToolsTypes'
import { classifyUnassignedPages, UnassignedPages } from '../unassignedPagesCalculator'
import type { DiscardedPagesState } from './useDiscardedPages'

interface UnassignedPagesPromptParams {
  pageCount: number
  ownership: Map<number, SplitGroup>
  caseFileId: number | null
  discarded: DiscardedPagesState
  save: () => Promise<boolean>
}

/**
 * Al guardar la asociación, si quedan hojas sin asignar pregunta qué hacer con ellas:
 * descartarlas (después de guardar) o mantenerlas sin asignar.
 */
export const useUnassignedPagesPrompt = ({ pageCount, ownership, caseFileId, discarded, save }: UnassignedPagesPromptParams) => {
  const [prompt, setPrompt] = useState<UnassignedPages | null>(null)
  const [busy, setBusy] = useState(false)

  const requestSave = async () => {
    const result = classifyUnassignedPages({
      pageCount,
      assignedPages: new Set(ownership.keys()),
      discardedPages: new Set(discarded.discardedPages),
      usedPages: discarded.usedPages,
      caseFileId
    })
    if (!result.discardable.length && !result.usedElsewhere.length) {
      await save()

      return
    }
    setPrompt(result)
  }

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true)
    try {
      await action()
    } finally {
      setBusy(false)
      setPrompt(null)
    }
  }

  return {
    prompt,
    busy,
    requestSave,
    cancel: () => setPrompt(null),
    keepAndSave: () => run(save),

    // Primero se guarda: así las hojas dejan de estar en las selecciones de este expediente y se pueden descartar.
    discardAndSave: () =>
      run(async () => {
        if (!prompt || !(await save())) return
        await discarded.discardPages(prompt.discardable)
      })
  }
}

export type UnassignedPagesPromptState = ReturnType<typeof useUnassignedPagesPrompt>
