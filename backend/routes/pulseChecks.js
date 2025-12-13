import express from 'express'
import { ObjectId } from 'mongodb'
import db from '../bd.js'
import {
  getDateRangeOfWeek,
  getWeekNumber,
  getFridaysInMonth,
} from '../utils/date.js'

const pulseCheckRouter = express.Router()

// todo: pagination
pulseCheckRouter.get('/', async (req, res) => {
  const filter = {}
  const { query } = req
  if (!query.clientId) {
    res.status(200).json({
      message: 'success',
      data: [],
    })
    return
  }

  filter.clientId = {
    $in: query.clientId.split(',').map((clientId) => new ObjectId(clientId)),
  }

  if (query.startDate) {
    filter.submissionDate ||= {}
    filter.submissionDate.$gte = new Date(query.startDate)
  }
  if (query.endDate) {
    filter.submissionDate ||= {}
    filter.submissionDate.$lte = new Date(query.endDate)
  }

  const findResult = db.collection('pulseChecks').find(filter)
  const survey = []
  for await (const doc of findResult) {
    survey.push(doc)
  }
  res.status(200).json({
    message: 'success',
    data: survey,
  })
})

pulseCheckRouter.get('/weekly/:weekOfYear', async (req, res) => {
  const { weekOfYear } = req.params
  const { coachId } = req.query
  const [year, week] = weekOfYear
    .split('-')
    .map((text) => Number.parseInt(text))
  const { startDate, endDate } = getDateRangeOfWeek(week, year)

  const clientList = await db
    .collection('clients')
    .find({
      coachId: new ObjectId(coachId),
      $or: [
        {
          startDate: { $lte: startDate },
          endDate: { $exists: true, $gte: endDate },
        },
        { startDate: { $lte: startDate }, endDate: { $exists: false } },
      ],
    })
    .toArray()

  const pulseChecks =
    (await db
      .collection('pulseChecks')
      .find({
        clientId: { $in: clientList.map((client) => client._id) },
        weekIdentifier: `${year}-W${week}`,
      })
      .toArray()) || []

  const data = clientList.map((client) => {
    return {
      firstName: client.firstName,
      lastName: client.lastName,
      email: client.email,
      finished: pulseChecks.some((pulseCheck) =>
        pulseCheck.clientId.equals(client._id)
      ),
    }
  })
  res.status(200).json(data)
})

pulseCheckRouter.get('/stats/:month', async (req, res) => {
  const monthStart = new Date(req.params.month)
  const monthEnd = new Date(
    monthStart.getFullYear(),
    monthStart.getMonth() + 1,
    0
  )
  const data = {}

  const clients = db.collection('clients').find({
    $or: [
      {
        startDate: { $lte: new Date(monthStart) },
        endDate: { $exists: false },
      },
      {
        startDate: { $lte: new Date(monthStart) },
        endDate: { $gt: new Date(monthStart) },
      },
    ],
  })
  const pulseChecks = db.collection('pulseChecks').find({
    submissionDate: {
      $gte: new Date(monthStart),
      $lte: new Date(monthEnd),
    },
  })

  const clientIdMapCoach = {}
  const clientMap = {}
  for await (const doc of clients) {
    const coach = await db.collection('coaches').findOne({ _id: doc.coachId })
    clientMap[doc._id] = true
    const coachName = coach.lastName
    data[coachName] ||= { activeClients: 0, completions: 0 }
    data[coachName].activeClients += 1
    clientIdMapCoach[doc._id] = coachName
  }

  for await (const doc of pulseChecks) {
    if (clientMap[doc.clientId]) {
      const coachName = clientIdMapCoach[doc.clientId]
      data[coachName].completions += 1
    }
  }
  const result = Object.keys(data).map((coachname) => {
    return {
      coach: coachname,
      activeClients: data[coachname].activeClients,
      completions: data[coachname].completions || 0,
      expected: data[coachname].activeClients * 4,
    }
  })

  res.status(200).json(result)
})

pulseCheckRouter.get('/metrics/:coachId', async (req, res) => {
  const coachId = req.params.coachId
  const [year, month] = req.query.month
    .split('-')
    .map((i) => Number.parseInt(i))

  let monthlyCompleted = 0
  let monthlyExpected = 0

  const fridaysInMonth = getFridaysInMonth(year, month - 1)
  const assignedClients = await db
    .collection('clients')
    .find({ coachId: new ObjectId(coachId) })
    .toArray()
  const pulseChecks = await db
    .collection('pulseChecks')
    .find({
      clientId: { $in: assignedClients.map((client) => client._id) },
    })
    .toArray()
  const checkMap = new Map()
  pulseChecks.forEach((pulseCheck) => {
    checkMap.set(`${pulseCheck.clientId}_${pulseCheck.weekIdentifier}`, true)
  })

  assignedClients.forEach((assignedClient) => {
    let activeWeek = 0
    fridaysInMonth.forEach((friday) => {
      if (assignedClient.startDate < friday) {
        const { year, week } = getWeekNumber(friday)
        const checkMapKey = `${assignedClient._id}_${year}-W${week}`
        if (!assignedClient.endDate) {
          activeWeek++
          monthlyCompleted += checkMap.get(checkMapKey) ? 1 : 0
        }
        if (assignedClient.endDate > friday) {
          activeWeek++
          monthlyCompleted += checkMap.get(checkMapKey) ? 1 : 0
        }
      }
    })
    monthlyExpected += activeWeek
  })
  const allTimeCompleted = pulseChecks.length
  const allTimeExpected = assignedClients.length * 12
  res.status(200).json({ monthlyExpected, monthlyCompleted, allTimeExpected, allTimeCompleted })
})

export default pulseCheckRouter
