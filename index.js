require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

app.post("/alexa", async (req, res) => {
  try {
    const intent = req.body.request.intent;

    if (intent && intent.name === "AskAIIntent") {
      const userQuery = intent.slots.consulta.value;

      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4.1-mini",
          messages: [
            {
              role: "system",
              content: "Eres un fisioterapeuta experto que da respuestas claras y útiles."
            },
            {
              role: "user",
              content: userQuery
            }
          ],
          max_tokens: 100
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );

      const reply = response.data.choices[0].message.content;

      return res.json({
        version: "1.0",
        response: {
          outputSpeech: {
            type: "PlainText",
            text: reply
          },
          shouldEndSession: false
        }
      });
    }

    return res.json({
      version: "1.0",
      response: {
        outputSpeech: {
          type: "PlainText",
          text: "No entendí tu pregunta"
        }
      }
    });

  } catch (error) {
    console.log(error);
    return res.json({
      version: "1.0",
      response: {
        outputSpeech: {
          type: "PlainText",
          text: "Error con la IA"
        }
      }
    });
  }
});

app.get("/", (req, res) => {
  res.send("Servidor activo");
});

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"));