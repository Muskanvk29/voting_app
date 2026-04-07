const mongoose = require('mongoose');
const bcrypt = require('bcrypt'); // For password hashing (optional, but recommended)

// Define the schema for the User model
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  }, 
  age: { 
    type: Number,
  },
  email: {
    type: String,
    required: true,
  },
  mobile: {
    type: String,
  },
  address: {
    type: String,
    required: true,
  },
  
  aadharCardNumber: {
    type: Number,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'voter'],
    default: 'voter',
  },
  isVoted: {
    type: Boolean,
    default: false,
  },
});

// pre is a middleware function triggers when we perform save operation.
userSchema.pre('save', async function () {
  const user = this;

  //hash password only if it is new or modified
  if (!user.isModified('password')) return ; // if password is not modified, skip hashing and proceed to save{
  try {
    //hash password generation
    const salt = await bcrypt.genSalt(10);

    //hash password
    const hashedPassword = await bcrypt.hash(user.password, salt);
    user.password = hashedPassword; // replace plain password with hashed password
     
  }
     catch (err) {
      throw(err); // pass any error to the next middleware

    }});

  userSchema.methods.comparePassword = async function (candidatePassword) {
    try {
      //use bcrypt to compare the provided password with the stored hashed password
      const isMatch = await bcrypt.compare(candidatePassword, this.password);
      return isMatch; // return true if passwords match, false otherwise

    }catch (err) {
      throw err; // Handle error as needed
    }};

const User = mongoose.model('User', userSchema);
module.exports = User;