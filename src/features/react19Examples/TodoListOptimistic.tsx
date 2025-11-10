import { startTransition, useOptimistic, useState, useEffectEvent as use } from 'react'
import type { FormEvent } from 'react'
import styles from './TodoListOptimistic.module.css'

type Todo = {
  id: string
  title: string
}

const delay = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

export const TodoListOptimistic = () => {
  const [todos, setTodos] = useState<Todo[]>([])
  const [optimisticTodos, addOptimisticTodo] = useOptimistic<Todo[], Todo>(
    todos,
    (state: Todo[], nextTodo: Todo) => [...state, nextTodo],
  )

  const handleSubmit = use(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)
    const title = formData.get('todo')?.toString().trim()

    if (!title) {
      return
    }

    const todo: Todo = {
      id: typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      title,
    }

    startTransition(() => {
      addOptimisticTodo(todo)
    })
    form.reset()

    await delay(1000)

    setTodos((current: Todo[]) => {
      if (current.some((item: Todo) => item.id === todo.id)) {
        return current
      }
      return [...current, todo]
    })
  })

  const pendingIds = new Set(
    optimisticTodos.filter((item) => !todos.some((saved) => saved.id === item.id)).map((item) => item.id),
  )

  const pendingCount = pendingIds.size
  const confirmedCount = todos.length
  const total = optimisticTodos.length
  const statusText = pendingCount
    ? `Синхронизируем ${pendingCount} ${pendingCount === 1 ? 'задачу' : 'задачи'}…`
    : 'Все задачи синхронизированы.'

  return (
    <div className={styles.wrapper}>
      <p className={styles.description}>useOptimistic делает добавление мгновенным: список обновляется до ответа.</p>

      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.inputControl}>
          Новая задача
          <input name="todo" type="text" placeholder="Что нужно сделать?" />
        </label>
        <button type="submit">Добавить</button>
      </form>

      <div className={styles.statusBar} role="status" aria-live="polite">
        <span>{statusText}</span>
        <span>
          saved: {confirmedCount} · pending: {pendingCount}
        </span>
      </div>

      <div className={styles.listWrapper}>
        {total ? (
          <ul className={styles.list}>
            {optimisticTodos.map((todo) => {
              const isPending = pendingIds.has(todo.id)

              return (
                <li key={todo.id} className={styles.item}>
                  <span>{todo.title}</span>
                  <span className={`${styles.badge} ${isPending ? styles.badgePending : styles.badgeReady}`}>
                    {isPending ? 'pending' : 'ready'}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className={styles.emptyState}>Добавьте первую задачу, чтобы увидеть оптимистичный рендер.</p>
        )}
      </div>
    </div>
  )
}
