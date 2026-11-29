const { Resend } = require('resend');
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
      return res.status(400).json({
        message: 'Email is required.',
      });
    }

    if (!process.env.RESEND_API_KEY) {
      return res.status(500).json({
        message: 'Resend API key is not configured.',
      });
    }

    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'SmartEstate <onboarding@resend.dev>',
      to: email,
      subject: 'Booking Confirmation',
      text: `Your booking was successful!\n\nDetails: ${
        typeof bookingDetails === 'object'
          ? JSON.stringify(bookingDetails, null, 2)
          : bookingDetails || 'Your booking is confirmed.'
      }`,
    });

    if (error) {
      console.error('Resend email error:', error);
      return res.status(502).json({
        message: 'Booking confirmation email could not be sent.',
      });
    }

    console.log('Confirmation email sent:', data.id);

    return res.status(200).json({
      message: 'Confirmation email sent successfully.',
    });

  } catch (error) {
    console.error('Error sending confirmation email:', error);

    return res.status(500).json({
      message: 'Error sending confirmation email.',
    });
  }
};
  