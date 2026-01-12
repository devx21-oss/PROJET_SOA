require('dotenv').config();

async function testOpenAICompat2() {
    const apiKey = process.env.OPENAI_API_KEY;
    const baseURL = process.env.OPENAI_BASE_URL;
    const model = process.env.OPENAI_MODEL;

    console.log("Testing with:");
    console.log("BASE_URL:", baseURL);
    console.log("MODEL:", model);
    // Mask key structure verification
    console.log("API_KEY:", apiKey ? apiKey.substring(0, 5) + "..." : "MISSING");

    if (!apiKey || !baseURL || !model) {
        console.error("Missing environment variables!");
        return;
    }

    const url = baseURL.endsWith('/') ? baseURL + "chat/completions" : baseURL + "/chat/completions";

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: "user", content: "Hello, are you working?" }
                ],
                max_tokens: 10
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`Error ${response.status}: ${response.statusText}`);
            console.error("Details:", errorText);
        } else {
            const data = await response.json();
            console.log("Success!");
            console.log("Response:", JSON.stringify(data, null, 2));
        }
    } catch (err) {
        console.error("Request failed:", err.message);
    }
}

testOpenAICompat2();
