/** Schema for user. */
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Please add a username'],
        unique: true,
        trim: true,
        maxlength: [30, 'Username cannot be more than 30 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        trim: true,
        // Regex for validation
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please use a valid email address'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 6,
        // Don't send password hash by default
        select: false,
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'inactive'],
        default: 'user',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});


// Mongoose Pre-Save Hook (Middleware): Hash the password before saving
UserSchema.pre('save', async function (next) {
    // Don't run unless new/modified password
    if (!this.isModified('password')) {
        return next();
    }

    // Hash password with cost of 10
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Compares a candidate password with the stored hashed password
UserSchema.methods.matchPassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Generates JWT
UserSchema.methods.getSignedJwtToken = function () {
    return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || '30d'
    });
};


const User = mongoose.model('User', UserSchema);

export default User;