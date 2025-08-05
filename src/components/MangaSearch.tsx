'use client';
import React, { useState, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/redux/hook'; // Assuming you have hooks
import { fetchMangaByTitle } from '../app/redux/slice/mangaSlice';
import {
	Box,
	Container,
	Typography,
	Button,
	Dialog,
	DialogTitle,
	DialogContent,
	DialogContentText,
	DialogActions,
	Slide,
	Table,
	TableContainer,
	Paper,
	TableCell,
	TableBody,
	TableHead,
	TableRow,
	TablePagination,
    TextField
} from "@mui/material";
const MangaSearch = () => {
    const [title, setTitle] = useState('');
    const dispatch = useAppDispatch();
    const { mangaData, loading, error } = useAppSelector((state) => state.manga);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);
  
    if (!isClient) return null;
    const handleSearch = () => {
        if (title) {
            dispatch(fetchMangaByTitle(title));
        }
    };

    return (
        <Box>
            <TextField
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Search manga..."
            />
            <Button onClick={handleSearch} disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
            </Button>
            {error && <p style={{ color: 'red' }}>Error: {error}</p>}
            {mangaData && (
                <Box>
                    <Typography variant='h6'>Results:</Typography>
                    <Typography>{JSON.stringify(mangaData, null, 2)}</Typography>
                </Box>
            )}
        </Box>
    );
};

export default MangaSearch;
