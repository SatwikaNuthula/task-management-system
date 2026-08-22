const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      trim: true,
      maxlength: 1000
    },

    status: {
      type: String,
      enum: ["Todo", "In Progress", "Done"],
      default: "Todo"
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    },

    dueDate: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Optimized queries
taskSchema.index({
  user: 1,
  status: 1,
  priority: 1,
  dueDate: 1
});

taskSchema.index({
  user: 1,
  title: 1
});

module.exports = mongoose.model("Task", taskSchema);