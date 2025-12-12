import express from 'express'
import db from '../bd.js'

const coachRouter = express.Router()

coachRouter.get('/', async (req, res) => {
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

export default coachRouter
