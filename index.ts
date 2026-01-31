import 'dotenv/config';
import express, { Request, Response } from 'express';
import axios from 'axios';
import bodyParser from 'body-parser';
import { runAgent, Content } from './agent';

const app = express();
const PORT = process.env.PORT || 3000;
const INSTAGRAM_TOKEN = process.env.INSTAGRAM_TOKEN;
const GEMINI_KEY = process.env.GEMINI_KEY;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN;

// Middleware to process JSON
app.use(bodyParser.json());

// Simple in-memory session store
const sessions = new Map<string, Content[]>();

let IG_USER_ID = 17841468459526242;

// Function to fetch Instagram Business Account ID
// async function getInstagramBusinessAccountId() {
//     try {
//         const response = await axios.get(`https://graph.facebook.com/v21.0/me?fields=instagram_business_account&access_token=${INSTAGRAM_TOKEN}`);
//         if (response.data && response.data.instagram_business_account) {
//             IG_USER_ID = response.data.instagram_business_account.id;
//             console.log(`Successfully fetched Instagram Business Account ID: ${IG_USER_ID}`);
//         } else {
//             console.error('Could not fetch Instagram Business Account ID. Ensure the Page Access Token is correct and links to an Instagram account.');
//         }
//     } catch (error: any) {
//         console.error('Error fetching Instagram Business Account ID:', error.response?.data || error.message);
//     }
// }

// // Initial fetch on startup
// if (INSTAGRAM_TOKEN) {
//     getInstagramBusinessAccountId();
// } else {
//     console.error('INSTAGRAM_TOKEN is missing in .env');
// }

// Root endpoint check
app.get('/', (req: Request, res: Response) => {
    res.send('Instagram Automation Server is running.');
});

// Meta Webhook Verification
app.get('/webhook', (req: Request, res: Response) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
        if (mode === 'subscribe' && token === VERIFY_TOKEN) {
            console.log('WEBHOOK_VERIFIED');
            res.status(200).send(challenge);
        } else {
            res.sendStatus(403);
        }
    } else {
        res.sendStatus(400);
    }
});

// Handle Webhook Events
app.post('/webhook', async (req: Request, res: Response) => {
    const body = req.body;

    // console.log('Received webhook event:', JSON.stringify(body, null, 2));

    if (body.object === 'instagram' || body.object === 'page') {
        body.entry?.forEach((entry: any) => {
            entry.messaging?.forEach(async (event: any) => {
                if (event.message && !event.message.is_echo) {
                    const senderId = event.sender.id;
                    const messageText = event.message.text;
                    console.log(`Received message from ${senderId}: ${messageText}`);

                    // Get or initialize history
                    let history = sessions.get(senderId) || [];

                    try {
                        // Run Agent
                        const agentResponses = await runAgent(senderId, messageText, history);

                        // Update history (Google Generative AI SDK handles history internally in startChat if we reused the chat object, 
                        // but here we are stateless per request so we pass history in and should implicitly update it? 
                        // correct way with stateless startChat is to append user message and model response to our list)

                        // Append User Message to stored history manually for next turn
                        history.push({ role: "user", parts: [{ text: messageText }] });

                        for (const resp of agentResponses) {
                            if (resp.text) {
                                // Add model text response to history
                                history.push({ role: "model", parts: [{ text: resp.text }] });

                                await axios.post(`https://graph.instagram.com/v21.0/me/messages`, {
                                    recipient: { id: senderId },
                                    message: { text: resp.text }
                                }, {
                                    headers: { Authorization: `Bearer ${INSTAGRAM_TOKEN}` }
                                });
                            }

                            if (resp.product) {
                                // Add model tool response/thought to history (simplified validation here, ideally strictly following gemini history format)
                                // For now, we assume the agent internal flow handles the tool history in the runAgent mostly, 
                                // but we need to persist it for the NEXT turn.
                                // NOTE: The current simple `runAgent` re-starts chat every time. 
                                // To properly maintain history with function calls, we need to be careful.
                                // For this MVP, we will just persist the 'text' parts. 
                                // If `runAgent` did a function call, it effectively "happened".
                                // Ideally, we should capture the FULL history from the chat object.

                                console.log(`Recommending: ${resp.product.name}`);

                                // Send Generic Template
                                await axios.post(`https://graph.instagram.com/v21.0/me/messages`, {
                                    recipient: { id: senderId },
                                    message: {
                                        attachment: {
                                            type: "template",
                                            payload: {
                                                template_type: "generic",
                                                elements: [
                                                    {
                                                        title: resp.product.name,
                                                        image_url: resp.product.imageUrl,
                                                        subtitle: resp.productReason || resp.product.description,
                                                        default_action: {
                                                            type: "web_url",
                                                            url: resp.product.productUrl,
                                                            webview_height_ratio: "tall",
                                                        },
                                                        buttons: [
                                                            {
                                                                type: "web_url",
                                                                url: resp.product.productUrl,
                                                                title: "View Product"
                                                            }
                                                        ]
                                                    }
                                                ]
                                            }
                                        }
                                    }
                                }, {
                                    headers: { Authorization: `Bearer ${INSTAGRAM_TOKEN}` }
                                });
                            }
                        }

                        // Update session store
                        sessions.set(senderId, history);

                        console.log('Agent response processed successfully');

                    } catch (error: any) {
                        console.error('Error processing agent:', JSON.stringify(error.response?.data || error.message, null, 2));
                    }
                }
            });
        });

        res.status(200).send('EVENT_RECEIVED');
    } else {
        res.sendStatus(404);
    }
});
app.get('/callback', (req, res) => {
    console.log(req)
    res.status(200).send('EVENT_RECEIVED');
})
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
