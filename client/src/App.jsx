import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Typing from './pages/Typing.jsx';
import Progress from './pages/Progress.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ComingSoon from './pages/ComingSoon.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Typing />} />
        <Route path="/learn" element={<ComingSoon title="Learn step by step" week="Week 2" />} />
        <Route path="/quiz" element={<ComingSoon title="Quiz time" week="Week 3" />} />
        <Route path="/tutor" element={<ComingSoon title="Ask the AI tutor" week="Week 5" />} />
        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <Progress />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
