// Returns true if the client was active during a specific date/week
export const isClientActive = (client, dateToCheck) => {
  const start = client.startDate
    ? new Date(client.startDate)
    : new Date('2024-01-01')
  const check = new Date(dateToCheck)

  // Check if before start
  if (check < start) return false

  // Check if after end
  if (client.endDate) {
    const end = new Date(client.endDate)
    if (check > end) return false
  }
  return true
}
