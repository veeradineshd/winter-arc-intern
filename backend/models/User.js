const mongoose = require('mongoose');
const { hashPassword, verifyPassword } = require('../utils/passwords');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      select: false,
      minlength: 8,
      maxlength: 128,
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'manager'],
      default: 'user',
    },
    passwordHash: {
      type: String,
      select: false,
    },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashModifiedPassword() {
  if (this.isModified('password')) {
    this.password = await hashPassword(this.password);
  }
});

userSchema.methods.verifyPassword = function verifyUserPassword(password) {
  return verifyPassword(password, this.password || this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
