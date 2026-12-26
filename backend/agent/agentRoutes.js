const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const connectMcpClient = require("./mcpClient");
const { chatWithGenie } = require("./agentController");

router.get("/tools", authMiddleware, async (req, res) => {
  let transport;

  try {
    const token = req.headers.authorization.split(" ")[1];

    const connection = await connectMcpClient(token);

    const { client } = connection;
    transport = connection.transport;

    const result = await client.listTools();

    return res.status(200).json({
      success: true,
      count: result.tools.length,
      tools: result.tools.map((tool) => ({
        name: tool.name,
        description: tool.description,
      })),
    });
  } catch (error) {
    console.error("Agent MCP connection error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (transport) {
      await transport.close().catch(console.error);
    }
  }
});
router.post("/chat", authMiddleware, chatWithGenie);

module.exports = router;
