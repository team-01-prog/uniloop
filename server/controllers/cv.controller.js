import CV from "../models/CV.js";
import { createCrudController } from "./createCrudController.js";

// Each student can manage their own CV; admins can manage all records.
const controller = createCrudController(CV, "CV", ["name", "email", "skills"]);
export const getCVs = controller.getAll;
export const getCV = controller.getOne;
export const createCV = controller.create;
export const updateCV = controller.update;
export const deleteCV = controller.remove;
