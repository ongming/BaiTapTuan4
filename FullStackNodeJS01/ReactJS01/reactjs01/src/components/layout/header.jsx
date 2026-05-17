import React, { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthContext from '../context/auth.context';

const Header = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { auth, setAuth } = useContext(AuthContext);

    const handleLogout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('currentUser');
        localStorage.removeItem('isLoggedIn');
        setAuth({
            isAuthenticated: false,
            user: {
                email: '',
                name: ''
            }
        });
        navigate('/');
    };

    const isActive = (path) => (location.pathname === path ? 'text-primary' : 'text-slate-600');

    return (
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
                    <span className="w-9 h-9 rounded-full bg-primary text-white grid place-items-center">GL</span>
                    GreenLeaf Books
                </Link>
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
                    <Link className={`hover:text-primary ${isActive('/')}`} to="/">Home</Link>
                    <Link className={`hover:text-primary ${isActive('/search')}`} to="/search">Search</Link>
                    <Link className="hover:text-primary" to="/search?sort=hot">Best Sellers</Link>
                    {auth.isAuthenticated && (
                        <Link className={`hover:text-primary ${isActive('/user')}`} to="/user">Users</Link>
                    )}
                </nav>
                <div className="flex items-center gap-3 text-sm">
                    {auth.isAuthenticated ? (
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                                {auth.user?.name || auth.user?.email}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="px-3 py-2 rounded-full bg-slate-900 text-white"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="px-4 py-2 rounded-full bg-slate-900 text-white">
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;