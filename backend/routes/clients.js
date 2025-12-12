import express from 'express'
import db from '../bd.js'
import { ObjectId } from 'mongodb'

const clientRouter = express.Router()

clientRouter.get('/', async (req, res) => {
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

clientRouter.post('/', async (req, res) => {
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

clientRouter.put('/', async (req, res) => {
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

export default clientRouter