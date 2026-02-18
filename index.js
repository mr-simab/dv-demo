// index.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/check-phishing", require("./routes/checkPhishing"));
app.use("/api/scan", require("./routes/scan")); 
app.use("/api/steg-detect", require("./routes/stegDetect"));
app.use("/api/email-breach", require("./routes/emailBreach"));
app.use("/api/malware",  require("./routes/malware"));
app.use("/api/domain-reputation", require("./routes/domainReputation"));
//app.use("/api/cvss-reports", require("./routes/cvssReports"));
app.use("/api/chatbot", require("./routes/chatbotR"));
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
