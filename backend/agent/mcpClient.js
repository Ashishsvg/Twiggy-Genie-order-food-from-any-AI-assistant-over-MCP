const { Client } = require("@modelcontextprotocol/sdk/client/index.js");

const {
  StreamableHTTPClientTransport,
} = require("@modelcontextprotocol/sdk/client/streamableHttp.js");

const connectMcpClient = async (token) => {
  const client = new Client({
    name: "twiggy-genie-agent",
    version: "1.0.0",
  });

  const transport = new StreamableHTTPClientTransport(
    new URL(process.env.MCP_SERVER_URL),
    {
      requestInit: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    },
  );

  await client.connect(transport);

  return { client, transport };
};

module.exports = connectMcpClient;
