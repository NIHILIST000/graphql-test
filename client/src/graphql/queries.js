import { gql } from '@apollo/client';

export const GET_USERS = gql`
  query GetUsers {
    users {
      id
      name
      age
      email
    }
  }
`;

export const ADD_USER = gql`
  mutation AddUser($name: String!, $age: Int!, $email: String) {
    addUser(name: $name, age: $age, email: $email) {
      id
      name
      age
      email
    }
  }
`;

export const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $name: String, $age: Int, $email: String) {
    updateUser(id: $id, name: $name, age: $age, email: $email) {
      id
      name
      age
      email
    }
  }
`;

export const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;

export const CLEAR_USERS = gql`
  mutation ClearUsers {
    clearUsers
  }
`;