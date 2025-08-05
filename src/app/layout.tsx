// src/app/layout.tsx (if using the app folder structure)
'use client';

import { Provider } from 'react-redux';
import store from './redux/store'; // Adjust path if necessary
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en">
            <body>
                <Provider store={store}>
                    {children}
                </Provider>
            </body>
        </html>
    );
}
