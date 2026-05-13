const { buildSchema } = require('graphql');

const schema = buildSchema(`
  type User {
    id:    ID!
    name:  String!
    email: String!
  }

  type AuthPayload {
    token:   String!
    user_id: String!
    success: Boolean!
    message: String!
  }

  type Booking {
    id:        ID!
    user_id:   String!
    resource:  String!
    date:      String!
    time_slot: String!
    status:    String!
  }

  type BookingResult {
    id:        ID
    resource:  String
    date:      String
    time_slot: String
    status:    String
    success:   Boolean!
    message:   String!
  }

  type Availability {
    resource: String!
    date:     String!
    slots:    [String!]!
  }

  type Notification {
    id:         ID!
    user_id:    String!
    type:       String!
    message:    String!
    read:       Boolean!
    created_at: String!
  }

  type Query {
    user(id: ID!):                           User
    users:                                   [User!]!
    booking(id: ID!):                        Booking
    bookings(user_id: ID!, status: String):  [Booking!]!
    availability(resource: String!, date: String!): Availability!
    notifications(user_id: ID!):             [Notification!]!
  }

  type Mutation {
    register(name: String!, email: String!, password: String!): User
    login(email: String!, password: String!):                   AuthPayload
    createBooking(user_id: ID!, resource: String!, date: String!, time_slot: String!): BookingResult
    cancelBooking(booking_id: ID!, user_id: ID!):               BookingResult
    markNotificationRead(notif_id: ID!):                        Notification
  }
`);

module.exports = schema;