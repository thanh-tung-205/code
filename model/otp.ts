// model/otp.ts
import mongoose from 'mongoose'

const OtpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    unique: true // This creates an index, so remove the separate index declaration
  },
  otp: {
    type: String,
    required: true
  },
  expires: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 } // MongoDB will auto-delete when expired
  }
}, {
  timestamps: true,
  collection: 'otps'
})

// Remove this line to fix the duplicate index warning:
// OtpSchema.index({ email: 1 }, { unique: true })

const Otp = mongoose.models.Otp || mongoose.model('Otp', OtpSchema)

export default Otp