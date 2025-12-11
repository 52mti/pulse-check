import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import db from './bd.js'
import { ObjectId } from 'mongodb'
import { getDateRangeOfWeek } from './utils/date.js'

import cors from 'cors'

const app = express()

app.use(cors())
app.use(express.static('images'))
app.use(morgan('dev'))
app.use(express.json())

app.get('/coaches', async (req, res) => {
  const findResult = db.collection('coaches').find()
  const coaches = []
  for await (const doc of findResult) {
    coaches.push(doc)
  }
  res.status(200).json({
    message: 'success',
    data: coaches,
  })
})

app.get('/clients', async (req, res) => {
  const coachId = new ObjectId(req.query.coachId)
  const findResult = db
    .collection('clients')
    .find(req.query.coachId ? { coachId } : {})
  const clients = []
  for await (const doc of findResult) {
    clients.push(doc)
  }
  res.status(200).json({ message: 'success', data: clients })
})

app.post('/clients', async (req, res) => {
  const payload = {
    ...req.body,
    coachId: new ObjectId(req.body.coachId),
    startDate: new Date(req.body.startDate),
    endDate: req.body.endDate ? new Date(req.body.endDate) : undefined,
  }
  const result = await db.collection('clients').insertOne(payload)
  if (result.acknowledged) {
    res.status(200).json({
      message: 'success',
      data: result.insertedId,
    })
  } else {
    res.status(500).json({
      message: 'failed',
      data: null,
    })
  }
})

app.put('/clients', async (req, res) => {
  const payload = {
    ...req.body,
    coachId: new ObjectId(req.body.coachId),
    startDate: new Date(req.body.startDate),
    endDate: new Date(req.body.endDate),
  }
  if (!req.body.endDate) {
    delete payload.endDate
  }
  const result = await db
    .collection('clients')
    .replaceOne({ email: payload.email }, payload)

  if (result.acknowledged) {
    res.status(200).json({
      message: 'success',
    })
  } else {
    res.status(500).json({
      message: 'failed',
      data: null,
    })
  }
})

// todo: pagination
app.get('/pulse-checks', async (req, res) => {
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

app.get('/pulse-checks/weekly/:weekOfYear', async (req, res) => {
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

app.get('/pulse-checks/stats/:month', async (req, res) => {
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

app.get('/pulse-checks/:coachId', async (req, res) => {
  console.log(req.params)

  res.status(200).json()
})

app.post(
  '/hook',
  // cors({
  //   origin: 'https://www.typeform.com',
  //   optionsSuccessStatus: 200
  // }),
  async (req, res) => {
    res.status(200).json({
      message: 'success',
    })
  }
)

// 404
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    return next()
  }
  res.status(404).json({ message: '404 - Not Found' })
})

app.listen(3000, 'localhost', () => {
  console.log('server is running')
})
