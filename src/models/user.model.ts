import mongoose, { InferSchemaType, Schema } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, default: 'user' },
    age: { type: Number },
    country: { type: String },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  },
);

export type IUser = InferSchemaType<typeof userSchema>;

userSchema.pre('save', function () {
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase();
  }
});

userSchema.post('save', function (doc) {
  console.log(`User ${doc.email} was saved`);
});

userSchema.methods.isAdmin = function () {
  return this.role === 'admin';
};

userSchema.statics.findByEmail = function (email: string) {
  return this.findOne({ email });
};

userSchema.virtual('displayName').get(function () {
  return `${this.name} (${this.role})`;
});

const User = mongoose.model('User', userSchema);

export default User;
