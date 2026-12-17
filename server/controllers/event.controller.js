import Event from "../models/Event.js";

// REQUIREMENT: Section C — Events collection has complete GET, POST, PUT and DELETE routes.
export async function getEvents(req, res, next) {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };

    const events = await Event.find(filter)
      .populate("createdBy", "name email")
      .sort({ date: 1 });
    res.status(200).json(events);
  } catch (error) {
    next(error);
  }
}

export async function createEvent(req, res, next) {
  try {
    const event = await Event.create({
      title: req.body.title,
      date: req.body.date,
      type: req.body.type,
      campus: req.body.campus,
      venue: req.body.venue,
      map: req.body.map,
      link: req.body.link,
      createdBy: req.user ? req.user._id : undefined
    });
    await event.populate("createdBy", "name email");
    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
}

export async function updateEvent(req, res, next) {
  try {
    const fields = ["title", "date", "type", "campus", "venue", "map", "link"];
    const updates = {};
    fields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // Users can edit their own events; admins can manage all events.
    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, createdBy: req.user._id };

    const event = await Event.findOneAndUpdate(filter, updates, {
      new: true,
      runValidators: true
    }).populate("createdBy", "name email");

    if (!event) return res.status(404).json({ statusCode: 404, message: "404: Event not found or you do not have permission to edit it." });
    res.status(200).json(event);
  } catch (error) {
    next(error);
  }
}

export async function deleteEvent(req, res, next) {
  try {
    // Users can delete their own events; admins can manage all events.
    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, createdBy: req.user._id };

    const event = await Event.findOneAndDelete(filter);
    if (!event) {
      return res.status(404).json({ statusCode: 404, message: "404: Event not found or you do not have permission to delete it." });
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
