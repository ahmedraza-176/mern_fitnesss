const SupportTicket = require('../models/SupportTicket');

exports.createTicket = async (req, res) => {
  const ticket = await SupportTicket.create(req.valid.body);
  res.status(201).json({ message: 'Thanks for reaching out. Your support request has been received.', ticketId: ticket._id });
};
