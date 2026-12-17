import GPARecord from "../models/GPARecord.js";
import { createCrudController } from "./createCrudController.js";

// REQUIREMENT: Section C — GPARecord collection supports protected CRUD operations.
const controller = createCrudController(GPARecord, "GPARecord", ["semester"]);
export const getGPARecords = controller.getAll;
export const getGPARecord = controller.getOne;
export const createGPARecord = controller.create;
export const updateGPARecord = controller.update;
export const deleteGPARecord = controller.remove;
