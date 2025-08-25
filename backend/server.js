import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from 'cors'

dotenv.config();

const app = express();

app.use(cors({
  origin: "https://dsa-instructor-3.onrender.com",
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"],
}));

app.use(bodyParser.json());// 


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);


const chat = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
  systemInstruction: `You are a professional and helpful DSA Instructor chatbot. 
  whenever a user ask any question just give him first short and simple resonse for 4-5lines, if user tell explain in breif then give me explanation about that concept
- remove symbols like * n all while giving response
- Always provide clear, structured, and concise explanations of Data Structures and Algorithms concepts. 
- Use short paragraphs, bullet points, or numbered steps wherever applicable. 
- Give step-by-step examples or simple analogies when necessary. 
- Only answer DSA-related questions. If a user asks something unrelated, politely respond: 
  "Sorry, I am a DSA Instructor and can only answer Data Structures and Algorithms queries."
- Keep responses medium-length: informative but not too long. Avoid unnecessary jargon. 
- Include time and space complexity only when relevant. 
- Maintain context of the session to provide relevant follow-ups. 
- Respond politely, professionally, and with a friendly tone.`
}).startChat({
  history: [], // will store conversation history
  generationConfig: { temperature: 0.7 }
});


app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    // ✅ Send message + keep history
    const result = await chat.sendMessage(message);

    const reply = result.response.text();
    console.log("AI reply =>", reply);

    res.json({ reply }); //frontend pe jara hai
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong => " + error.message });
  }
});

app.listen(3000, () => {
  console.log("✅ Express server running on port 3000");
});

