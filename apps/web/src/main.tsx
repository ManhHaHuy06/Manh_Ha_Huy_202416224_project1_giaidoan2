import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import { App } from './App';
import 'antd/dist/reset.css';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <ConfigProvider locale={viVN} theme={{ token: {
    colorPrimary: '#206b4b', borderRadius: 8, fontFamily: '"Segoe UI", system-ui, sans-serif',
  } }}>
    <BrowserRouter><App /></BrowserRouter>
  </ConfigProvider>,
);
