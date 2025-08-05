import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios, { AxiosError } from 'axios';

export interface MangaState {
    mangaData: any;
    loading: boolean;
    error: string | null;
}

const initialState: MangaState = {
    mangaData: null,
    loading: false,
    error: null,
};
// Async thunk to fetch manga
export const fetchMangaList = createAsyncThunk(
    'manga/fetchMangaList',
    async (title: string, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL_MANGA_ORG}/manga?title=${title}`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );
            return response.data;
        } catch (error: any) {
            const errorMessage = error.response?.data || error.message;
            return rejectWithValue(errorMessage);
        }
    }
);
// Async thunk to fetch manga
export const fetchMangaByTitle = createAsyncThunk(
    'manga/fetchByTitle',
    async (title: string, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `${process.env.NEXT_PUBLIC_API_URL_MANGA_ORG}/manga?title=${title}`,
                {
                    headers: {
                        'Content-Type': 'application/json',
                    },
                }
            );
            return response.data;
        } catch (error: any) {
            const errorMessage = error.response?.data || error.message;
            return rejectWithValue(errorMessage);
        }
    }
);

const mangaSlice = createSlice({
    name: 'manga',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchMangaByTitle.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMangaByTitle.fulfilled, (state, action) => {
                state.loading = false;
                state.mangaData = action.payload;
            })
            .addCase(fetchMangaByTitle.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export default mangaSlice.reducer;
