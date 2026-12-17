import QuickTask from "../models/QuickTask.js";
import { createCrudController } from "./createCrudController.js";

// REQUIREMENT: Section C — QuickTask supports CRUD operations.
const controller = createCrudController(
  QuickTask,
  "QuickTask",
  ["title", "description", "status"]
);

// Get all tasks of the logged-in user.
export const getQuickTasks = controller.getAll;

// Get one task by its ID.
export const getQuickTask = controller.getOne;

// Add a new task.
export const createQuickTask = controller.create;

// Update an existing task.
export const updateQuickTask = controller.update;

// Delete a task.
export const deleteQuickTask = controller.remove;