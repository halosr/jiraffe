import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/index.css';
import App from '@/App.tsx';
import createStore from '@/store/store.ts';
import { logoutUser } from '@/store/actions/profile.action';
import { getSession } from '@/utils/session.utils';
import axios from 'axios';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';

const store = createStore({ profile: getSession()?.profile });

// An authenticated request refused with 401 means the session has ended
axios.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
        store.dispatch(logoutUser());
    }
    return Promise.reject(error);
});

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <Provider store={store}>
                <App />
            </Provider>
        </BrowserRouter>
    </StrictMode>
);
