import { useState, useEffect } from 'react'
import { fetchCoaches } from '../api/http'

const useCoaches = (initial = []) => {
  const [coaches, setCoaches] = useState(initial)

  useEffect(() => {
    fetchCoaches().then((res) => {
      setCoaches(res.data.data)
    })
  }, [])

  return coaches
}

export default useCoaches
