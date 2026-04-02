import User from '../models/user.model.js';

export const createUser = async (data: {
  name: string;
  email: string;
  role?: string;
  age?: number;
  country?: string;
}) => {
  return User.create(data);
};

export const getUsers = async () => {
  return User.find().lean();
};

export const getUserById = async (id: string) => {
  return User.findById(id);
};

export const getUserByEmail = async (email: string) => {
  return User.findOne({ email });
};

export const updateUser = async (
  id: string,
  data: Partial<{ name: string; email: string; role: string; age: number; country: string }>,
) => {
  await User.updateOne({ _id: id }, { $set: data });
};

export const deleteUser = async (id: string) => {
  await User.deleteOne({ _id: id });
};

export const getUserDisplayName = async (id: string) => {
  const user = await User.findById(id);
  if (!user) return null;
  return user.get('displayName') as string;
};

export const getUserCountByCountry = async () => {
  return User.aggregate([
    { $match: { age: { $gte: 18 } } },
    { $group: { _id: '$country', total: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
};
