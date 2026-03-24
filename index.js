require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

app.post("/alexa", async (req, res) => {
  try {
    const requestType = req.body.request.type;

    // 🟢 Cuando abren la skill
    if (requestType === "LaunchRequest") {
      return res.json({
        version: "1.0",
        response: {
          outputSpeech: {
            type: "PlainText",
            text: "Hola, soy tu asistente personal con inteligencia artificial. Puedes preguntarme lo que quieras o pedirme ayuda en otros idiomas."
          },
          shouldEndSession: false
        }
      });
    }

    // 🔵 Cuando hacen una pregunta
    if (requestType === "IntentRequest") {
      const intent = req.body.request.intent;

      if (intent.name === "AskAIIntent") {

        const userQuery = intent.slots?.consulta?.value;

        // ⚠️ Si no entendió la pregunta
        if (!userQuery) {
          return res.json({
            version: "1.0",
            response: {
              outputSpeech: {
                type: "PlainText",
                text: "No entendí bien tu pregunta. Intenta decir por ejemplo: dime seguido de lo que quieres saber."
              },
              shouldEndSession: false
            }
          });
        }

        // 🧠 Llamada a la IA
        const aiResponse = await axios.post(
          "https://api.openai.com/v1/chat/completions",
          {
            model: "gpt-4.1-mini",
            messages: [
              {
                role: "system",
                content:
                  "Eres un asistente personal inteligente. Respondes preguntas, ayudas con información general, puedes traducir, explicar temas y conversar de forma clara, útil y natural."
              },
              {
                role: "user",
                content: userQuery
              }
            ],
            max_tokens: 150
          },
          {
            headers: {
              Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
              "Content-Type": "application/json"
            }
          }
        );

        const reply = aiResponse.data.choices[0].message.content;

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
    }

    // 🔻 Fallback general
    return res.json({
      version: "1.0",
      response: {
        outputSpeech: {
          type: "PlainText",
          text: "No entendí tu solicitud, intenta preguntarme algo diferente."
        }
      }
    });

  } catch (error) {
    console.log("ERROR:", error);

    return res.json({
      version: "1.0",
      response: {
        outputSpeech: {
          type: "PlainText",
          text: "Hubo un error al procesar tu solicitud."
        }
      }
    });
  }
});

// Ruta base para verificar servidor
app.get("/", (req, res) => {
  res.send("Servidor activo");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor corriendo en puerto " + PORT));