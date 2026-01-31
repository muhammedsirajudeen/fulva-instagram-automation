import axios from 'axios';

const url = "https://graph.instagram.com/v21.0/me/messages";
const token = "IGAAhsNcgbxShBZAGFodWJ0WnIxZAmx4ZATdVT0ZAZAdjhoTGg5R1ZAFRWQ1R2VpcW1WMEV4VVZA1NmJyeDVrM0M5Y05SVUh4ellZAVXBvSGFwbGkyeVNWRkZAoWUZALcFl0anJyWlJRenpyemtjVkZA0c05OcDRka3J6SllFV2U3S2pPYXNJbwZDZD";

const data = {
    recipient: {
        id: "2197481653993344"
    },
    message: {
        text: "Good Morning!"
    }
};

async function sendMessage() {
    try {
        const response = await axios.post(url, data, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        console.log("Response:", response.data);
    } catch (error: any) {
        if (error.response) {
            console.error("Error Response:", error.response.data);
        } else {
            console.error("Error:", error.message);
        }
    }
}

sendMessage();
