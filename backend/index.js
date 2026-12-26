const express = require("express");
const app = express();
app.use("/", (req, res) => {
  res.status(200).json({ success: true, message: "server is alive !!" });
});
app.listen(3000, () => {
  console.log("server started on ", 3000);
});
