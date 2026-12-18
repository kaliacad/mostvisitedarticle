import ReactDOM from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import '../styles/index.css';
import router from './routers/router.jsx';
import i18n from './i18n/i18n.js';

const updateDir = () => {
    document.documentElement.dir = i18n.dir();
    document.documentElement.lang = i18n.language;
};

updateDir();
i18n.on('languageChanged', updateDir);

ReactDOM.createRoot(document.getElementById('root')).render(<RouterProvider router={router} />);
