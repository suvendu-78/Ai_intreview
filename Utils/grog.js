import Groq from "groq-sdk";
const groq = () => {
    const apiKey = process.env.AI_Api_key?.trim();
    if (!apiKey) {
        throw new Error("AI_Api_key is missing or empty in environment variables");
    }
    return new Groq({
        apiKey,
    });
};
export default groq;
//# sourceMappingURL=grog.js.map