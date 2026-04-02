import 'dotenv/config';
import { connect, disconnect } from './db-connection.js';
import User from './models/user.model.js';

const users = [
  { name: 'Alice', email: 'alice@example.com', age: 25, country: 'US' },
  { name: 'Bob', email: 'bob@example.com', age: 17, country: 'UK' },
  { name: 'Carol', email: 'carol@example.com', age: 30, country: 'US' },
];

const seed = async () => {
  try {
    await connect();

    for (const data of users) {
      await User.create(data);
    }
    console.log('Seed completed');
  } finally {
    await disconnect();
  }
};

seed();
