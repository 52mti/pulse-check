import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import { fetchLeaderboardData } from '../api/http'

const convertToPercent = (numberOne, numberTwo) => {
  const percent = (numberOne / numberTwo) * 100
  return Number.parseFloat(percent.toFixed(1)).toFixed(1)
}

const Leaderboard = () => {
  const [selectedMonth, setSelectedMonth] = useState(new Date())
  const [boardData, setBoardData] = useState([])

  const month = dayjs(selectedMonth).format('YYYY-MM')

  useEffect(() => {
    // fetch table data
    fetchLeaderboardData(month).then((res) => {
      console.log(res)
      setBoardData(res.data)
    })
  }, [month])

  return (
    <div className="rounded-md shadow-sm divide-y divide-gray-200 overflow-hidden">
      <div className="py-3 px-5 flex items-center">
        <div className="mr-auto">
          <h2 className="font-semibold">Coach Leaderboard</h2>
          <p className="text-sm text-stone-500">
            Ranked by completion rate for{' '}
            <span className="font-medium text-black">{month}</span>.
          </p>
        </div>
        <label className="text-sm text-stone-500 mr-2 font-medium">
          Period:{' '}
        </label>
        <input
          value={month}
          onChange={(e) => setSelectedMonth(new Date(e.target.value))}
          className="px-1 py-0.5 border border-gray-200 rounded"
          type="month"
        />
      </div>

      <table className="w-full divide-y divide-gray-200 text-stone-500">
        <thead>
          <tr className="">
            <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
              rank
            </th>
            <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
              coach
            </th>
            <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
              active clients
            </th>
            <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
              completions/expected
            </th>
            <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
              rate
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {boardData.map((data, index) => {
            const percentValue = convertToPercent(
              data.completions,
              data.expected
            )
            let className =
              'rounded-full py-0.5 px-2.5 flex items-center w-max font-semibold '
            if (percentValue < 50) {
              className += 'text-red-700 bg-red-100'
            }
            if (percentValue >= 50 && percentValue < 80) {
              className += 'text-yellow-700 bg-yellow-100'
            }
            if (percentValue >= 80) {
              className += 'text-green-700 bg-green-100'
            }
            return (
              <tr
                key={index}
                className={`${index === 0 ? 'bg-yellow-50' : ''}`}
              >
                <td className="py-3 px-6 text-start whitespace-nowrap font-semibold text-stone-800">
                  #{index + 1}
                </td>
                <td className="py-3 px-6 text-start font-semibold whitespace-nowrap text-stone-800">
                  Coach {data.coach}
                </td>
                <td className="py-3 px-6 text-start whitespace-nowrap">
                  {data.activeClients}
                </td>
                <td className="py-3 px-6 text-start whitespace-nowrap">
                  {data.completions} / {data.expected}
                </td>
                <td className="py-3 px-6 text-start whitespace-nowrap text-xs">
                  <span className={className}>{percentValue}%</span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default Leaderboard
