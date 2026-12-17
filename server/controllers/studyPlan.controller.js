import StudyPlan from "../models/StudyPlan.js";
import { createCrudController } from "./createCrudController.js";

// REQUIREMENT: Section C — StudyPlan supports CRUD operations.
// It stores both daily schedules and exam countdown records.
const controller = createCrudController(
  StudyPlan,
  "StudyPlan",
  ["subject", "examName"]
);

// Get all study plans.
export const getStudyPlans = controller.getAll;

// Get one study plan.
export const getStudyPlan = controller.getOne;

// Add a daily schedule or exam countdown.
export const createStudyPlan = controller.create;

// Update a study plan.
export const updateStudyPlan = controller.update;

// Delete a study plan.
export const deleteStudyPlan = controller.remove;