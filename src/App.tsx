import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import Login from '@/pages/Login';
import Chat from '@/pages/Chat';

function App() {
  return (
    <TooltipProvider delay={200}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}

export default App;
//comment
