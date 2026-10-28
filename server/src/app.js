const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require('compression');
const cooikeParser = require("cookie-parser")
const authRoutes = require("./routes/auth.routes")



const app = express();

app.use(helmet());
app.use(compression());

app.use(cors({origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json({limit: "100kb"}));

app.use(cooikeParser());


app.use("/api/auth", authRoutes);

module.exports = app