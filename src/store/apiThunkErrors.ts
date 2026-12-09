interface ApiErrorShape {
  message?: string
  response?: { data?: { message?: string | string[] } }
}

export interface ApiRejection {
  message: string
}

/** Mensaje legible del backend (las validaciones de NestJS llegan como array). */
export const toApiRejection = (err: unknown): ApiRejection => {
  const apiMessage = (err as ApiErrorShape)?.response?.data?.message
  const message = Array.isArray(apiMessage) ? apiMessage.join('. ') : apiMessage

  return { message: message || (err as ApiErrorShape)?.message || 'Error de comunicación con el servidor' }
}

/** Envuelve la llamada de un thunk para rechazarlo con el mensaje del backend (usable con `.unwrap()`). */
export const withApiError =
  <A, R>(call: (arg: A) => Promise<R>) =>
  async (arg: A, { rejectWithValue }: { rejectWithValue: (value: ApiRejection) => unknown }) => {
    try {
      return await call(arg)
    } catch (err) {
      return rejectWithValue(toApiRejection(err)) as never
    }
  }

/** Mensaje de error de un `unwrap()` fallido, con texto por defecto. */
export const getRejectionMessage = (err: unknown, fallback: string) => (err as ApiRejection)?.message || fallback

/** Quita parámetros vacíos antes de enviarlos como query string. */
export const removeEmptyParams = <T extends object>(params: T) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null))
