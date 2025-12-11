export const getWeekNumber = (d) => {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7))
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  var weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7)
  return { year: d.getUTCFullYear(), week: weekNo }
}

export const formateDate = (validDate) => {
  const date = new Date(validDate)
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const getDateOfWeek = (w, y) => {
  // assum monday is the start day of the year
  const date = new Date(y, 0, 1 + (w - 1) * 7)
  // correct date if it's not
  date.setDate(date.getDate() + (1 - date.getDay()))
  return date
}
