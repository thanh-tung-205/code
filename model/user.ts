import mongoose, { Document, Schema } from 'mongoose'

export interface IUser extends Document {
  _id: string
  username: string
  fullName?: string
  email: string
  password?: string  // Optional for OAuth users
  phone?: string
  avatar?: string
  role: 'admin' | 'product-lead' | 'content-lead' | 'customer'
  status: number // 0: disabled, 1: active
  provider: 'credentials' | 'google'   // 👈 chỉ còn credentials & google
  googleId?: string
  hasPassword?: boolean
  address: Array<{
    fullName: string
    phone: string
    province: string
    district: string
    ward: string
    street: string
    isDefault: boolean
  }>
  createdAt: Date
  updatedAt: Date
}

const AddressSchema = new Schema({
  fullName: { type: String, default: "", trim: true },
  phone: { type: String, default: "", trim: true },
  province: { type: String, default: "", trim: true },
  district: { type: String, default: "", trim: true },
  ward: { type: String, default: "", trim: true },
  street: { type: String, default: "", trim: true },
  isDefault: { type: Boolean, default: false }
}, {
  _id: true,
  timestamps: false
})

const userSchema = new Schema<IUser>({
  username: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  fullName: {
    type: String,
    trim: true,
    default: "",
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email không hợp lệ']
  },
  password: {
    type: String,
    default: null,
  },
  phone: {
    type: String,
    default: null,
    trim: true,
    validate: {
      validator: function(v: string) {
        return !v || /^[0-9+\-\s()]*$/.test(v)
      },
      message: 'Số điện thoại không hợp lệ'
    }
  },
  avatar: {
    type: String,
    default: ""
  },
  role: {
    type: String,
    enum: ['admin', 'product-lead', 'content-lead', 'customer'],
    default: 'customer'
  },
  status: {
    type: Number,
    enum: [0, 1], // 0: disabled, 1: active
    default: 1
  },
  provider: {
    type: String,
    enum: ['credentials', 'google'],   // 👈 bỏ facebook
    default: 'credentials'
  },
  googleId: {
    type: String,
    default: undefined   // 👈 không để null để tránh lỗi index
  },
  hasPassword: {
    type: Boolean,
    default: function(this: IUser) {
      return this.provider === 'credentials'
    }
  },
  address: {
    type: [AddressSchema],
    default: []
  }
}, {
  timestamps: true,
  collection: 'users',
  versionKey: false
})

// ✅ Password validation middleware
userSchema.pre('validate', function(next) {
  if (this.provider === 'credentials' && (!this.password || this.password.length < 6)) {
    this.invalidate('password', 'Password bắt buộc và phải có ít nhất 6 ký tự cho user đăng nhập bằng credentials')
  }
  next()
})

// ✅ Đảm bảo chỉ có 1 địa chỉ mặc định
userSchema.pre('save', function(next) {
  if (this.isModified('address') && this.address && this.address.length > 0) {
    const defaultAddresses = this.address.filter(addr => addr.isDefault)
    if (defaultAddresses.length > 1) {
      let foundFirst = false
      this.address.forEach(addr => {
        if (addr.isDefault && !foundFirst) {
          foundFirst = true
        } else if (addr.isDefault) {
          addr.isDefault = false
        }
      })
    } else if (defaultAddresses.length === 0 && this.address.length === 1) {
      this.address[0].isDefault = true
    }
  }
  next()
})

// ✅ Handle unique username cho OAuth users
userSchema.pre('save', async function(next) {
  if (this.isNew && this.provider !== 'credentials') {
    let username = this.username
    let counter = 1
    while (await mongoose.models.User?.findOne({ username, _id: { $ne: this._id } })) {
      username = `${this.username}${counter}`
      counter++
    }
    this.username = username
  }
  next()
})

// ✅ INDEXES
userSchema.index({ email: 1 }, { unique: true })
userSchema.index({ username: 1 }, { unique: true })
userSchema.index({ googleId: 1 }, { sparse: true, unique: true })  // 👈 chỉ giữ googleId
userSchema.index({ provider: 1 })
userSchema.index({ createdAt: -1 })
userSchema.index({ status: 1 })
userSchema.index({ role: 1 })

// Method to safely return user data without password
userSchema.methods.toSafeObject = function() {
  const userObject = this.toObject()
  delete userObject.password
  return userObject
}

// ✅ Clear model cache nếu tồn tại
if (mongoose.models.User) {
  delete mongoose.models.User
}

const User = mongoose.model<IUser>('User', userSchema)

export default User
