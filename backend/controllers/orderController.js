const crypto = require("crypto");
const mongoose = require("mongoose");
const Order = require("../models/Order");

const Cart = require("../models/Cart");
const User = require("../models/User");
const Dish = require("../models/Dish");
const Restaurant = require("../models/Restaurant");
const OrderConfirmation = require("../models/OrderConfirmation");

// POST /api/orders/preview
const previewOrder = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const cart = await Cart.findOne({
      userId: req.userId,
    }).lean();

    if (!cart || !cart.items.length) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty",
      });
    }

    const restaurant = await Restaurant.findById(cart.restaurantId).lean();

    if (!restaurant || !restaurant.is_open) {
      return res.status(400).json({
        success: false,
        message: "Restaurant is closed or unavailable",
      });
    }

    const dishIds = cart.items.map((item) => item.dishId);

    const dishes = await Dish.find({
      _id: { $in: dishIds },
      restaurantId: restaurant._id,
    }).lean();

    if (dishes.length !== cart.items.length) {
      return res.status(400).json({
        success: false,
        message: "One or more cart dishes are unavailable",
      });
    }

    const dishMap = new Map(dishes.map((dish) => [dish._id.toString(), dish]));

    const items = [];
    let subtotal = 0;
    let totalPrepMinutes = 0;

    for (const cartItem of cart.items) {
      const dish = dishMap.get(cartItem.dishId.toString());

      // Revalidate dietary preference
      const allowedTypes = {
        veg: ["veg"],
        jain: ["veg"],
        eggetarian: ["veg", "egg"],
        nonveg: ["veg", "egg", "nonveg"],
      };

      if (!allowedTypes[user.diet]?.includes(dish.veg_type)) {
        return res.status(400).json({
          success: false,
          message: `${dish.name} does not match your dietary preference`,
        });
      }

      if (user.diet === "jain" && dish.jain_friendly !== true) {
        return res.status(400).json({
          success: false,
          message: `${dish.name} is not Jain-friendly`,
        });
      }

      const hasAllergen = dish.allergens.some((allergen) =>
        user.allergens.includes(allergen),
      );

      if (hasAllergen) {
        return res.status(400).json({
          success: false,
          message: `${dish.name} contains an allergen from your profile`,
        });
      }

      const itemSubtotal = dish.price * cartItem.quantity;

      subtotal += itemSubtotal;
      totalPrepMinutes = Math.max(totalPrepMinutes, dish.prep_minutes);

      items.push({
        dishId: dish._id,
        name: dish.name,
        price: dish.price,
        quantity: cartItem.quantity,
        subtotal: itemSubtotal,
      });
    }

    // Starter pricing policy: flat delivery fee and tax.
    const deliveryFee = 30;
    const tax = Math.round(subtotal * 0.05 * 100) / 100;
    const total = subtotal + deliveryFee + tax;

    if (total > user.defaultBudget) {
      return res.status(400).json({
        success: false,
        message: "Order exceeds your budget",
        subtotal,
        deliveryFee,
        tax,
        total,
        budget: user.defaultBudget,
      });
    }

    // Replace older unused confirmations for this user
    await OrderConfirmation.deleteMany({
      userId: req.userId,
      used: false,
    });

    const confirmationId = crypto.randomUUID();

    await OrderConfirmation.create({
      confirmationId,
      userId: req.userId,
      cartSnapshot: {
        restaurantId: restaurant._id,
        items,
      },
      total,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    return res.status(200).json({
      success: true,
      message: "Order preview generated. User confirmation required.",
      confirmationId,
      expiresInSeconds: 300,
      preview: {
        restaurant: restaurant.name,
        items,
        subtotal,
        deliveryFee,
        tax,
        total,
        estimatedDeliveryMinutes: totalPrepMinutes + 30,
      },
    });
  } catch (error) {
    console.error("Preview order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to preview order",
    });
  }
};

const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { confirmationId } = req.body;

    if (!confirmationId) {
      return res.status(400).json({
        success: false,
        message: "Confirmation ID is required",
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const now = new Date();

      // 1. Find a valid, unused confirmation belonging to this user
      const confirmation = await OrderConfirmation.findOne({
        confirmationId,
        userId: req.userId,
        used: false,
        expiresAt: { $gt: now },
      }).session(session);

      if (!confirmation) {
        const error = new Error(
          "Invalid, expired or already used confirmation",
        );
        error.statusCode = 400;
        throw error;
      }

      // 2. Fetch current user and cart
      const user = await User.findById(req.userId).session(session);

      const cart = await Cart.findOne({
        userId: req.userId,
      }).session(session);

      if (!user || !cart || !cart.items.length) {
        const error = new Error("User or cart not found");
        error.statusCode = 400;
        throw error;
      }

      // 3. Check whether cart still matches the preview
      const snapshotItems = confirmation.cartSnapshot.items;

      const currentItems = cart.items.map((item) => ({
        dishId: item.dishId.toString(),
        quantity: item.quantity,
      }));

      const previewItems = snapshotItems.map((item) => ({
        dishId: item.dishId.toString(),
        quantity: item.quantity,
      }));

      const sortItems = (items) =>
        items.sort((a, b) => a.dishId.localeCompare(b.dishId));

      if (
        JSON.stringify(sortItems(currentItems)) !==
        JSON.stringify(sortItems(previewItems))
      ) {
        const error = new Error(
          "Cart changed after preview. Please generate a new preview.",
        );
        error.statusCode = 409;
        throw error;
      }

      // 4. Recheck restaurant availability
      const restaurant = await Restaurant.findById(cart.restaurantId).session(
        session,
      );

      if (!restaurant || !restaurant.is_open) {
        const error = new Error("Restaurant is closed or unavailable");
        error.statusCode = 400;
        throw error;
      }

      // 5. Recheck dish availability and prices
      const dishIds = cart.items.map((item) => item.dishId);

      const dishes = await Dish.find({
        _id: { $in: dishIds },
        restaurantId: restaurant._id,
      }).session(session);

      if (dishes.length !== cart.items.length) {
        const error = new Error("One or more dishes are unavailable");
        error.statusCode = 400;
        throw error;
      }

      const dishMap = new Map(
        dishes.map((dish) => [dish._id.toString(), dish]),
      );

      let subtotal = 0;

      for (const item of cart.items) {
        const dish = dishMap.get(item.dishId.toString());

        const allowedTypes = {
          veg: ["veg"],
          jain: ["veg"],
          eggetarian: ["veg", "egg"],
          nonveg: ["veg", "egg", "nonveg"],
        };

        if (!allowedTypes[user.diet]?.includes(dish.veg_type)) {
          const error = new Error(
            `${dish.name} does not match your dietary preference`,
          );
          error.statusCode = 400;
          throw error;
        }

        if (user.diet === "jain" && !dish.jain_friendly) {
          const error = new Error(`${dish.name} is not Jain-friendly`);
          error.statusCode = 400;
          throw error;
        }

        const hasAllergen = dish.allergens.some((allergen) =>
          user.allergens.includes(allergen),
        );

        if (hasAllergen) {
          const error = new Error(
            `${dish.name} contains an allergen from your profile`,
          );
          error.statusCode = 400;
          throw error;
        }

        // Do not silently charge a different price from the preview
        const previewItem = snapshotItems.find(
          (snapshot) => snapshot.dishId.toString() === dish._id.toString(),
        );

        if (!previewItem || previewItem.price !== dish.price) {
          const error = new Error(
            "A dish price changed. Please preview your order again.",
          );
          error.statusCode = 409;
          throw error;
        }

        subtotal += dish.price * item.quantity;
      }

      // 6. Recalculate final bill
      const deliveryFee = 30;
      const tax = Math.round(subtotal * 0.05 * 100) / 100;
      const total = subtotal + deliveryFee + tax;

      if (total !== confirmation.total || total > user.defaultBudget) {
        const error = new Error(
          "Order total changed or exceeds your budget. Preview again.",
        );
        error.statusCode = 409;
        throw error;
      }

      // 7. Atomically consume the confirmation
      const consumed = await OrderConfirmation.findOneAndUpdate(
        {
          _id: confirmation._id,
          userId: req.userId,
          used: false,
          expiresAt: { $gt: new Date() },
        },
        {
          $set: { used: true },
        },
        {
          new: true,
          session,
        },
      );

      if (!consumed) {
        const error = new Error("Confirmation has already been used");
        error.statusCode = 409;
        throw error;
      }

      // 8. Create permanent order record
      const orderItems = cart.items.map((item) => {
        const dish = dishMap.get(item.dishId.toString());

        return {
          dishId: dish._id,
          name: dish.name,
          price: dish.price,
          quantity: item.quantity,
          subtotal: dish.price * item.quantity,
        };
      });

      const maxPrepTime = Math.max(...dishes.map((dish) => dish.prep_minutes));

      const [order] = await Order.create(
        [
          {
            userId: req.userId,
            restaurantId: restaurant._id,
            items: orderItems,
            subtotal,
            deliveryFee,
            tax,
            total,
            status: "placed",
            estimatedDeliveryMinutes: maxPrepTime + 30,
          },
        ],
        { session },
      );

      // 9. Clear the cart after successful order creation
      await Cart.deleteOne({ _id: cart._id }, { session });

      createdOrder = order;
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: createdOrder,
    });
  } catch (error) {
    console.error("Place order error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to place order",
    });
  } finally {
    await session.endSession();
  }
};

const trackOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: id,
      userId: req.userId,
    })
      .populate("restaurantId", "name city")
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order details fetched successfully",
      data: {
        orderId: order._id,
        restaurant: order.restaurantId,
        items: order.items,
        subtotal: order.subtotal,
        deliveryFee: order.deliveryFee,
        tax: order.tax,
        total: order.total,
        status: order.status,
        estimatedDeliveryMinutes: order.estimatedDeliveryMinutes,
        placedAt: order.createdAt,
      },
    });
  } catch (error) {
    console.error("Track order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to track order",
    });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await Order.findOne({
      _id: id,
      userId: req.userId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const cancellableStatuses = ["placed", "preparing"];

    if (!cancellableStatuses.includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled when status is ${order.status}`,
      });
    }

    // Conditional update prevents cancelling an order
    // that changed status between reading and updating.
    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId,
        status: { $in: cancellableStatuses },
      },
      {
        $set: { status: "cancelled" },
      },
      {
        new: true,
      },
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "Order status changed. Cancellation rejected.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Cancel order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order",
    });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      userId: req.userId,
    })
      .populate("restaurantId", "name city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch order history",
    });
  }
};

module.exports = {
  previewOrder,
  placeOrder,
  trackOrder,
  cancelOrder,
  getMyOrders,
};
