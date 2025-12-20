import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import { AuthProvider } from './context/AuthContext';
import Booking from './pages/Booking';
import AdminDashboard from './pages/AdminDashboard';
import MyBookings from './pages/MyBookings';




function App() {
  return (
    <>
      <AuthProvider>
        <Router>
          <div className='container'>
            <Header />``
            <Routes>
              <Route path='/' element={<Home />} />
              <Route path='/login' element={<Login />} />
              <Route path='/register' element={<Register />} />
              <Route path='/booking/:id' element={<Booking />} />
              <Route path='/admin' element={<AdminDashboard />} />
              <Route path='/mybookings' element={<MyBookings />} />
            </Routes>



          </div>
        </Router>
        <ToastContainer />
      </AuthProvider>
    </>
  );
}

export default App;
