const Enquiry = require('../models/Enquiry');

exports.submitEnquiry = async (req, res, next) => {
  try {
    const { fullName, company, email, phone, tierLevel, message } = req.body;
    if (!fullName || !company || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, company, email, and project requirements are required.',
      });
    }
    const enquiry = await Enquiry.create({
      fullName,
      company,
      email,
      phone,
      tierLevel,
      message,
    });
    res.status(201).json({
      success: true,
      message: 'Thank you. Motobond Industries engineering sales will respond within 1 business day.',
      data: enquiry,
    });
  } catch (err) {
    next(err);
  }
};
