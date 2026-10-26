const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      index: true,
    },

    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

module.exports = mongoose.model("User", userSchema);



// const mongoose = require("mongoose");

// const userSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       trim: true,
//       maxlength: 100
//     },

//     username: {
//       type: String,
//       required: true,
//       unique: true,
//       lowercase: true,
//       trim: true,
//       maxlength: 30
//     },

//     email: {
//       type: String,
//       required: true,
//       unique: true,
//       lowercase: true,
//       trim: true
//     },

//     passwordHash: {
//       type: String,
//       required: true,
//       select: false
//     },

//     role: {
//       type: String,
//       enum: ["user", "admin"],
//       default: "user"
//     }

//     // preferences: {
//     //   weightUnit: {
//     //     type: String,
//     //     enum: ["kg", "lb"],
//     //     default: "kg"
//     //   },

//     //   measurementUnit: {
//     //     type: String,
//     //     enum: ["cm", "in"],
//     //     default: "cm"
//     //   },

//     //   theme: {
//     //     type: String,
//     //     enum: ["light", "dark", "system"],
//     //     default: "system"
//     //   }
//     // }
//   },
//   {
//     timestamps: true
//   }
// );

// module.exports("User", userSchema)