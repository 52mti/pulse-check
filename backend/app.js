import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import cors from 'cors'
import path from 'node:path'

import clientRouter from './routes/clients.js'
import coachRouter from './routes/coaches.js'
import pulseCheckRouter from './routes/pulseChecks.js'

const __dirname = path.resolve()
const app = express()

app.use(cors())
app.use(express.static('dist'))
app.use(morgan('dev'))
app.use(express.json())

// --- client side route ---
const clientRoutes = ['/', '/leaderboard', '/responses', '/admin']
clientRoutes.forEach((route) => {
  app.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'))
  })
})

// --- api router ---
app.use('/clients', clientRouter)
app.use('/coaches', coachRouter)
app.use('/pulse-checks', pulseCheckRouter)

// --- webhook for typeform ---
app.post(
  '/hook/pulse-check',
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
  // todo: redirect to 404
  res.sendFile(path.join(__dirname, 'views', '404.html'))
})

const port = process.env.PORT || 8080
app.listen(port, () => {
  console.log(`server is running on ${port}`)
})
