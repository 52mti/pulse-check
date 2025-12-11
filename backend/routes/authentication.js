import express from 'express'
import db from '../db.js'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'
import { ObjectId } from 'mongodb'

const router = express.Router()

const assignSignature = (payload) => {
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '1d',
  })
  return token
}

export const checkTokenValid = async (req, res, next) => {
  const token = req.headers.authorization
  // check if token exist
  if (!token) {
    res.status(403).json('lack of token in headers')
    return
  }

  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    // check if token is valid
    if (err) {
      res.status(403).json('invalid token')
      return
    }

    const user = await db.collection('users').findOne({
      _id: new ObjectId(decoded._id),
    })

    // check if user still exists
    if (!user) {
      res.status(403).json('invalid token')
      return
    }

    // check if user logged in again
    if (
      user.lastLoginTime &&
      new Date(user.lastLoginTime).getTime() / 1000 > decoded.iat
    ) {
      res.status(403).json('invalid token')
      return
    }

    // check if pasword was changed after token was issued
    if (
      user.passwordUpdateTime &&
      new Date(user.passwordUpdateTime).getTime() / 1000 > decoded.iat
    ) {
      res.status(403).json('invalid token')
      return
    }

    next()
  })
}

router.post('/signup', async (req, res) => {
  const payload = req.body
  bcrypt.genSalt(12, (err, salt) => {
    bcrypt.hash(payload.password, salt, (err, hash) => {
      db.collection('users')
        .insertOne({
          email: payload.email.toLowerCase(),
          password: hash,
        })
        .then((doc) => {
          console.log(doc)
          const token = assignSignature({ _id: doc.insertedId })
          res.status(200).json(token)
        })
        .catch((err) => {
          res.status(500).json(err)
        })
    })
  })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    res
      .status(400)
      .json({ message: 'failed', data: 'lack of email or pasword' })
    return
  }
  const user = await db.collection('users').findOne({ email: req.body.email })

  if (!user) {
    res.status(400).json('wrong email or password')
    return
  }

  const passwordIsCorrect = await bcrypt.compare(
    req.body.password,
    user.password
  )

  if (!passwordIsCorrect) {
    res.status(400).json('wrong email or password')
    return
  }

  const token = assignSignature({ _id: user._id })
  res.status(200).json(token)
})

export default router