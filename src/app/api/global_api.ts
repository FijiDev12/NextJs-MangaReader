import axios from "axios";

const globalAPI = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    headers: {
        Authorization: process.env.NEXT_PUBLIC_API_AUTH
    }
});

export default globalAPI;