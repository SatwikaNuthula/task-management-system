const express = require("express");
const Task = require("../models/Task");
const protect = require("../middleware/auth");

const router = express.Router();

// CREATE TASK
router.post("/", protect, async (req, res, next) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate
    } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({
        message: "Title and due date are required."
      });
    }

    const task = await Task.create({
      user: req.user.id,
      title,
      description,
      status: status || "Todo",
      priority: priority || "Medium",
      dueDate
    });

    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

// GET TASKS
router.get("/", protect, async (req, res, next) => {
  try {
    const {
      status,
      priority,
      search,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 5
    } = req.query;

    const query = {
      user: req.user.id
    };

    if (status && status !== "All") {
      query.status = status;
    }

    if (priority && priority !== "All") {
      query.priority = priority;
    }

    if (search) {
      query.title = {
        $regex: search,
        $options: "i"
      };
    }

    const pageNumber = Math.max(Number(page), 1);
    const limitNumber = Math.min(Math.max(Number(limit), 1), 50);

    const skip = (pageNumber - 1) * limitNumber;

    const allowedSortFields = [
      "createdAt",
      "dueDate",
      "priority",
      "title"
    ];

    const selectedSort = allowedSortFields.includes(sortBy)
      ? sortBy
      : "createdAt";

    const sortOrder = order === "asc" ? 1 : -1;

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .sort({ [selectedSort]: sortOrder })
        .skip(skip)
        .limit(limitNumber),

      Task.countDocuments(query)
    ]);

    res.json({
      tasks,
      total,
      page: pageNumber,
      pages: Math.ceil(total / limitNumber)
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE TASK
router.put("/:id", protect, async (req, res, next) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    const {
      title,
      description,
      status,
      priority,
      dueDate
    } = req.body;

    task.title = title ?? task.title;
    task.description = description ?? task.description;
    task.status = status ?? task.status;
    task.priority = priority ?? task.priority;
    task.dueDate = dueDate ?? task.dueDate;

    const updatedTask = await task.save();

    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
});

// DELETE TASK
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.json({
      message: "Task deleted successfully."
    });
  } catch (error) {
    next(error);
  }
});

// MARK TASK COMPLETE
router.patch("/:id/complete", protect, async (req, res, next) => {
  try {
    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        status: "Done"
      },
      {
        new: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found."
      });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
});

module.exports = router;