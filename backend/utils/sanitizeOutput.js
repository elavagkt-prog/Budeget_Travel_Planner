
const sanitizeOutput = (text) => {
    if (typeof text !== "string") {
        return "";
    }

    return text
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .trim();
};

export default sanitizeOutput;
