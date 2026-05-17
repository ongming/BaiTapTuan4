import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PRODUCTS } from '../data/products';

const formatPrice = (value) => new Intl.NumberFormat('vi-VN').format(value) + ' VND';

export const ProductDetailPage = () => {
    const [params] = useSearchParams();
    const swiperRef = useRef(null);
    const [qty, setQty] = useState(1);

    const productId = Number(params.get('id')) || PRODUCTS[0]?.id;
    const product = useMemo(() => PRODUCTS.find((item) => item.id === productId) || PRODUCTS[0], [productId]);

    useEffect(() => {
        if (!product) return;
        setQty(1);
    }, [productId]);

    useEffect(() => {
        if (!product || !window.Swiper) return;
        if (product.images.length <= 1) return;

        if (swiperRef.current) {
            swiperRef.current.destroy(true, true);
        }

        swiperRef.current = new window.Swiper('.product-swiper', {
            loop: true,
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev'
            }
        });

        return () => {
            if (swiperRef.current) {
                swiperRef.current.destroy(true, true);
            }
        };
    }, [product]);

    if (!product) {
        return (
            <main className="max-w-6xl mx-auto px-4 py-10">
                <p className="text-sm text-slate-500">Product not found.</p>
            </main>
        );
    }

    const stockLabel = product.stock > 0 ? 'Con hang' : 'Het hang';
    const stockClass = product.stock > 0 ? 'text-emerald-600' : 'text-rose-600';
    const warning = product.stock > 0 && product.stock <= 5 ? 'Sap het hang' : '';

    const similar = PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);

    return (
        <main className="max-w-6xl mx-auto px-4 py-8">
            <div className="text-xs text-slate-500">
                <Link to="/" className="hover:text-primary">Home</Link> /{' '}
                <Link to={`/search?category=${product.category}`} className="hover:text-primary">{product.categoryName}</Link> /{' '}
                <span>{product.name}</span>
            </div>

            <section className="grid lg:grid-cols-2 gap-8 mt-4">
                <div className="rounded-3xl overflow-hidden bg-slate-100">
                    <div className="product-swiper swiper">
                        <div className="swiper-wrapper">
                            {product.images.map((image, index) => (
                                <div className="swiper-slide" key={index}>
                                    <img src={image} alt={product.name} className="w-full h-[360px] object-cover" />
                                </div>
                            ))}
                        </div>
                        {product.images.length > 1 && (
                            <>
                                <div className="swiper-button-prev"></div>
                                <div className="swiper-button-next"></div>
                            </>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-slate-200">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">{product.categoryName}</span>
                        {product.isNew && <span className="px-2 py-1 rounded-full bg-sky-50 text-sky-700">New</span>}
                        {product.isSale && <span className="px-2 py-1 rounded-full bg-orange-50 text-orange-700">Sale</span>}
                    </div>
                    <h1 className="text-3xl font-semibold mt-3">{product.name}</h1>
                    <p className="text-sm text-slate-600 mt-2">{product.description}</p>
                    <div className="mt-4 flex items-center gap-3">
                        <p className="text-2xl font-semibold text-primary">{formatPrice(product.price)}</p>
                        <p className="text-sm text-slate-400 line-through">{formatPrice(product.originalPrice)}</p>
                    </div>
                    <div className="mt-4 text-sm text-slate-600 flex flex-wrap gap-4">
                        <span>Rating {product.rating} ({product.reviewCount})</span>
                        <span>Da ban {product.soldCount}</span>
                        <span className={stockClass}>{stockLabel}</span>
                    </div>
                    {warning && <p className="text-xs text-amber-600 mt-1">{warning}</p>}

                    <div className="mt-6">
                        <p className="text-xs text-slate-500">So luong</p>
                        <div className="flex items-center gap-3 mt-2">
                            <button
                                type="button"
                                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                                className="w-10 h-10 rounded-full border border-slate-200"
                            >
                                -
                            </button>
                            <span className="text-lg font-semibold">{qty}</span>
                            <button
                                type="button"
                                onClick={() => setQty((prev) => Math.min(product.stock || 1, prev + 1))}
                                className="w-10 h-10 rounded-full border border-slate-200"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <div className="mt-6 flex gap-3">
                        <button className="flex-1 px-4 py-3 rounded-full bg-slate-900 text-white text-sm">Add to cart</button>
                        <Link to="/search" className="px-4 py-3 rounded-full bg-slate-100 text-slate-900 text-sm">Back</Link>
                    </div>

                    <div className="mt-6 text-xs text-slate-500">
                        <p>Tac gia: {product.author}</p>
                        <p>Tags: {product.tags.join(', ')}</p>
                    </div>
                </div>
            </section>

            <section className="mt-10">
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold">San pham tuong tu</h2>
                    <Link to="/search" className="text-sm text-primary">View all</Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                    {similar.map((item) => (
                        <article key={item.id} className="rounded-3xl bg-white p-4 border border-slate-200">
                            <Link to={`/product-detail?id=${item.id}`} className="block">
                                <div className="rounded-2xl overflow-hidden bg-slate-100">
                                    <img src={item.images[0]} alt={item.name} className="w-full h-44 object-cover" />
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-slate-500">{item.categoryName}</p>
                                    <h3 className="font-semibold">{item.name}</h3>
                                    <p className="text-sm text-primary font-semibold mt-1">{formatPrice(item.price)}</p>
                                </div>
                            </Link>
                        </article>
                    ))}
                </div>
            </section>
        </main>
    );
};
