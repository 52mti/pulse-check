export const getWeekNumber = (d) => {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  var weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7)
  return { year: d.getUTCFullYear(), week: weekNo }
}

export const getDateRangeOfWeek = (week, year) => {
  // assum monday is the start day of the year
  const date = new Date(year, 0, 1 + (week - 1) * 7)
  // correct date if it's not
  date.setDate(date.getDate() + (1 - date.getDay()))
  const startDate = new Date(date)
  const endDate = new Date(new Date(startDate).setDate(startDate.getDate() + 7))
  return { startDate, endDate }
}

export const getFridaysInMonth = (year, month) => {
  const fridays = []
  const date = new Date(year, month, 1, 18)

  while (date.getMonth() === month) {
    if (date.getDay() === 5) {
      fridays.push(new Date(date.getTime()))
    }

    date.setDate(date.getDate() + 1)
  }

  return fridays
}
