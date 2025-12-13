import express from 'express'
import { createHmac } from 'node:crypto'
import { getWeekNumber } from '../utils/date.js'
import db from '../bd.js'

const webhookRouter = express.Router()

// --- webhook for typeform ---
const verifySignature = function (receivedSignature, payload) {
  const hash = createHmac('sha256', process.env.TYPEFORM_WEBHOOK_SECRET)
    .update(payload)
    .digest('base64')
  return receivedSignature === `sha256=${hash}`
}
webhookRouter.post('/pulse-check', async (req, res, next) => {
  const signature = req.headers['typeform-signature']
  const isValid = verifySignature(signature, req.rawBody.toString())
  if (!isValid) {
    res.status(403).json({
      code: 'AUTHENTICATION_FAILED',
      description: 'Authentication failed',
    })
    return
  }
  const pulseCheck = {}

  // --- derive submission date ---
  pulseCheck.submissionDate = new Date(req.body.form_response.submitted_at)

  // --- derive week identifier ---
  const { year, week } = getWeekNumber(pulseCheck.submissionDate)
  pulseCheck.weekIdentifier = `${year}-W${week}`

  // --- derive form answer ---
  const answers = req.body.form_response?.answers || []
  const refMap = [
    'biggestWin',
    'progressRating',
    'resourceSatisfaction',
    'engagementEase',
    'coachingSatisfaction',
    'challenge',
    'challengeIntensity',
    'didCompleteAction',
    'liveCallsAttended',
    'communityPosts',
    'additionalComments',
  ].reduce((result, current) => {
    result.set(current, true)
    return result
  }, new Map())
  answers.forEach((answer) => {
    const ref = answer.field.ref
    const answerValue = answer[answer.type]
    if (refMap.get(ref)) {
      pulseCheck[ref] = answerValue
    }
  })

  // --- derive client id ---
  const email = answers.find((answer) => answer.field.ref === 'email').email
  db.collection('clients')
    .findOne({ email })
    .then((res) => {
      if (!res) {
        throw new Error('No user mathes the email address')
      }
      pulseCheck.clientId = res?._id
    })
    .then(() => {
      return db.collection('pulseChecks').insertOne(pulseCheck)
    })
    .then(() => {
      res.status(200).json({
        message: 'success',
        data: pulseCheck,
      })
    })
    .catch(next)
})

export default webhookRouter
