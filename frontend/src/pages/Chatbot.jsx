
import { useState, useRef, useEffect } from "react";
import {
    Send,
    Bot,
    User,
    Trash2,
    Sparkles,
    MapPin
} from "lucide-react";

import { askAI } from "../services/AIapi.jsx";

const Chatbot = () => {

    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);

    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, loading]);

    const handleSend = async (e) => {
        e.preventDefault();

        if (!question.trim() || loading) return;

        const userQuestion = question.trim();

        const history = messages.map((msg) => ({
            role: msg.sender === "user" ? "user" : "model",
            text: msg.text
        }));

        setMessages((prev) => [
            ...prev,
            {
                sender: "user",
                text: userQuestion
            }
        ]);

        setQuestion("");
        setLoading(true);

        try {
            const response = await askAI(
                userQuestion,
                history
            );

            setMessages((prev) => [
                ...prev,
                {
                    sender: "bot",
                    text: response.answer
                }
            ]);

        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    sender: "bot",
                    text:
                        error.response?.data?.message ||
                        "Unable to connect to TravelMate AI. Please try again."
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    const clearChat = () => {
        if (loading) return;

        setMessages([]);
        setQuestion("");
    };

    const suggestions = [
        "Plan a 2-day Ooty trip under ₹5000",
        "Suggest budget-friendly places in Kerala",
        "How can I reduce my travel expenses?",
        "Create a 3-day Kodaikanal itinerary"
    ];

    return (
        <main className="mx-auto max-w-5xl px-4 py-7">

            {/* Header */}
            <section className="rounded-3xl bg-gradient-to-r from-teal-800 to-emerald-600 p-6 text-white md:p-8">

                <div className="flex items-center gap-4">

                    <div className="rounded-2xl bg-white/20 p-4">
                        <Bot size={35} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            TravelMate AI
                        </h1>

                        <p className="mt-1 text-sm text-teal-100">
                            Your Personal AI Travel Assistant
                        </p>
                    </div>

                    <Sparkles className="ml-auto" size={28} />

                </div>

                <p className="mt-5 text-sm text-teal-50">
                    Discover destinations, plan your trips and manage
                    your travel budget with AI assistance.
                </p>

            </section>

            {/* Chat Container */}
            <section className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm">

                {/* Chat Header */}
                <div className="flex items-center justify-between border-b p-4">

                    <div>
                        <h2 className="font-bold text-slate-800">
                            AI Conversation
                        </h2>

                        <p className="mt-1 text-xs text-green-600">
                            ● Gemini AI Assistant
                        </p>
                    </div>

                    <button
                        onClick={clearChat}
                        disabled={loading || messages.length === 0}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-40"
                    >
                        <Trash2 size={17} />
                        Clear Chat
                    </button>

                </div>

                {/* Messages */}
                <div className="h-[450px] space-y-5 overflow-y-auto bg-slate-50 p-4 md:p-6">

                    {messages.length === 0 && (

                        <div className="flex min-h-full flex-col items-center justify-center text-center">

                            <div className="rounded-full bg-teal-100 p-5">
                                <MapPin
                                    size={38}
                                    className="text-teal-700"
                                />
                            </div>

                            <h3 className="mt-4 text-xl font-bold text-slate-800">
                                Hello, Traveller! 👋
                            </h3>

                            <p className="mt-2 max-w-md text-sm text-slate-500">
                                I'm TravelMate AI. Ask me anything about
                                your next trip. Let's plan your journey!
                            </p>

                            <div className="mt-6 grid w-full max-w-xl gap-3 sm:grid-cols-2">

                                {suggestions.map((item, index) => (

                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => setQuestion(item)}
                                        className="rounded-xl border bg-white p-3 text-left text-sm text-slate-700 transition hover:border-teal-500 hover:bg-teal-50"
                                    >
                                        ✨ {item}
                                    </button>

                                ))}

                            </div>

                        </div>

                    )}

                    {messages.map((msg, index) => (

                        <div
                            key={index}
                            className={`flex items-start gap-3 ${
                                msg.sender === "user"
                                    ? "justify-end"
                                    : "justify-start"
                            }`}
                        >

                            {msg.sender === "bot" && (

                                <div className="rounded-full bg-teal-100 p-2">
                                    <Bot
                                        size={20}
                                        className="text-teal-700"
                                    />
                                </div>

                            )}

                            <div
                                className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl p-4 text-sm leading-6 ${
                                    msg.sender === "user"
                                        ? "rounded-tr-none bg-teal-700 text-white"
                                        : "rounded-tl-none bg-white text-slate-800 shadow-sm"
                                }`}
                            >
                                {msg.text}
                            </div>

                            {msg.sender === "user" && (

                                <div className="rounded-full bg-slate-200 p-2">
                                    <User
                                        size={20}
                                        className="text-slate-700"
                                    />
                                </div>

                            )}

                        </div>

                    ))}

                    {loading && (

                        <div className="flex items-center gap-3">

                            <div className="rounded-full bg-teal-100 p-2">
                                <Bot
                                    size={20}
                                    className="text-teal-700"
                                />
                            </div>

                            <div className="rounded-xl bg-white p-4 text-sm text-slate-500 shadow-sm">
                                TravelMate AI is thinking...
                            </div>

                        </div>

                    )}

                    <div ref={bottomRef} />

                </div>

                {/* Input Form */}
                <form
                    onSubmit={handleSend}
                    className="flex gap-2 border-t bg-white p-4"
                >

                    <input
                        type="text"
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Ask anything about travel..."
                        disabled={loading}
                        className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                    />

                    <button
                        type="submit"
                        disabled={loading || !question.trim()}
                        className="flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                    >
                        <Send size={18} />

                        <span className="hidden sm:inline">
                            Send
                        </span>
                    </button>

                </form>

            </section>

            <p className="mt-3 text-center text-xs text-slate-400">
                AI-generated suggestions. Please verify travel
                information before making bookings.
            </p>

        </main>
    );
};

export default Chatbot;
