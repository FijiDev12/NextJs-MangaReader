'use server';
import { NextResponse } from 'next/server';
import axios from '../global_api';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { data } = body;
        console.log(data);
        const response = await axios.get(
            `${process.env.NEXT_PUBLIC_API_URL_MANGA_ORG}/manga?title=boruto`,
            {
                headers: {
                    'Content-Type': 'application/json',
                },
            }
        );

        return NextResponse.json(response.data);

    } catch (error: any) {
        const errorMessage = error.response?.data || { error: error.message };
        const errorStatus = error.response?.status || 500;
        return NextResponse.json(errorMessage, { status: errorStatus });
    }
}
