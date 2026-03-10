const API_BASE = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('accessToken')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  })

  if (res.status === 401) {
    // Try refresh token
    const refreshToken = localStorage.getItem('refreshToken')
    if (refreshToken) {
      const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      })

      if (refreshRes.ok) {
        const data = await refreshRes.json()
        localStorage.setItem('accessToken', data.accessToken)
        localStorage.setItem('refreshToken', data.refreshToken)
        // Retry original request
        headers['Authorization'] = `Bearer ${data.accessToken}`
        const retryRes = await fetch(`${API_BASE}${path}`, { ...options, headers })
        if (!retryRes.ok) throw new Error(`API error: ${retryRes.status}`)
        return retryRes.json()
      } else {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/'
      }
    }
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(error.error || `API error: ${res.status}`)
  }

  return res.json()
}

export const api = {
  // Auth
  login: (data: { email: string; password: string }) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),

  // Events
  getEvents: (params?: Record<string, string>) => {
    const search = new URLSearchParams(params).toString()
    return request(`/events${search ? `?${search}` : ''}`)
  },
  getEvent: (id: string) => request(`/events/${id}`),
  getEventZones: (id: string) => request(`/events/${id}/zones`),
  getSeats: (eventId: string, zoneId: string) => request(`/events/${eventId}/seats/${zoneId}`),

  // Categories
  getCategories: () => request('/categories'),

  // Queue
  joinQueue: (eventId: string) =>
    request(`/queue/join/${eventId}`, { method: 'POST' }),
  getQueueStatus: (eventId: string) =>
    request(`/queue/status/${eventId}`),
  leaveQueue: (eventId: string) =>
    request(`/queue/leave/${eventId}`, { method: 'DELETE' }),

  // Orders
  createOrder: (data: any) =>
    request('/orders', { method: 'POST', body: JSON.stringify(data) }),
  getOrders: (status?: string) =>
    request(`/orders${status ? `?status=${status}` : ''}`),
  getOrder: (orderNumber: string) =>
    request(`/orders/${orderNumber}`),
  cancelOrder: (id: string) =>
    request(`/orders/${id}/cancel`, { method: 'POST' }),

  // Payments
  initiatePayment: (data: { orderId: string; method: string }) =>
    request('/payments/initiate', { method: 'POST', body: JSON.stringify(data) }),
  simulatePayment: (orderId: string) =>
    request('/payments/simulate', { method: 'POST', body: JSON.stringify({ orderId }) }),

  // Tickets
  getTickets: () => request('/tickets'),
  getTicketQR: (code: string) => request(`/tickets/${code}/qr`),
  verifyTicket: (qrData: string) =>
    request('/tickets/verify', { method: 'POST', body: JSON.stringify({ qrData }) }),

  // Admin
  admin: {
    getEvents: () => request('/admin/events'),
    createEvent: (data: any) =>
      request('/admin/events', { method: 'POST', body: JSON.stringify(data) }),
    updateEvent: (id: string, data: any) =>
      request(`/admin/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteEvent: (id: string) =>
      request(`/admin/events/${id}`, { method: 'DELETE' }),
    createZone: (eventId: string, data: any) =>
      request(`/admin/events/${eventId}/zones`, { method: 'POST', body: JSON.stringify(data) }),
    getVenues: () => request('/admin/venues'),
    getCategories: () => request('/admin/categories'),
    getOrders: () => request('/admin/orders'),
    getSalesReport: (eventId?: string) =>
      request(`/admin/reports/sales${eventId ? `?eventId=${eventId}` : ''}`),
    scanTicket: (ticketCode: string) =>
      request('/admin/tickets/scan', { method: 'POST', body: JSON.stringify({ ticketCode }) }),
  },
}
