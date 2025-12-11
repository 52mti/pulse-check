import { useState, useEffect, useRef, useCallback } from 'react'
import { Funnel, UserPlus, Calendar, Save, X } from 'lucide-react'
import {
  fetchClients,
  addClient,
  updateClient,
} from '../api/http'
import { formateDate } from '../utils/date'
import useCoaches from '../hooks/useCoaches'

const Admin = () => {
  const startDateRef = useRef()
  const endDateRef = useRef()
  const assignedCoachRef = useRef()

  const [clients, setClients] = useState([])
  const coaches = useCoaches()
  const [selectedCoachId, setSelectedCoachId] = useState('all')
  const [edittingClientId, setEdittingClientId] = useState('')

  const updateClientsData = useCallback(() => {
    const payload =
      selectedCoachId === 'all' ? {} : { coachId: selectedCoachId }
    fetchClients(payload).then((res) => {
      setClients(res.data.data)
    })
  }, [selectedCoachId])

  useEffect(() => {
    updateClientsData()
  }, [updateClientsData])

  const handleCreateClient = (e) => {
    e.preventDefault()
    const formData = Object.fromEntries(new FormData(e.target))

    addClient({
      ...formData,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: formData.endDate && new Date(formData.endDate).toISOString(),
    }).then(() => {
      e.target.reset()
      updateClientsData()
    })
  }

  const handleSelectCoach = (e) => {
    setSelectedCoachId(e.target.value)
  }

  const handleClickEdit = (client) => {
    setEdittingClientId(client._id)
  }

  const handleSaveEdit = (client) => {
    const updatedClient = {
      ...client,
      coachId: assignedCoachRef.current.value,
      startDate: new Date(startDateRef.current.value),
      endDate: new Date(endDateRef.current.value),
    }
    delete updatedClient._id
    updateClient(updatedClient).then(() => {
      setEdittingClientId('')
      updateClientsData()
    })
  }

  const handleCancleEdit = () => {
    setEdittingClientId('')
  }

  return (
    <div>
      <form
        onSubmit={handleCreateClient}
        className="rounded-xl bg-white py-4 px-4 shadow-sm overflow-hidden"
      >
        <h2 className="flex items-center space-x-1 mb-2 pl-px">
          <UserPlus className="size-4" />
          <span className="font-semibold">Add New Client</span>
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <input
            className="px-2 py-1 border border-gray-200 rounded"
            type="text"
            name="firstName"
            placeholder="First Name"
          />
          <input
            className="px-2 py-1 border border-gray-200 rounded"
            type="text"
            name="lastName"
            placeholder="Last Name"
          />
          <input
            className="px-2 py-1 border border-gray-200 rounded"
            type="email"
            autoComplete="on"
            name="email"
            placeholder="Email"
          />
          <select
            className="px-1 py-1 border border-gray-200 rounded"
            name="coachId"
            id=""
            defaultValue="default"
          >
            <option value="default" disabled hidden>
              Assign Coache...
            </option>
            {coaches.map((coach) => {
              return (
                <option key={coach._id} value={coach._id}>
                  {coach.lastName}
                </option>
              )
            })}
          </select>
          <div className="flex flex-col space-y-1">
            <label className="text-xs ml-px">Start Date</label>
            <input
              className="px-2 py-1 border border-gray-200 rounded"
              type="date"
              name="startDate"
              id=""
            />
          </div>
          <div className="flex flex-col space-y-1">
            <label className="text-xs ml-px">End Date (Optional)</label>
            <input
              className="px-2 py-1 border border-gray-200 rounded"
              type="date"
              name="endDate"
              id=""
            />
          </div>
          <button
            type="submit"
            className="px-1 py-1 border border-gray-200 rounded col-span-full bg-blue-600 cursor-pointer text-white"
          >
            Add Client
          </button>
        </div>
      </form>
      <div className="rounded-xl mt-5 shadow-sm divide-y divide-gray-200 overflow-hidden">
        <div className="flex items-center py-3 px-6">
          <span className="mr-auto font-semibold">Current Client Roster</span>
          <Funnel className="size-4 mr-2" />
          <select
            className="text-sm font-medium cursor-pointer focus:outline-none border border-gray-300 p-1 rounded"
            defaultValue="all"
            onChange={handleSelectCoach}
          >
            <option value="all">All Coaches</option>
            {coaches.map((coach) => {
              return (
                <option key={coach._id} value={coach._id}>
                  {coach.lastName}
                </option>
              )
            })}
          </select>
        </div>
        <table className="w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                client
              </th>
              <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                assigned coach
              </th>
              <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                dates(start/end)
              </th>
              <th className="py-3 px-6 text-start text-stone-500 font-medium text-sm uppercase">
                status
              </th>
              <th className="py-3 px-6 text-end text-stone-500 font-medium text-sm uppercase">
                actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {clients.map((client) => {
              const isEditting = edittingClientId === client._id
              const isOffboard =
                new Date(client.endDate) < new Date() && client.endDate
              return (
                <tr key={client._id} className={`${isEditting ? 'bg-blue-50' : ''} h-20`}>
                  <td className="py-3 px-6 text-start whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="font-semibold">
                        {client.firstName} {client.lastName}
                      </span>
                      <span className="text-stone-600 text-sm">
                        {client.email}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-6 text-start whitespace-nowrap">
                    {isEditting ? (
                      <select
                        ref={assignedCoachRef}
                        className="text-sm w-36 cursor-pointer focus:outline-none border border-gray-300 p-1 rounded"
                        defaultValue={client.coachId}
                      >
                        {coaches.map((coach) => {
                          return (
                            <option key={coach._id} value={coach._id}>
                              {coach.lastName}
                            </option>
                          )
                        })}
                      </select>
                    ) : (
                      <span>
                        Coach{' '}
                        {
                          coaches.find((coach) => coach._id === client.coachId)
                            ?.lastName
                        }
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-xs text-start whitespace-nowrap">
                    {isEditting ? (
                      <div className="w-40 space-y-1">
                        <div className="flex items-center justify-between">
                          Start:{' '}
                          <input
                            ref={startDateRef}
                            className="px-2 py-1 border border-gray-300 rounded"
                            defaultValue={formateDate(client.startDate)}
                            type="date"
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          End:{' '}
                          <input
                            ref={endDateRef}
                            className="px-2 py-1 border border-gray-300 rounded"
                            defaultValue={formateDate(client.endDate)}
                            type="date"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="w-28 space-y-1">
                        <div className="flex items-center font-normal">
                          <Calendar className="size-3.5" />
                          <span className="flex mx-1 w-full">
                            Start:{' '}
                            <span className="ml-auto">
                              {formateDate(client.startDate)}
                            </span>
                          </span>
                        </div>
                        {client.endDate && (
                          <div
                            className={`flex items-center font-normal text-red-500`}
                          >
                            <Calendar className={`size-3.5`} />
                            <span className="flex mx-1 w-full">
                              End:{' '}
                              <span className="ml-auto">
                                {formateDate(client.endDate)}
                              </span>
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-6 text-start whitespace-nowrap">
                    {isOffboard ? (
                      <span className="rounded-full py-1 px-3 bg-stone-200 text-stone-900 inline-flex items-center font-semibold text-xs leading-none">
                        offboard
                      </span>
                    ) : (
                      <span className="rounded-full py-1 px-3 bg-green-200 text-green-900 inline-flex items-center font-semibold text-xs leading-none">
                        active
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-end whitespace-nowrap">
                    {isEditting ? (
                      <div className="flex items-center">
                        <Save
                          onClick={() => handleSaveEdit(client)}
                          className="ml-auto text-green-500 size-5 cursor-pointer"
                        />
                        <X
                          onClick={() => handleCancleEdit()}
                          className="ml-2 text-red-500 size-5 cursor-pointer"
                        />
                      </div>
                    ) : (
                      <button
                        onClick={() => handleClickEdit(client)}
                        className="cursor-pointer text-blue-600 font-semibold text-sm"
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default Admin
