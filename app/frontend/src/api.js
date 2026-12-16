const UNREACHABLE = 'Could not reach the server'

async function request(path, options) {
  let response
  let data
  try {
    response = await fetch(path, { ...options, signal: AbortSignal.timeout(10000) })
    data = await response.json()
  } catch {
    // Network down, no answer in time, or a reply that is not JSON.
    throw new Error(UNREACHABLE)
  }
  if (!response.ok) {
    const error = new Error(data?.error || UNREACHABLE)
    error.status = response.status
    throw error
  }
  return data
}

export function listTasks() {
  return request('/api/tasks')
}

export function createTask(task) {
  return request('/api/tasks', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(task),
  })
}

export function moveTask(id, position) {
  return request(`/api/tasks/${id}/position`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ position }),
  })
}

export function completeTask(id) {
  return request(`/api/tasks/${id}/complete`, { method: 'POST' })
}
