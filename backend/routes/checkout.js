// backend/routes/checkout.js
const express = require("express");
const Stripe = require("stripe");
const Course = require("../models/Course");
const Purchase = require("../models/Purchase");
const Transaction = require("../models/Transaction");
const { auth } = require("../middleware/auth");

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_API_KEY);

// ✅ Create a Stripe checkout session
router.post("/create", auth, async (req, res) => {
  try {
    const { course_id, origin_url } = req.body;

    // Find course
    const course = await Course.findById(course_id);
    if (!course) return res.status(404).json({ detail: "Course not found" });

    // Check if user already purchased
    const existingPurchase = await Purchase.findOne({
      userId: req.user._id,
      courseId: course_id,
      status: "completed",
    });
    if (existingPurchase)
      return res.status(400).json({ detail: "Course already purchased" });

    // Create Stripe session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: course.title,
              description: course.description,
            },
            unit_amount: Math.round(course.price * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin_url}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin_url}/courses/${course_id}`,
      metadata: {
        course_id: course_id.toString(),
        user_id: req.user._id.toString(),
        course_title: course.title,
      },
    });

    // Create a pending transaction
    await Transaction.create({
      sessionId: session.id,
      userId: req.user._id,
      courseId: course_id,
      amount: course.price,
      currency: "usd",
      status: "pending",
      paymentStatus: "initiated",
    });

    res.json({ url: session.url, session_id: session.id });
  } catch (error) {
    console.error("Checkout create error:", error);
    res.status(500).json({ detail: error.message });
  }
});

// ✅ Check payment status
router.get("/status/:sessionId", auth, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      sessionId: req.params.sessionId,
    });
    
    if (!transaction) {
      return res.status(404).json({ detail: "Transaction not found" });
    }

    // Verify the transaction belongs to the user
    if (transaction.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ detail: "Unauthorized" });
    }

    const session = await stripe.checkout.sessions.retrieve(
      req.params.sessionId,
    );

    // Update transaction
    transaction.status = session.status;
    transaction.paymentStatus = session.payment_status;
    await transaction.save();

    // If paid, create Purchase record
    if (session.payment_status === "paid") {
      const purchaseExists = await Purchase.findOne({
        userId: transaction.userId,
        courseId: transaction.courseId,
        status: "completed",
      });

      if (!purchaseExists) {
        await Purchase.create({
          userId: transaction.userId,
          courseId: transaction.courseId,
          amount: transaction.amount,
          sessionId: session.id,
          status: "completed",
        });
        console.log(`Purchase created for user ${transaction.userId}, course ${transaction.courseId}`);
      }
    }

    res.json({
      status: session.status,
      payment_status: session.payment_status,
      amount_total: session.amount_total,
      currency: session.currency,
    });
  } catch (error) {
    console.error("Status check error:", error);
    res.status(500).json({ detail: error.message });
  }
});

// ✅ Stripe webhook for auto-updates
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    try {
      const sig = req.headers["stripe-signature"];
      let event;

      try {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          process.env.STRIPE_WEBHOOK_SECRET,
        );
      } catch (err) {
        // fallback if webhook secret not set
        event = JSON.parse(req.body);
      }

      if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const metadata = session.metadata;

        // Update Transaction
        await Transaction.findOneAndUpdate(
          { sessionId: session.id },
          { status: "completed", paymentStatus: "paid" },
        );

        // Create Purchase if not exists
        const purchaseExists = await Purchase.findOne({
          userId: metadata.user_id,
          courseId: metadata.course_id,
          status: "completed",
        });

        if (!purchaseExists) {
          await Purchase.create({
            userId: metadata.user_id,
            courseId: metadata.course_id,
            amount: session.amount_total / 100,
            sessionId: session.id,
            status: "completed",
          });
          console.log(`Webhook: Purchase created for user ${metadata.user_id}, course ${metadata.course_id}`);
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).json({ detail: error.message });
    }
  },
);

module.exports = router;