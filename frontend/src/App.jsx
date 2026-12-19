import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Planner from './pages/Planner';
import Itinerary from './pages/Itinerary';
import Dashboard from './pages/Dashboard';
import Tours from './pages/Tours';
import Auth from './pages/Auth';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="planner" element={<Planner />} />
            <Route path="itinerary/:id" element={<Itinerary />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="tours" element={<Tours />} />
            <Route path="login" element={<Auth />} />
            <Route path="signup" element={<Auth />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
