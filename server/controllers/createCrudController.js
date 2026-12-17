// Shared CRUD helpers keep the collection controllers short and easy to follow.
// Every record belongs to the logged-in user through the createdBy User reference.
export function createCrudController(Model, label, searchableFields = []) {
  async function getAll(req, res, next) {
    try {
      const filter = req.user.role === "admin" ? {} : { createdBy: req.user._id };
      if (req.query.search) {
        filter.$or = searchableFields.map(field => ({
          [field]: { $regex: req.query.search, $options: "i" }
        }));
      }
      const records = await Model.find(filter).populate("createdBy", "name email").sort({ createdAt: -1 });
      res.status(200).json(records);
    } catch (error) {
      next(error);
    }
  }

  async function getOne(req, res, next) {
    try {
      const record = await Model.findOne((req.user.role === "admin" ? { _id: req.params.id } : { _id: req.params.id, createdBy: req.user._id }))
        .populate("createdBy", "name email");
      if (!record) return res.status(404).json({ statusCode: 404, message: `404: ${label} not found.` });
      res.status(200).json(record);
    } catch (error) {
      next(error);
    }
  }

  async function create(req, res, next) {
    try {
      const record = await Model.create({ ...req.body, createdBy: req.user._id });
      await record.populate("createdBy", "name email");
      res.status(201).json(record);
    } catch (error) {
      next(error);
    }
  }

  async function update(req, res, next) {
    try {
      const allowed = { ...req.body };
      delete allowed.createdBy;
      delete allowed._id;
      const record = await Model.findOneAndUpdate(
        (req.user.role === "admin" ? { _id: req.params.id } : { _id: req.params.id, createdBy: req.user._id }),
        allowed,
        { new: true, runValidators: true }
      ).populate("createdBy", "name email");
      if (!record) return res.status(404).json({ statusCode: 404, message: `404: ${label} not found.` });
      res.status(200).json(record);
    } catch (error) {
      next(error);
    }
  }

  async function remove(req, res, next) {
    try {
      const record = await Model.findOneAndDelete((req.user.role === "admin" ? { _id: req.params.id } : { _id: req.params.id, createdBy: req.user._id }));
      if (!record) return res.status(404).json({ statusCode: 404, message: `404: ${label} not found.` });
      res.sendStatus(204);
    } catch (error) {
      next(error);
    }
  }

  return { getAll, getOne, create, update, remove };
}
