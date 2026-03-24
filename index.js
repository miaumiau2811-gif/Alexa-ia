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
            text: "Hola, soy tu asistente con inteligencia artificial. Puedes preguntarme lo que quieras."
          },
          shouldEndSession: false
        }
      });
    }

    // 🔵 Cuando hacen una pregunta
    if (requestType === "IntentRequest") {
      const intent = req.body.request.intent;

      if (intent.name === "AskAIIntent") {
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
    }

    // fallback
    return res.json({
      version: "1.0",
      response: {
        outputSpeech: {
          type: "PlainText",
          text: "No entendí tu solicitud"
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