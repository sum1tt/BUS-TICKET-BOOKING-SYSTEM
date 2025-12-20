import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { FaBus, FaSignInAlt, FaUser, FaSignOutAlt } from 'react-icons/fa';

const Header = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const onLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <header className='header'>
            <div className='logo'>
                <Link to='/'>
                    <FaBus /> SmartBus
                </Link>
            </div>
            <ul>
                {user ? (
                    <>
                        <li>
                            <span className="user-name">Hello, {user.name}</span>
                        </li>
                        {user.isAdmin && (
                            <li>
                                <Link to='/admin'>Admin</Link>
                            </li>
                        )}
                        <li>
                            <Link to='/mybookings'>My Bookings</Link>
                        </li>
                        <li>
                            <button className='btn' onClick={onLogout}>
                                <FaSignOutAlt /> Logout
                            </button>
                        </li>
                    </>
                ) : (
                    <>
                        <li>
                            <Link to='/login'>
                                <FaSignInAlt /> Login
                            </Link>
                        </li>
                        <li>
                            <Link to='/register'>
                                <FaUser /> Register
                            </Link>
                        </li>
                    </>
                )}
            </ul>
        </header>
    );
};

export default Header;
