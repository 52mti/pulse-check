import axios from 'axios'

export const login = (payload) => {
  return axios.post('/login', payload)
}

export const fetchCoaches = async () => {
  const cacheClients = JSON.parse(sessionStorage.getItem('coaches') || '[]')

  if (cacheClients.length > 0) {
    return { data: { data: cacheClients } }
  }
  return axios.get('/coaches').then((res) => {
    sessionStorage.setItem('coaches', JSON.stringify(res.data.data || []))
    return res
  })
}

export const fetchPluseChecks = (query) => {
  return axios.get('/pulse-checks', {
    params: query,
  })
}

export const fetchLeaderboardData = (month) => {
  return axios.get(`/pulse-checks/stats/${month}`)
}

export const fetchWeeklyCheckList = (year, week, coachId) => {
  return axios.get(`/pulse-checks/weekly/${year}-${week}`, {
    params: { coachId },
  })
}

export const fetchCoachMetrics = (month, coachId) => {
  return axios.get(`/pulse-checks/metrics/${coachId}`, {
    params: { month: month },
  })
}

export const fetchClients = (query) => {
  return axios.get('/clients', {
    params: query,
  })
}

export const addClient = (payload) => {
  return axios.post('/clients', payload)
}

export const updateClient = (payload) => {
  return axios.put('/clients', payload)
}
