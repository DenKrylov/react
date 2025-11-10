import { useActionState, useEffect, useRef } from 'react'
import styles from './FormWithAsyncSave.module.css'

type FormState = {
  status: 'idle' | 'success'
  lastValue: string
}

const initialState: FormState = {
  status: 'idle',
  lastValue: '',
}

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

export const FormWithAsyncSave = () => {
  const formRef = useRef<HTMLFormElement>(null)

  const [state, submit, isPending] = useActionState<FormState, FormData | null>(
    async (_previous: FormState, payload: FormData | null) => {
      if (!payload) {
        return initialState
      }

      const note = payload.get('note')?.toString().trim() ?? ''

      if (!note) {
        return initialState
      }

      await delay(1000)

      return {
        status: 'success',
        lastValue: note,
      }
    },
    initialState,
  )

  useEffect(() => {
    if (state.status !== 'success') {
      return
    }

    formRef.current?.reset()

    const timeoutId = window.setTimeout(() => {
      submit(null)
    }, 1500)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [state.status, submit])

  const uiStatus = isPending ? 'saving' : state.status === 'success' ? 'success' : 'idle'

  const buttonLabel = uiStatus === 'saving' ? 'Saving…' : uiStatus === 'success' ? 'Saved!' : 'Save'

  const statusLabel: Record<typeof uiStatus, string> = {
    idle: 'Ожидает ввода',
    saving: 'Сохраняем…',
    success: 'Сохранено',
  }

  const statusMessage =
    uiStatus === 'saving'
      ? 'Сохраняем заметку и имитируем сетевой запрос.'
      : uiStatus === 'success'
        ? 'Форма сброшена автоматически — данные уже сохранены.'
        : 'Введите текст и нажмите «Save», чтобы запустить action.'

  return (
    <div className={styles.card}>
      <p className={styles.legend}>Асинхронное сохранение управляется напрямую через action формы.</p>

      <div className={`${styles.statusRow} ${styles[`status${uiStatus[0].toUpperCase()}${uiStatus.slice(1)}`]}`} role="status" aria-live="polite">
        <span className={styles.statusDot} aria-hidden />
        <span>{statusLabel[uiStatus]}</span>
        <span aria-hidden>·</span>
        <span>{statusMessage}</span>
      </div>

      <form ref={formRef} action={submit}>
        <label>
          Заметка
          <input name="note" type="text" placeholder="Введите текст" />
        </label>
        <button type="submit" disabled={isPending}>
          {buttonLabel}
        </button>
      </form>

      {state.lastValue ? <p className={styles.noteCard}>{state.lastValue}</p> : null}
    </div>
  )
}
