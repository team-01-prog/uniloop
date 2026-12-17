import Note from "../models/Note.js";
import { createCrudController } from "./createCrudController.js";

// REQUIREMENT: Section C — Notes Hub supports GET, POST, PUT and DELETE.
const controller = createCrudController(Note, "Note", ["title", "course"]);
export const getNotes = controller.getAll;
export const getNote = controller.getOne;
export const createNote = controller.create;
export const updateNote = controller.update;
export const deleteNote = controller.remove;
