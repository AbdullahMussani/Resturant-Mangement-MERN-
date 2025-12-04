const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a name"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please add an email"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Please add a password"],
      minlength: 6,
      select: false, // Password by default return nahi hoga
    },
    role: {
      type: String,
      enum: ["admin", "manager", "waiter", "chef"],
      default: "waiter",
    },
    phone: {
      type: String,
      required: false,
    },
    shift: {
      type: String,
      enum: ["morning", "evening", "night"],
      default: "morning",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt automatic add hoga
  }
);

// Password ko encrypt karna before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next(); // ← return zaroori, warna neeche hashing dobara chalegi
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Password match karne ka method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);