import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../components/context/auth.context';
import { PRODUCTS } from '../data/products';

const heroSlides = [
    {
        title: 'Read smarter, live brighter',
        desc: 'Curated books for skills and mindset.',
        cta: 'Explore now',
        link: '/search?category=ky-nang',
        image: 'https://picsum.photos/seed/banner1/1400/900'
    },
    {
        title: 'Stories that stay with you',
        desc: 'Literature that inspires every day.',
        cta: 'Browse novels',
        link: '/search?category=van-hoc',
        image: 'https://picsum.photos/seed/banner2/1400/900'
    },
    {
        title: 'Smart reads for young minds',
        desc: 'Playful learning for kids and families.',
        cta: 'For kids',
        link: '/search?category=thieu-nhi',
        image: 'https://picsum.photos/seed/banner3/1400/900'
    }
];

const formatPrice = (value) => new Intl.NumberFormat('vi-VN').format(value) + ' VND';

export const HomePage = () => {
    const navigate = useNavigate();
    const { auth, setAuth } = useContext(AuthContext);
    const [activeHero, setActiveHero] = useState(0);
    const [countdown, setCountdown] = useState('00:00:00');

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveHero((prev) => (prev + 1) % heroSlides.length);
        }, 4500);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const endTime = Date.now() + 1000 * 60 * 60 * 24;
        const timer = setInterval(() => {
            const diff = Math.max(0, endTime - Date.now());
            const hours = String(Math.floor(diff / 3600000)).padStart(2, '0');
            const minutes = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
            const seconds = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
            setCountdown(`${hours}:${minutes}:${seconds}`);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const newest = useMemo(() => {
        return [...PRODUCTS]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 8);
    }, []);

    const hot = useMemo(() => {
        return [...PRODUCTS]
            .sort((a, b) => b.soldCount - a.soldCount)
            .slice(0, 8);
    }, []);

    const userFallback = () => {
        const raw = localStorage.getItem('currentUser');
        return raw ? JSON.parse(raw) : null;
    };

    const profile = auth.isAuthenticated ? auth.user : userFallback();
    const displayName = profile?.name || profile?.fullName || profile?.email || '';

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
        navigate('/login');
    };

    const renderCard = (product) => (
        <article key={product.id} className="rounded-3xl bg-white p-4 border border-slate-200">
            <Link to={`/product-detail?id=${product.id}`} className="block">
                <div className="rounded-2xl overflow-hidden bg-slate-100">
                    <img src={product.images[0]} alt={product.name} className="w-full h-44 object-cover" />
                </div>
                <div className="mt-3">
                    <p className="text-xs text-slate-500">{product.categoryName}</p>
                    <h3 className="font-semibold">{product.name}</h3>
                    <p className="text-sm text-primary font-semibold mt-1">{formatPrice(product.price)}</p>
                </div>
            </Link>
            <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
                <span>Rating {product.rating}</span>
                <span>Sold {product.soldCount}</span>
            </div>
        </article>
    );

    const activeSlide = heroSlides[activeHero];

    return (
        <main className="relative">
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute -top-32 -right-24 w-80 h-80 bg-emerald-100 rounded-full blur-3xl" />
                <div className="absolute top-64 -left-24 w-72 h-72 bg-orange-100 rounded-full blur-3xl" />
            </div>

            <section className="relative max-w-6xl mx-auto px-4 pt-10 pb-8">
                <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6 items-stretch">
                    <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white min-h-[320px]">
                        <div className="absolute inset-0">
                            <img src={activeSlide.image} alt={activeSlide.title} className="w-full h-full object-cover opacity-70" />
                        </div>
                        <div className="relative z-10 h-full p-8 flex flex-col justify-between">
                            <div>
                                <p className="text-xs uppercase tracking-widest text-white/70">Weekly highlight</p>
                                <h1 className="text-3xl lg:text-4xl font-semibold mt-3">{activeSlide.title}</h1>
                                <p className="text-sm text-white/80 mt-3 max-w-sm">{activeSlide.desc}</p>
                            </div>
                            <div>
                                <Link to={activeSlide.link} className="inline-flex px-5 py-3 rounded-full bg-white text-slate-900 text-sm font-semibold">
                                    {activeSlide.cta}
                                </Link>
                            </div>
                        </div>
                        <div className="absolute bottom-6 left-6 flex gap-2">
                            {heroSlides.map((_, index) => (
                                <span
                                    key={index}
                                    className={`w-2.5 h-2.5 rounded-full ${index === activeHero ? 'bg-white' : 'bg-white/40'}`}
                                />
                            ))}
                        </div>
                    </div>
                    <div className="grid gap-4">
                        <div className="rounded-3xl bg-primary text-white p-6 flex flex-col justify-between">
                            <div>
                                <p className="uppercase tracking-widest text-xs">Member deal</p>
                                <h2 className="text-2xl font-semibold mt-2">Flash Sale 48h</h2>
                                <p className="text-sm text-white/80 mt-2">Up to 30% off for hot titles.</p>
                            </div>
                            <div className="flex items-center gap-3 mt-6">
                                <div className="bg-white/15 px-3 py-2 rounded-full text-sm">{countdown}</div>
                                <Link to="/search?sort=hot" className="px-4 py-2 rounded-full bg-white text-primary text-sm font-semibold">Shop now</Link>
                            </div>
                        </div>
                        <div className="rounded-3xl bg-white p-6 border border-slate-200">
                            <h3 className="text-lg font-semibold">Member Corner</h3>
                            {displayName ? (
                                <div className="mt-3">
                                    <p className="text-sm text-slate-600">Welcome back, {displayName}.</p>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="mt-4 px-4 py-2 rounded-full bg-slate-900 text-white text-sm"
                                    >
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-3">
                                    <p className="text-sm text-slate-600">Login to unlock member perks.</p>
                                    <div className="flex gap-2 mt-4">
                                        <Link to="/login" className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm">Login</Link>
                                        <Link to="/register" className="px-4 py-2 rounded-full bg-slate-100 text-slate-900 text-sm">Register</Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 py-8">
                <div className="grid md:grid-cols-3 gap-4">
                    {[
                        { tag: 'New season', title: 'Fresh arrivals weekly', desc: 'Curated reads for learning and life.' },
                        { tag: 'Free shipping', title: 'Orders over 300k', desc: 'Fast delivery in major cities.' },
                        { tag: 'Loyalty', title: 'Collect points', desc: 'Earn rewards every purchase.' }
                    ].map((item) => (
                        <div key={item.title} className="rounded-3xl bg-white p-6 border border-slate-200">
                            <p className="text-xs uppercase tracking-widest text-slate-500">{item.tag}</p>
                            <h3 className="text-xl font-semibold mt-2">{item.title}</h3>
                            <p className="text-sm text-slate-600 mt-2">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold">Newest picks</h2>
                    <Link to="/search?sort=newest" className="text-sm text-primary">View all</Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                    {newest.map(renderCard)}
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 py-8">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold">Best sellers</h2>
                    <Link to="/search?sort=hot" className="text-sm text-primary">View all</Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                    {hot.map(renderCard)}
                </div>
            </section>
        </main>
    );
};