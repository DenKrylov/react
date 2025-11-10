import { useEffect, useEffectEvent as use, useRef, useState } from 'react'
import styles from './DelayedButton.module.css'

type DelayStatus = 'idle' | 'waiting' | 'completed'

const statusLabel: Record<DelayStatus, string> = {
  idle: 'Готова к запуску',
  waiting: 'Таймер активен',
  completed: 'Выполнено',
}

const statusHint: Record<DelayStatus, string> = {
  idle: 'Запустите обработчик, чтобы увидеть отложенный результат.',
  waiting: 'Завершится через 2 секунды. Повторный клик перезапустит таймер.',
  completed: 'Сообщение «Done!» уже улетело в консоль.',
}

export const DelayedButton = () => {
  const timeoutRef = useRef<number | null>(null)
  const resetStatusRef = useRef<number | null>(null)
  const [status, setStatus] = useState<DelayStatus>('idle')

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      if (resetStatusRef.current !== null) {
        window.clearTimeout(resetStatusRef.current)
      }
    }
  }, [])

  const handleClick = use(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
    }

    if (resetStatusRef.current !== null) {
      window.clearTimeout(resetStatusRef.current)
      resetStatusRef.current = null
    }

    setStatus('waiting')

    timeoutRef.current = window.setTimeout(() => {
      console.log('Done!')
      timeoutRef.current = null
      setStatus('completed')

      resetStatusRef.current = window.setTimeout(() => {
        setStatus('idle')
        resetStatusRef.current = null
      }, 1600)
    }, 2000)
  })

  return (
    <div className={styles.wrapper}>
      <p className={styles.helper}>Обработчик фиксируется один раз и переиспользуется между рендерами.</p>
      <button type="button" onClick={handleClick}>
        {status === 'waiting' ? 'Перезапустить таймер' : 'Запустить задержку'}
      </button>
      <div className={`${styles.statusRow} ${styles[`status${status[0].toUpperCase()}${status.slice(1)}`]}`} role="status" aria-live="polite">
        <span className={styles.dot} aria-hidden />
        <span>{statusLabel[status]}</span>
      </div>
      <p className={styles.hint}>{statusHint[status]}</p>
    </div>
  )
}
