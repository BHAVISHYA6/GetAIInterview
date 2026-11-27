import express from 'express';
import dotenv from 'dotenv';
import connectDb from './config/connectDb.js';
import cookieParser from 'cookie-parser';
dotenv.config();
import cors from 'cors';
import authRouter from './routes/auth.route.js';
import userRouter from "./routes/user.route.js"; 
import interviewRouter from './routes/interview.route.js';
import paymentRouter from './routes/payment.route.js';

const app=express();
// app.use(cors(
//     {
//         origin:"http://localhost:5174",
//         credentials:true
//     }
// ))

// app.use(cors({
//   origin: ["http://localhost:5173", "https://getaiinterview-client.onrender.com"],
//   credentials: true
// }));



const allowedOrigins = [
  "https://getaiinterview-client.onrender.com"
];

app.use(cors({
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
    ) {
      callback(null, true);
      return;
    }
    callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));

// app.options("*", cors());

app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);
app.use("/api/interview", interviewRouter);
app.use("/api/payment", paymentRouter);

const PORT = process.env.PORT || 6000;
app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`);
    connectDb();
});
