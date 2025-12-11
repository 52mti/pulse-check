/* eslint-disable no-undef */
db.createCollection('coaches', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['lastName', 'email'],
      properties: {
        firstName: {
          bsonType: 'string',
        },
        lastName: {
          bsonType: 'string',
        },
        email: {
          bsonType: 'string',
        },
      },
    },
  },
})
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'password'],
      properties: {
        email: {
          bsonType: 'string',
        },
        password: {
          bsonType: 'string',
        },
      },
    },
  },
})
db.createCollection('clients', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['firstName', 'lastName', 'email', 'coachId', 'startDate'],
      properties: {
        firstName: {
          bsonType: 'string',
        },
        lastName: {
          bsonType: 'string',
        },
        email: {
          bsonType: 'string',
        },
        coachId: {
          bsonType: 'objectId',
          description: 'foreign id to derive assigned coach',
        },
        startDate: {
          bsonType: 'date',
          description: 'start date of traction',
        },
        endDate: {
          bsonType: 'date',
          description: 'end date of traction',
        },
      },
    },
  },
})
db.createCollection('pulseChecks', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['clientId', 'submissionDate', 'weekIdentifier'],
      properties: {
        clientId: {
          bsonType: 'objectId',
          description: 'foreign id to derive assigned coach',
        },
        weekIdentifier: {
          bsonType: 'string',
        },
        submissionDate: {
          bsonType: 'date',
        },
        biggestWin: {
          bsonType: 'string',
          description: 'What was your biggest win or breakthrough last week?',
        },
        progressRating: {
          bsonType: 'int',
          description: 'How would you rate your progress...? (1-10)',
        },
        resourceSatisfaction: {
          bsonType: 'int',
          description:
            "How satisfied were you with the program's resources...? (1-10)",
        },
        engagementEase: {
          bsonType: 'int',
          description: 'How easy was it to engage...? (1-10)',
        },
        coachingSatisfaction: {
          bsonType: 'int',
          description: 'How satisfied were you with the coaching...? (1-10)',
        },
        challenge: {
          bsonType: 'string',
          description: "What's the #1 challenge or question...?",
        },
        challengeIntensity: {
          bsonType: 'int',
          description: 'Rate the intensity of the challenge... (1-5)',
        },
        didCompleteAction: {
          bsonType: 'bool',
          description: 'Did you complete the #1 action...?',
        },
        liveCallsAttended: {
          bsonType: 'int',
          description: 'How many live calls did you attend?',
        },
        communityPosts: {
          bsonType: 'int',
          description: 'Roughly how many times did you post or comment?',
        },
        additionalComments: {
          bsonType: 'string',
          description: "Anything else you'd like us to know?",
        },
      },
    },
  },
})
