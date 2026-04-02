import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { MongoServerError } from 'mongodb';
import { connect, disconnect } from './db-connection.js';
import * as userRepo from './repository/user.js';

const app = express();
app.use(express.json());

app.get('/users', async (_req, res) => {
  const users = await userRepo.getUsers();
  res.json(users);
});

app.get('/users/stats/by-country', async (_req, res) => {
  const stats = await userRepo.getUserCountByCountry();
  res.json(stats);
});

app.get('/users/:id', async (req, res) => {
  try {
    const user = await userRepo.getUserById(req.params.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch {
    res.status(400).json({ message: 'Invalid user id' });
  }
});

app.get('/users/:id/display-name', async (req, res) => {
  const name = await userRepo.getUserDisplayName(req.params.id);
  if (!name) {
    res.status(404).json({ message: 'User not found' });
    return;
  }
  res.json({ displayName: name });
});

app.post('/users', async (req, res) => {
  try {
    const user = await userRepo.createUser(req.body);
    res.status(201).json(user);
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      res.status(400).json({ message: error.message });
      return;
    }
    if (error instanceof MongoServerError && error.code === 11000) {
      res.status(409).json({ message: 'Email already exists' });
      return;
    }
    throw error;
  }
});

app.patch('/users/:id', async (req, res) => {
  try {
    await userRepo.updateUser(req.params.id, req.body);
    const updated = await userRepo.getUserById(req.params.id);
    if (!updated) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(updated);
  } catch {
    res.status(400).json({ message: 'Invalid user id' });
  }
});

app.delete('/users/:id', async (req, res) => {
  try {
    const result = await userRepo.getUserById(req.params.id);
    if (!result) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    await userRepo.deleteUser(req.params.id);
    res.status(204).send();
  } catch {
    res.status(400).json({ message: 'Invalid user id' });
  }
});

const bootstrap = async () => {
  await connect();
  app.listen(8000, () => console.log('Server started on port 8000'));
};

process.on('SIGTERM', async () => {
  await disconnect();
  process.exit(0);
});

bootstrap();
