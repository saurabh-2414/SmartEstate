const nodemailer = require('nodemailer');
const Booking = require('../models/Booking'); // ✅ Import Booking model

exports.processPayment = async (req, res) => {
  try {
    const { amount, email, bookingDetails, userId, propertyId } = req.body;

    // Validate required fields
    if (!amount || !email) {
      return res.status(400).json({ message: 'Amount and email are required.' });
    }

    // ✅ Save booking to MongoDB
    const booking = new Booking({
      userId,
      propertyId,
      email,
      amount,
      bookingDetails,
      paymentStatus: 'paid',
    });

    await booking.save(); // ✅ THIS WAS MISSING — now data gets stored

    res.status(200).json({
      message: 'Payment processed and booking saved successfully.',
      booking,
    });

  } catch (error) {
    console.error('Payment processing error:', error);
    res.status(500).json({ message: 'Error processing payment.' });
  }
};

exports.sendConfirmationEmail = async (req, res) => {
  try {
    const { email, bookingDetails } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    // ✅ Update booking status in DB
    await Booking.findOneAndUpdate(
      { email, paymentStatus: 'paid' },
      { paymentStatus: 'paid' },
      { new: true }
    );

    // Configure Nodemailer
    const transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Booking Confirmation',
      text: `Your booking was successful! Details: ${bookingDetails}`,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: 'Confirmation email sent successfully.' });

  } catch (error) {
    console.error('Error sending confirmation email:', error);
    res.status(500).json({ message: 'Error sending confirmation email.' });
  }
};
