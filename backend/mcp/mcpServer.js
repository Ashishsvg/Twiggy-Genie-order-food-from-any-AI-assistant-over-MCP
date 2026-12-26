const express = require("express");
const jwt = require("jsonwebtoken");

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");

const {
  StreamableHTTPServerTransport,
} = require("@modelcontextprotocol/sdk/server/streamableHttp.js");

const { z } = require("zod");

const app = express();
require("dotenv").config();

app.use(express.json());

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3000";

// Helper: Call our existing Express backend
const callBackend = async (token, path, method = "GET", body = null) => {
  const options = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BACKEND_URL}${path}`, options);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Backend request failed");
  }

  return data;
};

// Helper: Return MCP tool output
const successResult = (data) => ({
  content: [
    {
      type: "text",
      text: JSON.stringify(data),
    },
  ],
});

const errorResult = (error) => ({
  isError: true,
  content: [
    {
      type: "text",
      text: error.message || "Something went wrong",
    },
  ],
});

// Create an MCP server for this authenticated request
const createMcpServer = (token) => {
  const server = new McpServer({
    name: "twiggy-genie",
    version: "1.0.0",
  });

  // 1. Search restaurants
  server.tool(
    "search_restaurants",
    "Search restaurants by city, cuisine, rating and availability.",
    {
      city: z.string().optional(),
      cuisine: z.string().optional(),
      minRating: z.number().optional(),
      priceBand: z.enum(["1", "2", "3"]).optional(),
      openOnly: z.boolean().optional(),
    },
    async (args) => {
      try {
        const params = new URLSearchParams();

        Object.entries(args).forEach(([key, value]) => {
          if (value !== undefined) {
            params.set(key === "priceBand" ? "priceBand" : key, String(value));
          }
        });

        const result = await callBackend(
          token,
          `/api/restaurants?${params.toString()}`,
        );

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  // 2. Get menu
  server.tool(
    "get_menu",
    `Get a restaurant menu filtered by the authenticated user's dietary
  and allergen preferences.

  IMPORTANT:
  - Return the exact dish ID for every menu item.
  - The dish ID must be the MongoDB document ID.
  - Preserve the ID when presenting dishes to the user.
  - Never replace the dish ID with the dish name.

  The ID returned here MUST be used when calling add_to_cart.`,
    {
      restaurantId: z.string(),
    },
    async ({ restaurantId }) => {
      try {
        const result = await callBackend(
          token,
          `/api/restaurants/${encodeURIComponent(restaurantId)}/menu`,
        );

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  // 3. Add to cart
  server.tool(
    "add_to_cart",
    `Add a dish to the user's shopping cart.

IMPORTANT:
- dishId MUST be the exact MongoDB dish ID returned by get_menu.
- NEVER pass a dish name, price, restaurant name, or description as dishId.
- If the user refers to a dish by name, find its matching dishId from the previously retrieved menu.
- If multiple dishes have the same name, ask the user which one they mean.
- Never invent or guess a dishId.`,

    {
      dishId: z.string(),
      quantity: z.number().int().min(1).default(1),
    },
    async (args) => {
      try {
        const result = await callBackend(
          token,
          "/api/cart/items",
          "POST",
          args,
        );

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  // 4. View cart
  server.tool(
    "view_cart",
    "View the user's current shopping cart and total.",
    {},
    async () => {
      try {
        const result = await callBackend(token, "/api/cart");

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );
  server.tool(
    "remove_from_cart",
    "Remove a specific dish from the user's cart. Use the exact dish ID returned by get_menu or view_cart.",
    {
      dishId: z.string(),
    },
    async ({ dishId }) => {
      try {
        const result = await callBackend(
          token,
          `/api/cart/items/${encodeURIComponent(dishId)}`,
          "DELETE",
        );

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );
  server.tool(
    "clear_cart",
    "Remove all items from the user's cart. Only call this when the user explicitly asks to empty or clear their cart.",
    {},
    async () => {
      try {
        const result = await callBackend(token, "/api/cart", "DELETE");

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  // 5. Preview order
  server.tool(
    "preview_order",
    "Calculate the final order bill and generate an expiring confirmation ID. Do not place an order yet.",
    {},
    async () => {
      try {
        const result = await callBackend(
          token,
          "/api/orders/preview",
          "POST",
          {},
        );

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  // 6. Place order
  server.tool(
    "place_order",
    "Place an order using a valid confirmation ID after the user explicitly approves the displayed preview.",
    {
      confirmationId: z.string(),
    },
    async ({ confirmationId }) => {
      try {
        const result = await callBackend(token, "/api/orders", "POST", {
          confirmationId,
        });

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  // 7. Track order
  server.tool(
    "track_order",
    "Get the status and delivery estimate of an order.",
    {
      orderId: z.string(),
    },
    async ({ orderId }) => {
      try {
        const result = await callBackend(
          token,
          `/api/orders/${encodeURIComponent(orderId)}`,
        );

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  // 8. Cancel order
  server.tool(
    "cancel_order",
    "Cancel an order if its current status allows cancellation.",
    {
      orderId: z.string(),
    },
    async ({ orderId }) => {
      try {
        const result = await callBackend(
          token,
          `/api/orders/${encodeURIComponent(orderId)}/cancel`,
          "POST",
          {},
        );

        return successResult(result);
      } catch (error) {
        return errorResult(error);
      }
    },
  );

  return server;
};

// Streamable HTTP MCP endpoint
app.post("/mcp", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Bearer token required",
      });
    }

    const token = authHeader.split(" ")[1];

    // Validate token before exposing tools
    jwt.verify(token, process.env.JWT_SECRET);

    const server = createMcpServer(token);

    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    await server.connect(transport);

    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP error:", error);

    if (!res.headersSent) {
      return res.status(401).json({
        success: false,
        message: "MCP authentication or request failed",
      });
    }
  }
});
const PORT = process.env.PORT || process.env.MCP_PORT || 3001;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Twiggy MCP server running on port ${PORT}`);
});
