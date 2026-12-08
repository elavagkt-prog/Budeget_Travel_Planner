
import ai from "../config/gemini.js";
import sanitizeOutput from "../utils/sanitizeOutput.js";

export const askAI = async (req, res) => {
    try {
        const { question, history = [] } = req.body;

        if (
            !question ||
            typeof question !== "string" ||
            !question.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a question"
            });
        }

        if (!Array.isArray(history) || history.length > 20) {
            return res.status(400).json({
                success: false,
                message: "Invalid chat history"
            });
        }

        const validHistory = history
            .filter(msg =>
                msg &&
                ["user", "model"].includes(msg.role) &&
                typeof msg.text === "string" &&
                msg.text.trim().length > 0
            )
            .slice(-20)
            .map(msg => ({
                role: msg.role,
                parts: [{ text: msg.text.slice(0, 4000) }]
            }));

        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",

            contents: [
                ...validHistory,
                {
                    role: "user",
                    parts: [{ text: question.trim() }]
                }
            ],

            config: {
                systemInstruction: `
                    You are TravelMate AI, an intelligent travel assistant
                    for a Budget-Friendly Travel Planner application.

                    Your responsibilities:
                    1. Help users plan budget-friendly trips.
                    2. Suggest tourist places and destinations.
                    3. Suggest food, accommodation and transportation options.
                    4. Calculate estimated travel budgets.
                    5. Create day-wise travel itineraries.
                    6. Provide useful travel tips.
                    7. Support Tamil and English languages.

                    Always answer in the language used by the user.

                    Keep answers clear, friendly and well structured.

                    Give approximate costs and mention that prices may change.

                    Do not claim that hotel availability, live weather,
                    ticket prices or bookings are verified unless actual
                    live data is available.

                    If a question is unrelated to travel planning,
                    politely explain that you are a travel assistant
                    and redirect the user to travel-related questions.
                `
            }
        });

        const answer = sanitizeOutput(response.text);

        if (!answer) {
            return res.status(502).json({
                success: false,
                message: "AI could not generate a response. Please try again."
            });
        }

        return res.status(200).json({
            success: true,
            answer
        });

    } catch (error) {
    console.error("Gemini API Error:", error);

    return res.status(500).json({
        success: false,
        message: error.message || "Unable to generate AI response"
    });
}
};
