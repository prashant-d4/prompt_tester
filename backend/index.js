const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware to handle cross-origin requests and parse incoming JSON data
app.use(cors());
app.use(express.json());

// Initialize the Groq client with your secret API key from the .env file
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// This is the API route that your React frontend will talk to  
app.post('/api/generate', async (req, res) => {
    const { prompt, temperature } = req.body;
    
    try {
        const chatCompletion = await groq.chat.completions.create({
    messages: [
        { role: 'system', content: 'You are a helpful assistant. Crucial rule: Never use LaTeX, math blocks, or formatting like $ or $$. Always express math, formulas, and steps using plain conversational text and standard numbers.' },
        { role: 'user', content: prompt }
    ],
    model: 'llama-3.3-70b-versatile', 
    temperature: parseFloat(temperature) || 0.7, 
});
        
       
        res.json({ 
            text: chatCompletion.choices[0]?.message?.content || '',
            usage: {
                promptTokens: chatCompletion.usage?.prompt_tokens || 0,
                responseTokens: chatCompletion.usage?.completion_tokens || 0
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start the server and listen on port 5000
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});