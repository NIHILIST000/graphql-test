const { ApolloServer, gql } = require('apollo-server');

let usersDB = [];

const generateId = () => usersDB.length ? String(Math.max(...usersDB.map(u => parseInt(u.id))) + 1) : '1';

const typeDefs = gql`
  type User {
    id: ID!
    name: String!
    age: Int!
    email: String
  }

  type Query {
    users: [User]
  }

  type Mutation {
    addUser(name: String!, age: Int!, email: String): User
    updateUser(id: ID!, name: String, age: Int, email: String): User
    deleteUser(id: ID!): Boolean
    clearUsers: Boolean
  }
`;

const resolvers = {
    Query: {
        users: () => usersDB,
    },
    Mutation: {
        addUser: (_, { name, age, email }) => {
            const newUser = { id: generateId(), name, age, email };
            usersDB.push(newUser);
            return newUser;
        },
        updateUser: (_, { id, ...updates }) => {
            const userIndex = usersDB.findIndex(u => u.id === id);
            if (userIndex === -1) throw new Error('User not found');
            usersDB[userIndex] = { ...usersDB[userIndex], ...updates };
            return usersDB[userIndex];
        },
        deleteUser: (_, { id }) => {
            const initialLength = usersDB.length;
            usersDB = usersDB.filter(u => u.id !== id);
            return usersDB.length < initialLength;
        },
        clearUsers: () => {
            usersDB = [];
            return true;
        },
    },
};

const server = new ApolloServer({ typeDefs, resolvers });
server.listen({ port: 4001 }).then(({ url }) => {
    console.log(`Server start ${url}`);
});