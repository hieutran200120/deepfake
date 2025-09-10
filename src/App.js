import React, { useEffect, useState } from 'react';
import './App.css';
import Layout from './components/Layout';
import Text2Img from './pages/Text2Img';
import Img2Img from './pages/Img2Img';
import FaceSwap from './pages/FaceSwap';
import Detect from './pages/Detect';

function App() {
  const [activeTab, setActiveTab] = useState('txt2img');
  const [detectImageUrl, setDetectImageUrl] = useState('');

  useEffect(() => {
    const handler = (e) => {
      const url = e?.detail?.url || e?.detail || '';
      setDetectImageUrl(url || '');
      setActiveTab('detect');
    };
    window.addEventListener('set-detect-image', handler);
    return () => window.removeEventListener('set-detect-image', handler);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'txt2img':
        return <Text2Img />;
      case 'detect':
        return <Detect initialImageUrl={detectImageUrl} />;
      case 'img2img':
        return <Img2Img />;
      case 'faceswap':
        return <FaceSwap />;
      default:
        return <Text2Img />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default App;