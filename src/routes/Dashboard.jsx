import { useEffect, useState } from 'react'
import {
  Blocks,
  TrendingUp,
  Trophy,
  CircleX,
  CircleCheck,
  Mail,
  UsersRound,
} from 'lucide-react'

import useCoaches from '../hooks/useCoaches'
import { fetchWeeklyCheckList, fetchCoachMetrics } from '../api/http'
import { getWeekNumber } from '../utils/date'

const defaultMonth = `${new Date().getFullYear()}-${String(
  new Date().getMonth() + 1
).padStart(2, '0')}`

const { year, week } = getWeekNumber(new Date())

const Dashboard = () => {
  const coaches = useCoaches()
  const [selectedCoachId, setSelectedCoachId] = useState(
    sessionStorage.getItem('dashboard-coach-id') || ''
  )

  const [selectedMonth, setSelectedMonth] = useState(defaultMonth)
  const [filterState, setFilterState] = useState('all') // all, completed, missing
  const [weeklyChecks, setWeeklyChecks] = useState([])
  const [coachMetrics, setCoachMetrics] = useState({
    monthlyExpected: 0,
    monthlyCompleted: 0,
    allTimeExpected: 0,
    allTimeCompleted: 0,
  })

  useEffect(() => {
    if (!selectedCoachId) {
      return
    }
    fetchWeeklyCheckList(year, week, selectedCoachId).then((res) => {
      setWeeklyChecks(res.data)
    })
  }, [selectedCoachId])

  useEffect(() => {
    if (!selectedCoachId) {
      return
    }
    fetchCoachMetrics(selectedMonth, selectedCoachId).then((res) => {
      setCoachMetrics(res.data)
    })
  }, [selectedMonth, selectedCoachId])

  const handleChangeMonth = (e) => {
    setSelectedMonth(e.target.value)
  }

  const hitMonthGoal =
    coachMetrics.monthlyCompleted / coachMetrics.monthlyExpected >= 0.8
  const neededSurvey =
    Math.ceil(coachMetrics.monthlyExpected * 0.8) -
    coachMetrics.monthlyCompleted

  const filteredWeeklyChecks = weeklyChecks.filter((weeklyCheck) => {
    if (filterState.toLowerCase() === 'all') {
      return true
    }
    if (filterState.toLowerCase() === 'completed') {
      return weeklyCheck
    }
    if (filterState.toLowerCase() === 'missing') {
      return !weeklyCheck
    }
  })

  if (!selectedCoachId) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg bg-white pt-30 pb-25 shadow">
        <UsersRound className="size-20 text-blue-600" />
        <h1 className="font-bold text-2xl pt-2 pb-1">Select Coach Profile</h1>
        <p className="pb-4 text-stone-700">
          Please select your name to view your dashboard and metrics
        </p>
        <select
          className="px-1 py-1 border border-gray-200 rounded bg-stone-100 focus:outline-none"
          placeholder="Assign Coache..."
          defaultValue="default"
          onChange={(e) => {
            sessionStorage.setItem('dashboard-coach-id', e.target.value)
            setSelectedCoachId(e.target.value)
          }}
        >
          <option value="default" disabled hidden>
            Select Coach...
          </option>
          {coaches.map((coach) => {
            return (
              <option value={coach._id} key={coach._id}>
                Coach {coach.lastName}
              </option>
            )
          })}
        </select>
      </div>
    )
  }
  return (
    <div className="flex flex-col space-y-5">
      <section className="rounded-xl shadow-sm flex py-5 px-5 space-x-4 bg-white border-l-4 border-blue-500">
        <div className="mr-auto">
          <h3 className="font-bold text-2xl">Welcome back, {}</h3>
          <p className="text-gray-600">
            Tracking performance for{' '}
            <span className="text-blue-600 font-semibold">{selectedMonth}</span>
          </p>
        </div>
        <div className="flex flex-col ">
          <label
            className="text-gray-500 text-sm font-semibold mb-1"
            htmlFor="coach"
          >
            Switch Coach:
          </label>
          <select
            className="focus:outline-none -translate-x-px border shadow-sm border-gray-200 rounded-sm py-1 px-2"
            id="coach"
            value={selectedCoachId}
            onChange={(e) => {
              setSelectedCoachId(e.target.value)
            }}
          >
            {coaches.map((coach) => {
              return (
                <option value={coach._id} key={coach._id}>
                  Coach {coach.lastName}
                </option>
              )
            })}
          </select>
        </div>
        <div className="flex flex-col">
          <label
            className=" text-gray-500 text-sm font-semibold mb-1"
            htmlFor="period"
          >
            Bonus Period:
          </label>
          <input
            className="focus:outline-none -translate-x-px border shadow-sm border-gray-200 rounded-sm py-1 px-2"
            type="month"
            name="bonas-period"
            id="period"
            max={`${new Date().getFullYear()}-${new Date().getMonth() + 1}`}
            min="2015-01"
            value={selectedMonth}
            onChange={handleChangeMonth}
          />
        </div>
      </section>
      <section className="flex items-stretch space-x-5 w-full">
        <div className="shadow-sm rounded-xl p-4 w-1/3 bg-white">
          <div className="flex items-center space-x-4">
            <span className="p-3 bg-blue-100 rounded-md ">
              <Blocks className="text-blue-600" />
            </span>
            <div className="py-px flex flex-col justify-between leading-none">
              <div className="text-gray-500 text-sm font-semibold">
                Monthly Completion
              </div>
              <div>
                <span className="text-2xl font-bold tracking-tighter mr-2">
                  {Math.round(
                    (
                      coachMetrics.monthlyCompleted /
                        coachMetrics.monthlyExpected || 0
                    ).toFixed(2) * 100
                  )}
                  %
                </span>
                <span className="text-gray-500 text-sm">
                  ({coachMetrics.monthlyCompleted}/
                  {coachMetrics.monthlyExpected})
                </span>
              </div>
            </div>
          </div>
          <progress
            className="mt-3 h-2.5 w-full rounded-full overflow-hidden 
            [&::-webkit-progress-bar]:bg-gray-200
            [&::-webkit-progress-value]:bg-blue-600
            [&::-moz-progress-bar]:bg-blue-600"
            value={Math.round(
              (
                coachMetrics.monthlyCompleted / coachMetrics.monthlyExpected ||
                0
              ).toFixed(2) * 100
            )}
            max={100}
          ></progress>
        </div>
        <div
          className={`shadow-sm rounded-xl p-4 w-1/3 border-2 ${
            hitMonthGoal
              ? 'bg-green-50 border-green-400'
              : 'bg-white border-orange-200'
          }`}
        >
          <div className="flex items-center space-x-4">
            <span
              className={`p-3 bg-green-100 rounded-md ${
                hitMonthGoal ? 'bg-green-200' : 'bg-red-100'
              }`}
            >
              <Trophy
                className={`${
                  hitMonthGoal ? 'text-green-700' : 'text-red-600'
                }`}
              />
            </span>
            <div className="py-px flex flex-col justify-between leading-none">
              <div className="text-gray-500 text-sm font-semibold">
                Surveys Needed for Bonus
              </div>
              <div>
                <span className="text-4xl font-bold tracking-tighter mr-2 uppercase">
                  {hitMonthGoal ? 'Goal Hit!' : neededSurvey}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div
          className={`overflow-hidden shadow-sm rounded-xl p-4 w-1/3 bg-white`}
        >
          <div className="flex items-center space-x-4">
            <span className="p-3 bg-purple-100 rounded-md ">
              <TrendingUp className="text-purple-600" />
            </span>
            <div className="py-px flex flex-col justify-between leading-none">
              <div className="text-gray-500 text-sm font-semibold">
                All-Time Rate
              </div>
              <div>
                <span className="text-2xl font-bold tracking-tighter mr-2">
                  {Math.round(
                    (
                      coachMetrics.allTimeCompleted /
                        coachMetrics.allTimeExpected || 0
                    ).toFixed(2) * 100
                  )}
                  %
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="rounded-xl overflow-hidden shadow-sm bg-gray-50">
        <div className="flex p-5 items-end">
          <span className="font-bold text-xl mr-3">Weekly Follow-up List</span>{' '}
          <span className="text-blue-600 rounded-full bg-blue-100 text-xs/1 py-2 px-2 font-semibold">
            Week: {year}-W{week}
          </span>
          <div className="ml-auto space-x-2">
            {['All', 'Completed', 'Missing'].map((item) => {
              const active = item.toLowerCase() === filterState.toLowerCase()
              const className = `${
                active
                  ? 'text-stone-50 bg-stone-900'
                  : 'text-stone-900 bg-stone-50 border-gray-300 '
              } leading-none border cursor-pointer text-xs font-semibold rounded-full py-1.5 px-4`

              return (
                <button
                  key={item}
                  className={className}
                  onClick={() => setFilterState(item.toLowerCase())}
                >
                  {item}
                </button>
              )
            })}
          </div>
        </div>
        <ol className="mt-px ">
          {filteredWeeklyChecks.length === 0 && (
            <p className="text-center py-6.5 bg-white">
              No item matches the filter.
            </p>
          )}
          {filteredWeeklyChecks.length > 0 &&
            filteredWeeklyChecks.map((weeklyCheck) => {
              return (
                <li
                  key={weeklyCheck.email}
                  className={`px-5 py-4 flex items-center border-t border-gray-200 ${
                    weeklyCheck.finished ? 'bg-white' : 'bg-red-50'
                  }`}
                >
                  {weeklyCheck.finished ? (
                    <CircleCheck className="text-green-400 size-5" />
                  ) : (
                    <CircleX className="text-red-400 size-5" />
                  )}
                  <div className="mr-auto ml-3">
                    <div className="font-bold">
                      {weeklyCheck.firstName} {weeklyCheck.lastName}
                    </div>
                    <div className="text-sm text-gray-500 font-medium">
                      {weeklyCheck.email}
                    </div>
                  </div>
                  {!weeklyCheck.finished && (
                    <a
                      href={`mailto:${weeklyCheck.email}?subject=Weekly Pulse Check Reminder`}
                      className="cursor-pointer rounded-full flex items-center text-white leading-none py-1.5 px-4 bg-red-600 hover:bg-red-700 text-xs font-medium"
                    >
                      <Mail className="size-4 mr-1" />
                      Follow Up
                    </a>
                  )}
                </li>
              )
            })}
        </ol>
      </section>
    </div>
  )
}

export default Dashboard
