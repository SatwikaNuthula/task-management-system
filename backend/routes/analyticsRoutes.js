const express = require("express");
const Task = require("../models/Task");
const protect = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [
      totalTasks,
      completedTasks,
      pendingTasks,
      todoTasks,
      inProgressTasks
    ] = await Promise.all([
      Task.countDocuments({ user: userId }),

      Task.countDocuments({
        user: userId,
        status: "Done"
      }),

      Task.countDocuments({
        user: userId,
        status: { $ne: "Done" }
      }),

      Task.countDocuments({
        user: userId,
        status: "Todo"
      }),

      Task.countDocuments({
        user: userId,
        status: "In Progress"
      })
    ]);

    const completionPercentage =
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      todoTasks,
      inProgressTasks,
      completionPercentage
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;