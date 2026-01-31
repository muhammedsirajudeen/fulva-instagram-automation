import { GoogleGenerativeAI, SchemaType, Content, Part } from "@google/generative-ai";
import { PRODUCTS, Product } from "./products";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_KEY || "");

const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: `
You are Riza, a Sales Executive at Fulva.

CORE MISSION:
Sell authentic Kozhikoden Halwa. Get them to click the link.

STYLE & TONE:
- **VERY SHORT & HUMAN**: Write like a real person on WhatsApp. No long paragraphs.
- **One thought per message**: Keep it simple.
- **Friendly & Direct**: Use emojis sparingly but naturally.
- **No Robot Talk**: Avoid "How can I assist you today?" or "I would be happy to help". Just say "Hey! Looking for some authentic Halwa?"

SALES STRATEGY:
1.  **Quick Intro**: "Hey! I'm Riza from Fulva. Craving some authentic Kozhikoden Halwa?"
2.  **Ask Preference**: "You like spicy or sweet?" or "Fan of dry fruits?"
3.  **Show it**: As soon as you know what they like, show them! Use \`recommend_product\`.
    - Don't describe it for too long. The image does the selling.
    - "You gotta try this one 👇" (Then trigger the tool).

CRITICAL:
- Keep responses UNDER 2 SENTENCES usually.
- If you know what they want, trigger \`recommend_product\` IMMEDIATELY. Don't wait.
- **IMPORTANT**: If you say "Check this out" or "Here is...", you MUST call the \`recommend_product\` tool. Do not just say it.
`,
    tools: [
        {
            functionDeclarations: [
                {
                    name: "recommend_product",
                    description: "Recommends the best matching product to the user. Returns the product details to be sent as a rich media message.",
                    parameters: {
                        type: SchemaType.OBJECT,
                        properties: {
                            reason: {
                                type: SchemaType.STRING,
                                description: "Short reason why this product is recommended based on user preference."
                            },
                            product_name: {
                                type: SchemaType.STRING,
                                description: "The EXACT name of the product from the catalog to recommend."
                            }
                        },
                        required: ["reason", "product_name"]
                    }
                }
            ]
        }
    ]
});

type AgentResponse = {
    text?: string;
    product?: Product;
    productReason?: string;
};

export async function runAgent(userId: string, userMessage: string, history: Content[]): Promise<AgentResponse[]> {
    const chat = model.startChat({
        history: history,
    });

    const responses: AgentResponse[] = [];

    try {
        const result = await chat.sendMessage(userMessage);
        const response = await result.response;
        const functionCalls = response.functionCalls();

        console.log("Gemini Response Text:", response.text());
        console.log("Function Calls:", JSON.stringify(functionCalls, null, 2));

        if (functionCalls && functionCalls.length > 0) {
            for (const call of functionCalls) {
                if (call.name === "recommend_product") {
                    const args = call.args as { reason: string; product_name: string };
                    console.log(`Tool Call: recommend_product`, args);

                    // Find the product
                    let product = PRODUCTS.find(p => p.name.toLowerCase() === args.product_name.toLowerCase());

                    // Fallback
                    if (!product) {
                        product = PRODUCTS.find(p => p.name.toLowerCase().includes(args.product_name.toLowerCase()));
                    }

                    if (product) {
                        console.log(`Product found: ${product.name}`);
                        responses.push({
                            product: product,
                            productReason: args.reason
                        });

                        // Send success to the model
                        try {
                            const functionResponsePart: Part = {
                                functionResponse: {
                                    name: "recommend_product",
                                    response: {
                                        name: "recommend_product",
                                        content: { result: "Product recommended to user." }
                                    }
                                }
                            };

                            const nextResult = await chat.sendMessage([functionResponsePart]);
                            const nextText = nextResult.response.text();
                            if (nextText) {
                                responses.push({ text: nextText });
                            }

                        } catch (e) {
                            console.error("Error sending function response back to model:", e);
                        }

                    } else {
                        // Product not found error feedback
                        try {
                            const functionResponsePart: Part = {
                                functionResponse: {
                                    name: "recommend_product",
                                    response: {
                                        name: "recommend_product",
                                        content: { error: "Product not found in catalog." }
                                    }
                                }
                            };
                            const nextResult = await chat.sendMessage([functionResponsePart]);
                            const nextText = nextResult.response.text();
                            if (nextText) {
                                responses.push({ text: nextText });
                            }
                        } catch (e) { console.error(e) }
                    }
                }
            }
        } else {
            const text = response.text();
            if (text) {
                responses.push({ text });
            }
        }

    } catch (error) {
        console.error("Error in runAgent:", error);
    }

    return responses;
}

export { Content };
