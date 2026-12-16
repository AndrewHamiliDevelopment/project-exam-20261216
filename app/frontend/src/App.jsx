import { useCallback, useEffect, useRef, useState } from 'react'
import { completeTask, createTask, listTasks, moveTask } from './api.js'

// The user's own date. toISOString() would give the UTC date.
function localToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const emptyForm = { title: '', due_date: '', recurrence: '' }

const filters = [
  { key: 'all', label: 'All', empty: 'No open tasks' },
  { key: 'today', label: 'Due today', empty: 'Nothing due today' },
  { key: 'overdue', label: 'Overdue', empty: 'Nothing overdue' },
]

function App() {
  const [tasks, setTasks] = useState(null) // null until the first load succeeds
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('') // what happened to a repeating task
  const [form, setForm] = useState(emptyForm)
  const [adding, setAdding] = useState(false)
  const [completing, setCompleting] = useState([]) // ids being saved
  const [moving, setMoving] = useState(false)
  const [filter, setFilter] = useState('all')
  const latestLoad = useRef(0)

  const reload = useCallback(async () => {
    // A slow, older reply must not overwrite a newer list.
    const load = ++latestLoad.current
    try {
      const data = await listTasks()
      if (load !== latestLoad.current) return
      setTasks(data)
      setLoadError('')
    } catch (error) {
      if (load === latestLoad.current) setLoadError(error.message)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  async function add(event) {
    event.preventDefault()
    setActionError('')
    setNotice('')
    // Without a date the finished task would come straight back, as if Done had failed.
    if (form.recurrence && !form.due_date) {
      setActionError('Pick a first due date')
      return
    }
    setAdding(true)
    try {
      await createTask({
        title: form.title,
        due_date: form.due_date || null,
        recurrence: form.recurrence || null,
      })
      setForm(emptyForm)
      await reload()
    } catch (error) {
      setActionError(error.message) // the form keeps what was typed
    }
    setAdding(false)
  }

  async function done(id) {
    setCompleting((ids) => [...ids, id])
    setActionError('')
    setNotice('')
    try {
      const { next } = await completeTask(id)
      if (next) setNotice(next.due_date ? `Next one due ${next.due_date}` : 'Added again')
      await reload()
    } catch (error) {
      setActionError(error.message)
      // Someone else changed this task, so the list is out of date.
      if (error.status === 404 || error.status === 409) await reload()
    }
    setCompleting((ids) => ids.filter((other) => other !== id))
  }

  async function move(id, position) {
    setMoving(true)
    setActionError('')
    setNotice('')
    try {
      await moveTask(id, position)
    } catch (error) {
      setActionError(error.message)
    }
    // Success or not, show the order the server has.
    await reload()
    setMoving(false)
  }

  function retry() {
    setLoadError('')
    setActionError('')
    setNotice('')
    reload()
  }

  const today = localToday()
  // Filtering keeps the saved order. Tasks without a date show only under All.
  const visible = tasks?.filter((task) => {
    if (filter === 'today') return task.due_date === today
    if (filter === 'overdue') return task.due_date !== null && task.due_date < today
    return true
  })

  return (
    <main>
      <h1>Team chores</h1>

      <form onSubmit={add}>
        <fieldset disabled={adding}>
          <label className="title">
            Title
            <input name="title" value={form.title} onChange={change} required maxLength={200} />
          </label>
          <label>
            Due date
            <input type="date" name="due_date" value={form.due_date} onChange={change} />
          </label>
          <label>
            Repeats
            <select name="recurrence" value={form.recurrence} onChange={change}>
              <option value="">none</option>
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
              <option value="weekdays">weekdays (Mon–Fri)</option>
            </select>
          </label>
          <button type="submit">{adding ? 'Adding…' : 'Add'}</button>
        </fieldset>
      </form>

      {actionError && (
        <p className="error" role="alert">
          {actionError}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {loadError && (
        <p className="error" role="alert">
          {loadError} <button onClick={retry}>Retry</button>
        </p>
      )}

      {tasks === null && !loadError && <p>Loading…</p>}
      <div className="filters">
        {filters.map(({ key, label }) => (
          <button key={key} onClick={() => setFilter(key)} aria-pressed={filter === key}>
            {label}
          </button>
        ))}
      </div>
      {visible?.length === 0 && <p>{filters.find(({ key }) => key === filter).empty}</p>}

      <ul>
        {visible?.map((task, index) => (
          <li key={task.id}>
            <span className="name">{task.title}</span>
            {task.due_date && <span>{task.due_date}</span>}
            {task.due_date && task.due_date < today && <span className="overdue">Overdue</span>}
            {task.recurrence && <span>{task.recurrence}</span>}
            {filter === 'all' && (
              <>
              <button onClick={() => move(task.id, 0)} disabled={moving || index === 0}>
                Top
              </button>
              <button onClick={() => move(task.id, task.position - 1)} disabled={moving || index === 0}>
                Up
              </button>
              <button onClick={() => move(task.id, task.position + 1)} disabled={moving || index === tasks.length - 1}>
                Down
              </button>
              </>
            )}
            <button onClick={() => done(task.id)} disabled={completing.includes(task.id)}>
              Done
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
