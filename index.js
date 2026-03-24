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

    // 🔵 Cuando hacen una petición
    if (requestType === "IntentRequest") {
      const intent = req.body.request.intent;

      if (intent.name === "AskAIIntent") {

        // 🔥 Captura robusta del texto del usuario
        let userQuery = intent.slots?.consulta?.value;

        // 🔥 Fallback si Alexa no detecta bien el slot
        if (!userQuery) {
          userQuery =
            req.body.request?.intent?.slots?.consulta?.resolutions?.resolutionsPerAuthority?.[0]?.values?.[0]?.value?.name ||
            req.body.request?.intent?.slots?.consulta?.value ||
            "Saluda y pregunta en qué puedes ayudar";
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
                  "Eres un asistente personal inteligente. Ayudas con información general, resuelves dudas, traduces idiomas y conversas de forma clara, natural y útil."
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

    // 🔻 Fallback general (si algo raro pasa)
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
    console.log("ERROR:", error?.response?.data || error.message);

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

// 🧪 Ruta base para verificar servidor
app.get("/", (req, res) => {
  res.send("Servidor activo");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Servidor corriendo en puerto " + PORT));