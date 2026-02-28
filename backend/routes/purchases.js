const express = require('express');
const Stripe = require('stripe');
const Course = require('../models/Course');
const Purchase = require('../models/Purchase');
const Transaction = require('../models/Transaction');
const { auth } = require('../middleware/auth');

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_API_KEY);

// Create checkout session
router.post('/checkout/create', auth, async (req, res) => {
  try {
    const { course_id, origin_url } = req.body;

    // Get course
    const course = await Course.findById(course_id);
    if (!course) {
      return res.status(404).json({ detail: 'Course not found' });
    }

    // Check if already purchased
    const existingPurchase = await Purchase.findOne({
      userId: req.user._id,
      courseId: course_id,
      status: 'completed'
    });
    if (existingPurchase) {
      return res.status(400).json({ detail: 'Course already purchased' });
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: course.title,
              description: course.description
            },
            unit_amount: Math.round(course.price * 100) // Convert to cents
          },
          quantity: 1
        }
      ],
      mode: 'payment',
      success_url: `${origin_url}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin_url}/courses/${course_id}`,
      metadata: {
        course_id: course_id.toString(),
        user_id: req.user._id.toString(),
        course_title: course.title
      }
    });

    // Create transaction record
    await Transaction.create({
      sessionId: session.id,
      userId: req.user._id,
      courseId: course_id,
      amount: course.price,
      currency: 'usd',
      status: 'pending',
      paymentStatus: 'initiated'
    });

    res.json({
      url: session.url,
      session_id: session.id
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ detail: error.message });
  }
});

// Check payment status
router.get('/checkout/status/:sessionId', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ sessionId: req.params.sessionId });
    if (!transaction) {
      return res.status(404).json({ detail: 'Transaction not found' });
    }

    // Get status from Stripe
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);

    // Update transaction
    transaction.status = session.status;
    transaction.paymentStatus = session.payment_status;
    await transaction.save();

    // If paid, create purchase record
    if (session.payment_status === 'paid') {
      const existingPurchase = await Purchase.findOne({
        userId: transaction.userId,
        courseId: transaction.courseId,
        status: 'completed'
      });

      if (!existingPurchase) {
        await Purchase.create({
          userId: transaction.userId,
          courseId: transaction.courseId,
          amount: transaction.amount,
          sessionId: session.id,
          status: 'completed'
        });
      }
    }

    res.json({
      status: session.status,
      payment_status: session.payment_status,
      amount_total: session.amount_total,
      currency: session.currency
    });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Get user purchases
router.get('/', auth, async (req, res) => {
  try {
    const purchases = await Purchase.find({
      userId: req.user._id,
      status: 'completed'
    }).sort({ createdAt: -1 });

    res.json(purchases);
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Check if course is purchased
router.get('/check/:courseId', auth, async (req, res) => {
  try {
    const purchase = await Purchase.findOne({
      userId: req.user._id,
      courseId: req.params.courseId,
      status: 'completed'
    });

    res.json({ purchased: !!purchase });
  } catch (error) {
    res.status(500).json({ detail: error.message });
  }
});

// Stripe webhook
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      // If no webhook secret, just parse the body
      event = JSON.parse(req.body);
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      
      // Update transaction
      await Transaction.findOneAndUpdate(
        { sessionId: session.id },
        { status: 'complete', paymentStatus: 'paid' }
      );

      // Create purchase if not exists
      const metadata = session.metadata;
      const existingPurchase = await Purchase.findOne({
        userId: metadata.user_id,
        courseId: metadata.course_id,
        status: 'completed'
      });

      if (!existingPurchase) {
        await Purchase.create({
          userId: metadata.user_id,
          courseId: metadata.course_id,
          amount: session.amount_total / 100,
          sessionId: session.id,
          status: 'completed'
        });
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ detail: error.message });
  }
});

module.exports = router;
