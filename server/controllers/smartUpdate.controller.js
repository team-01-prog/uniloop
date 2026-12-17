import SmartUpdate from "../models/SmartUpdate.js";
import { createCrudController } from "./createCrudController.js";

// REQUIREMENT: Section C — SmartUpdate collection supports protected CRUD operations.
const controller = createCrudController(SmartUpdate, "SmartUpdate", ["title"]);
export const getSmartUpdates = controller.getAll;
export const getSmartUpdate = controller.getOne;
export const createSmartUpdate = controller.create;
export const updateSmartUpdate = controller.update;
export const deleteSmartUpdate = controller.remove;
