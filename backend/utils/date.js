export const getDateRangeOfWeek = (week, year) => {
  // assum monday is the start day of the year
  const date = new Date(year, 0, 1 + (week - 1) * 7)
  // correct date if it's not
  date.setDate(date.getDate() + (1 - date.getDay()))
  const startDate = new Date(date)
  const endDate = new Date(new Date(startDate).setDate(startDate.getDate() + 7))
  return { startDate, endDate }
}
