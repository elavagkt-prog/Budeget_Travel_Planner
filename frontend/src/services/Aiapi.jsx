
import axios from "axios";

const API = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`,
    withCredentials: true
});

export const askAI = async (question, history = []) => {
    const response = await API.post("/ai/ask", {
        question,
        history
    });

    return response.data;
};

export default API;
