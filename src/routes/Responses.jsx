import {
  useRef,
  useEffect,
  useState,
  useMemo,
  useImperativeHandle,
} from 'react'
import { createPortal } from 'react-dom'
import { Eye, MessageSquare, X } from 'lucide-react'
import { fetchPluseChecks, fetchClients } from '../api/http'
import { formateDate } from '../utils/date'
import useCoaches from '../hooks/useCoaches'

const Responses = () => {
  const modalRef = useRef()

  const [clients, setClients] = useState([])
  const [selectedClientId, setSelectedClientId] = useState('all')
  const coaches = useCoaches()
  const [selectedCoachId, setSelectedCoachId] = useState('all')

  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [pulseChecks, setPulseChecks] = useState([])

  const clientsMap = clients.reduce((result, current) => {
    return { ...result, [current._id]: current }
  }, {})

  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      if (selectedCoachId === 'all') {
        return true
      }
      return selectedCoachId === client.coachId
    })
  }, [selectedCoachId, clients])

  const averageProgress = Number.parseFloat(
    (
      pulseChecks.reduce(
        (result, current) => result + (current.progressRating || 0),
        0
      ) / pulseChecks.length
    ).toFixed(1)
  )
  const averageCoachingSatisfaction = Number.parseFloat(
    (
      pulseChecks.reduce(
        (result, current) => result + (current.coachingSatisfaction || 0),
        0
      ) / pulseChecks.length
    ).toFixed(1)
  )
  const averageToolSatisfaction = Number.parseFloat(
    (
      pulseChecks.reduce(
        (result, current) => result + (current.resourceSatisfaction || 0),
        0
      ) / pulseChecks.length
    ).toFixed(1)
  )

  useEffect(() => {
    fetchClients().then((res) => {
      setClients(res.data.data)
    })
  }, [])

  useEffect(() => {
    const payload = {
      clientId: selectedClientId,
    }
    if (selectedClientId === 'all') {
      payload.clientId = filteredClients.map((client) => client._id).join(',')
    }
    if (startDate) {
      payload.startDate = new Date(startDate).toISOString()
    }
    if (endDate) {
      payload.endDate = new Date(endDate).toISOString()
    }
    if (!payload.clientId) {
      return
    }
    fetchPluseChecks(payload).then((res) => {
      setPulseChecks(res.data.data)
    })
  }, [selectedClientId, startDate, endDate, filteredClients])

  const handleSelectCoach = (e) => {
    setSelectedCoachId(e.target.value)
    setSelectedClientId('all')
  }

  const handleShowModal = (pulseCheck) => {
    const clientInfo = clientsMap[pulseCheck.clientId]
    modalRef.current.open(pulseCheck, clientInfo)
  }
  return (
    <>
      <div className="space-y-5">
        {/* filter */}
        <div className="bg-white shadow-sm rounded-md py-3 px-4 flex items-center space-x-1.5 text-sm">
          <MessageSquare className="size-3.5 translate-y-px mr-1" />
          <span className="mr-auto font-medium whitespace-nowrap">
            Survey Responses
          </span>

          <select
            value={selectedCoachId}
            onChange={handleSelectCoach}
            className="px-1 py-0.5 border border-gray-200 rounded w-30"
          >
            <option value="all">All Coaches</option>
            {coaches.map((coach) => {
              return (
                <option value={coach._id} key={coach._id}>
                  {coach.lastName}
                </option>
              )
            })}
          </select>
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="px-1 py-0.5 border border-gray-200 rounded w-40"
          >
            <option value="all">All Clients</option>
            {filteredClients.map((client) => {
              return (
                <option value={client._id} key={client._id}>
                  {client.firstName} {client.lastName}
                </option>
              )
            })}
          </select>
          <label className="text-xs text-stone-600" htmlFor="">
            From
          </label>
          <input
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-1 py-0.5 border border-gray-200 rounded"
            type="date"
          />
          <label className="text-xs text-stone-600" htmlFor="">
            To
          </label>
          <input
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-1 py-0.5 border border-gray-200 rounded"
            type="date"
          />
        </div>
        {/* aggregation */}
        <div className="flex space-x-4">
          <div className="rounded-md py-3 px-5 bg-white w-1/3 shadow-sm border-t-4 border-blue-500">
            <h3 className="uppercase text-xs font-medium">
              avg progress rating
            </h3>
            <span className="text-2xl font-semibold">
              {averageProgress || '--'}
            </span>
            <span className="text-sm text-stone-600">/10</span>
          </div>
          <div className="rounded-md py-3 px-5 bg-white w-1/3 shadow-sm border-t-4 border-green-500">
            <h3 className="uppercase text-xs font-medium">
              avg coaching satisfaction
            </h3>
            <span className="text-2xl font-semibold">
              {averageCoachingSatisfaction || '--'}
            </span>
            <span className="text-sm text-stone-600">/10</span>
          </div>
          <div className="rounded-md py-3 px-5 bg-white w-1/3 shadow-sm border-t-4 border-purple-500">
            <h3 className="uppercase text-xs font-medium">
              avg tool satisfaction
            </h3>
            <span className="text-2xl font-semibold">
              {averageToolSatisfaction || '--'}
            </span>
            <span className="text-sm text-stone-600">/10</span>
          </div>
        </div>
        {/* table */}
        <div className="rounded-md shadow-sm divide-y divide-gray-200 overflow-hidden">
          <div className="py-3 px-5">
            <h2 className="font-semibold">
              Detailed Responses ({pulseChecks.length})
            </h2>
            <p className="text-sm text-stone-500">
              Click any row to view full survey details.
            </p>
          </div>
          <table className="w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                  date/client
                </th>
                <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                  biggest win
                </th>
                <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                  key challenge
                </th>
                <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                  ratings
                </th>
                <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                  metrics
                </th>
                <th className="py-3 px-6 text-end text-stone-500 font-medium text-sm uppercase">
                  action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {pulseChecks.map((pulseCheck) => {
                return (
                  <tr
                    key={pulseCheck._id}
                    onClick={() => handleShowModal(pulseCheck)}
                    className="cursor-pointer hover:bg-blue-50"
                  >
                    <td className="py-3 px-6 text-start whitespace-nowrap">
                      <div className="flex flex-col text-xs">
                        <span className="font-semibold text-sm">
                          {clientsMap[pulseCheck.clientId].firstName}
                        </span>
                        <span className="font-semibold text-sm">
                          {clientsMap[pulseCheck.clientId].lastName}
                        </span>
                        <span className="text-stone-600">
                          {formateDate(pulseCheck.submissionDate)}
                        </span>
                        <span className="text-blue-600 text-xs">
                          {pulseCheck.weekIdentifier}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-start font-semibold whitespace-nowrap">
                      <span className="italic">"{pulseCheck.biggestWin}"</span>
                    </td>
                    <td className="py-3 px-6 text-start whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="text-red-500 italic">
                          "{pulseCheck.challenge}"
                        </span>
                        <span className="text-stone-500 text-sm">
                          Intensity: {pulseCheck.challengeIntensity}/5
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-start whitespace-nowrap text-xs">
                      <div className="w-14 flex justify-between items-center">
                        Prog:{' '}
                        <span className="font-semibold">
                          {pulseCheck.progressRating}
                        </span>
                      </div>
                      <div className="w-14 flex justify-between items-center">
                        Sat:{' '}
                        <span className="font-semibold">
                          {pulseCheck.coachingSatisfaction}
                        </span>
                      </div>
                      <div className="w-14 flex justify-between items-center">
                        Tools:{' '}
                        <span className="font-semibold">
                          {pulseCheck.resourceSatisfaction}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-start whitespace-nowrap text-xs">
                      <div className="flex flex-col text-stone-500">
                        <span>
                          Action Done?{' '}
                          {pulseCheck.didCompleteAction ? '✔' : '❌'}
                        </span>
                        <span>Calls: {pulseCheck.liveCallsAttended}</span>
                        <span>Posts: {pulseCheck.communityPosts}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-end whitespace-nowrap">
                      <Eye className="ml-auto text-stone-500 size-4" />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <Modal ref={modalRef} />
    </>
  )
}

const Modal = ({ ref }) => {
  const dialogRef = useRef()
  const [pulseCheck, setPulseCheck] = useState({})
  const [client, setClient] = useState({})
  useImperativeHandle(ref, () => {
    return {
      open(selectedPulseCheck, user) {
        setPulseCheck(selectedPulseCheck)
        setClient(user)
        dialogRef.current.showModal()
      },
      close() {
        dialogRef.current.close()
      },
    }
  })
  return createPortal(
    <dialog
      ref={dialogRef}
      closedby="any"
      className="top-[50%] start-[50%] translate-[-50%] rounded-lg inset-0 overflow-hidden"
    >
      <h2 className="flex items-center w-2xl px-6 py-5 border-b">
        <span className="font-semibold text-xl">
          Pulse Check: {client.firstName} {client.lastName} (
          {pulseCheck.weekIdentifier})
        </span>
        <X
          className="ml-auto cursor-pointer translate-y-px"
          onClick={() => ref.current.close()}
        />
      </h2>
      <div className="px-6 py-4 border-b">
        <div className="grid gap-x-4 gap-y-5 grid-cols-2 border-b pb-5">
          <div className="col-span-full bg-blue-50 rounded-md p-4 leading-none">
            <h3 className="mb-3.5 uppercase text-blue-700 font-semibold">
              primary goal progress
            </h3>
            <div className="flex justify-between items-center">
              <span className="text-stone-500">Rating (1-10):</span>
              <span className="font-bold text-blue-700 text-xl">
                {pulseCheck.progressRating}
              </span>
            </div>
          </div>
          <div className="border p-4 rounded-md">
            <h3 className="font-semibold uppercase">biggest win</h3>
            <p className="italic py-1.5">"{pulseCheck.biggestWin}"</p>
          </div>
          <div className="rounded-md bg-red-50 p-4 border border-red-100">
            <h3 className="font-semibold uppercase text-red-600">
              major challenge
            </h3>
            <p className="italic py-1.5">"{pulseCheck.challenge}"</p>
            <span className="text-sm text-red-600 ">
              Intensity: {pulseCheck.challengeIntensity}/5
            </span>
          </div>
        </div>

        <div className="py-4 border-b grid grid-cols-3 gap-4">
          <h3 className="col-span-full uppercase font-semibold">key metrics</h3>
          <div className="bg-gray-50 rounded-sm text-center p-2">
            <h4 className="text-gray-500 text-sm">Completed Action?</h4>
            {pulseCheck.didCompleteAction ? (
              <span>✔ Yes</span>
            ) : (
              <span>❌ No</span>
            )}
          </div>
          <div className="bg-gray-50 rounded-sm text-center p-2">
            <h4 className="text-gray-500 text-sm">Live Calls</h4>
            <span>{pulseCheck.liveCallsAttended}</span>
          </div>
          <div className="bg-gray-50 rounded-sm text-center p-2">
            <h4 className="text-gray-500 text-sm">Comm. Posts</h4>
            <span>{pulseCheck.communityPosts}</span>
          </div>
        </div>

        <div className="py-4 border-b">
          <h3 className="col-span-full uppercase font-semibold">
            satisfaction ratings
          </h3>
          <div className="flex justify-between items-center">
            <span className="text-gray-500 text-sm pt-1">
              Program Resources:
            </span>
            <span>{pulseCheck.resourceSatisfaction}/10</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500 text-sm pt-1">
              Coaching Support:
            </span>
            <span>{pulseCheck.coachingSatisfaction}/10</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500 text-sm pt-1">
              Ease of Engagement:
            </span>
            <span>{pulseCheck.engagementEase}/10</span>
          </div>
        </div>

        <div className="py-4 ">
          <h3 className="col-span-full uppercase font-semibold">
            additional comments
          </h3>
          <p className="text-gray-500 text-sm pt-1">
            {pulseCheck.additionalComments ||
              'No additional comments provided.'}
          </p>
        </div>
      </div>
      <form method="dialog" className="p-5 text-right block bg-stone-50">
        <button className="cursor-pointer py-1 px-4 rounded bg-gray-200">
          Close
        </button>
      </form>
    </dialog>,
    document.body
  )
}

export default Responses
