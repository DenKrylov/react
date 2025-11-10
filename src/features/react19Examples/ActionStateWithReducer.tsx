import { useActionState, useEffect, useEffectEvent as use } from 'react'
import type { ChangeEvent } from 'react'
import styles from './ActionStateWithReducer.module.css'

type FieldName = 'name' | 'email' | 'notes'

type FormFields = Record<FieldName, string>

type FormState = {
  fields: FormFields
  dirty: boolean
  status: 'idle' | 'success'
  lastSaved?: FormFields
}

type FormAction =
  | FormData
  | { type: 'update'; field: FieldName; value: string }
  | { type: 'acknowledge' }
  | { type: 'reset' }

const initialState: FormState = {
  fields: {
    name: '',
    email: '',
    notes: '',
  },
  dirty: false,
  status: 'idle',
}

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

const reducer = (currentState: FormState, action: FormAction): FormState | Promise<FormState> => {
  if (action instanceof FormData) {
    const submittedFields: FormFields = {
      name: (action.get('name')?.toString() ?? '').trim(),
      email: (action.get('email')?.toString() ?? '').trim(),
      notes: (action.get('notes')?.toString() ?? '').trim(),
    }

    return delay(1000).then(() => ({
      fields: { ...initialState.fields },
      dirty: false,
      status: 'success',
      lastSaved: submittedFields,
    }))
  }

  if (action.type === 'update') {
    return {
      ...currentState,
      dirty: true,
      status: 'idle',
      fields: {
        ...currentState.fields,
        [action.field]: action.value,
      },
    }
  }

  if (action.type === 'acknowledge') {
    return {
      ...currentState,
      status: 'idle',
    }
  }

  if (action.type === 'reset') {
    return initialState
  }

  return currentState
}

export const ActionStateWithReducer = () => {
  const [state, dispatch, isPending] = useActionState<FormState, FormAction>(reducer, initialState)

  useEffect(() => {
    if (state.status !== 'success') {
      return
    }

    const timeoutId = window.setTimeout(() => {
      dispatch({ type: 'acknowledge' })
    }, 2000)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [state.status, dispatch])

  const handleChange = use((event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.currentTarget

    if (!['name', 'email', 'notes'].includes(name)) {
      return
    }

    dispatch({ type: 'update', field: name as FieldName, value })
  })

  const { fields, dirty, status, lastSaved } = state

  const statusVariant = isPending ? 'sending' : status === 'success' ? 'success' : dirty ? 'dirty' : 'ready'

  const statusText: Record<typeof statusVariant, string> = {
    ready: 'Готово к отправке',
    dirty: 'Есть несохраненные правки',
    sending: 'Отправляем данные…',
    success: 'Данные сохранены',
  }

  return (
    <div className={styles.wrapper}>
      <p className={styles.hint}>Редюсер в useActionState управляет полями, статусом и сбросом формы.</p>

      <div className={styles.layout}>
        <form action={dispatch}>
          <fieldset className={styles.fieldset} disabled={isPending}>
            <div className={styles.fieldGrid}>
              <label>
                Имя
                <input name="name" type="text" placeholder="Иван Иванов" value={fields.name} onChange={handleChange} />
              </label>
              <label>
                Email
                <input name="email" type="email" placeholder="name@example.com" value={fields.email} onChange={handleChange} />
              </label>
              <label>
                Заметки
                <textarea name="notes" rows={3} placeholder="Дополнительные детали" value={fields.notes} onChange={handleChange} />
              </label>
            </div>
            <div className={styles.actions}>
              <button type="submit">{isPending ? 'Сохраняем…' : 'Сохранить'}</button>
              <button type="button" onClick={() => dispatch({ type: 'reset' })} disabled={!dirty || isPending}>
                Сбросить
              </button>
            </div>
          </fieldset>
        </form>

        <aside className={styles.summary}>
          <p className={styles.status} role="status" aria-live="polite">
            {statusText[statusVariant]}
          </p>

          {lastSaved ? (
            <dl className={styles.summaryList}>
              <dt>Имя</dt>
              <dd>{lastSaved.name || '—'}</dd>
              <dt>Email</dt>
              <dd>{lastSaved.email || '—'}</dd>
              <dt>Заметки</dt>
              <dd>{lastSaved.notes || '—'}</dd>
            </dl>
          ) : (
            <p className={styles.emptyState}>Данные появятся после первой отправки.</p>
          )}
        </aside>
      </div>
    </div>
  )
}
