import { useCallback, useState } from 'react'
import apiConnector from 'src/services/api.service'
import { useTrackedLoad } from 'src/hooks/useTrackedLoad'
import { AuditActor } from 'src/types/apps/auditTypes'

/** Usuarios de la compañía para el filtro "Usuario" de la auditoría. */
export const useAuditActors = (enabled: boolean) => {
  const [actors, setActors] = useState<AuditActor[]>([])

  const fetchActors = useCallback(async () => {
    setActors((await apiConnector.get<AuditActor[]>('/audit/actors')) ?? [])
  }, [])

  const { loading } = useTrackedLoad(fetchActors, enabled)

  return { actors, loading }
}

export const formatActorName = (actor: AuditActor) =>
  [actor.name, actor.lastName].filter(Boolean).join(' ') || actor.email || `Usuario #${actor.id}`
