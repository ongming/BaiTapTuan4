import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, PRODUCTS } from '../data/products';

const formatPrice = (value) => new Intl.NumberFormat('vi-VN').format(value) + ' VND';

const priceRanges = [
    { label: '0 - 100k', value: '0-100' },
    { label: '100k - 200k', value: '100-200' },
    { label: '200k+', value: '200-999' }
];

export const SearchPage = () => {
    const [params] = useSearchParams();
    const keywordParam = params.get('q') || '';
    const categoryParam = params.get('category') || '';
    const sortParam = params.get('sort') || 'newest';

    const [keyword, setKeyword] = useState(keywordParam);
    const [selectedCategories, setSelectedCategories] = useState(categoryParam ? [categoryParam] : []);
    const [selectedAuthors, setSelectedAuthors] = useState([]);
    const [selectedColors, setSelectedColors] = useState([]);
    const [selectedPrices, setSelectedPrices] = useState([]);
    const [selectedRatings, setSelectedRatings] = useState([]);
    const [saleOnly, setSaleOnly] = useState(false);
    const [stockOnly, setStockOnly] = useState(false);
    const [sort, setSort] = useState(sortParam);
    const [page, setPage] = useState(1);

    const authors = useMemo(() => [...new Set(PRODUCTS.map((item) => item.author))], []);
    const colors = useMemo(() => {
        const list = PRODUCTS.flatMap((item) => item.colors || []);
        return [...new Set(list)].filter(Boolean);
    }, []);

    const filtered = useMemo(() => {
        const normalizedKeyword = keyword.trim().toLowerCase();
        const filteredList = PRODUCTS.filter((item) => {
            const matchKeyword = !normalizedKeyword || item.name.toLowerCase().includes(normalizedKeyword);
            const matchCategory = !selectedCategories.length || selectedCategories.includes(item.category);
            const matchAuthor = !selectedAuthors.length || selectedAuthors.includes(item.author);
            const matchColor = !selectedColors.length || (item.colors || []).some((color) => selectedColors.includes(color));
            const matchSale = !saleOnly || item.isSale;
            const matchStock = !stockOnly || item.stock > 0;

            const matchPrice = !selectedPrices.length || selectedPrices.some((range) => {
                const [min, max] = range.split('-').map(Number);
                const priceInRange = item.price >= min * 1000 && item.price < max * 1000;
                return priceInRange;
            });

            const matchRating = !selectedRatings.length || selectedRatings.some((rating) => item.rating >= rating);

            return matchKeyword && matchCategory && matchAuthor && matchColor && matchSale && matchStock && matchPrice && matchRating;
        });

        const sorted = [...filteredList];
        if (sort === 'hot') {
            sorted.sort((a, b) => b.soldCount - a.soldCount);
        } else if (sort === 'price-asc') {
            sorted.sort((a, b) => a.price - b.price);
        } else if (sort === 'price-desc') {
            sorted.sort((a, b) => b.price - a.price);
        } else if (sort === 'rating') {
            sorted.sort((a, b) => b.rating - a.rating);
        } else {
            sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return sorted;
    }, [keyword, selectedCategories, selectedAuthors, selectedColors, selectedPrices, selectedRatings, saleOnly, stockOnly, sort]);

    const pageSize = 6;
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const paginated = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const toggleSelection = (value, list, setter) => {
        if (list.includes(value)) {
            setter(list.filter((item) => item !== value));
        } else {
            setter([...list, value]);
        }
        setPage(1);
    };

    const clearFilters = () => {
        setKeyword('');
        setSelectedCategories([]);
        setSelectedAuthors([]);
        setSelectedColors([]);
        setSelectedPrices([]);
        setSelectedRatings([]);
        setSaleOnly(false);
        setStockOnly(false);
        setSort('newest');
        setPage(1);
    };

    return (
        <main className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col lg:flex-row gap-6">
                <aside className="lg:w-72 bg-white border border-slate-200 rounded-3xl p-5">
                    <div className="mb-4">
                        <label className="text-xs text-slate-500">Keyword</label>
                        <input
                            value={keyword}
                            onChange={(event) => setKeyword(event.target.value)}
                            className="mt-2 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm"
                            placeholder="Search title"
                        />
                    </div>

                    <div className="mb-5">
                        <p className="text-xs text-slate-500">Category</p>
                        <div className="mt-2 space-y-2 text-sm">
                            {CATEGORIES.map((cat) => (
                                <label key={cat.id} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        value={cat.id}
                                        checked={selectedCategories.includes(cat.id)}
                                        onChange={() => toggleSelection(cat.id, selectedCategories, setSelectedCategories)}
                                    />
                                    {cat.name}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="mb-5">
                        <p className="text-xs text-slate-500">Price range</p>
                        <div className="mt-2 space-y-2 text-sm">
                            {priceRanges.map((range) => (
                                <label key={range.value} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        value={range.value}
                                        checked={selectedPrices.includes(range.value)}
                                        onChange={() => toggleSelection(range.value, selectedPrices, setSelectedPrices)}
                                    />
                                    {range.label}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="mb-5">
                        <p className="text-xs text-slate-500">Author</p>
                        <div className="mt-2 space-y-2 text-sm">
                            {authors.map((author) => (
                                <label key={author} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        value={author}
                                        checked={selectedAuthors.includes(author)}
                                        onChange={() => toggleSelection(author, selectedAuthors, setSelectedAuthors)}
                                    />
                                    {author}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="mb-5">
                        <p className="text-xs text-slate-500">Status</p>
                        <div className="mt-2 space-y-2 text-sm">
                            <label className="flex items-center gap-2">
                                <input type="checkbox" checked={saleOnly} onChange={() => setSaleOnly(!saleOnly)} />On sale
                            </label>
                            <label className="flex items-center gap-2">
                                <input type="checkbox" checked={stockOnly} onChange={() => setStockOnly(!stockOnly)} />In stock
                            </label>
                        </div>
                    </div>

                    <div className="mb-5">
                        <p className="text-xs text-slate-500">Rating</p>
                        <div className="mt-2 space-y-2 text-sm">
                            {[3, 4, 5].map((rating) => (
                                <label key={rating} className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        value={rating}
                                        checked={selectedRatings.includes(rating)}
                                        onChange={() => toggleSelection(rating, selectedRatings, setSelectedRatings)}
                                    />
                                    {rating}+ stars
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="mb-5">
                        <p className="text-xs text-slate-500">Color</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {colors.map((color) => (
                                <label key={color} className="px-3 py-1 rounded-full border border-slate-200 text-xs cursor-pointer">
                                    <input
                                        type="checkbox"
                                        value={color}
                                        checked={selectedColors.includes(color)}
                                        onChange={() => toggleSelection(color, selectedColors, setSelectedColors)}
                                    />
                                    {color}
                                </label>
                            ))}
                        </div>
                    </div>

                    <button onClick={clearFilters} className="w-full px-4 py-2 rounded-full bg-slate-100 text-sm">Clear filters</button>
                </aside>

                <section className="flex-1">
                    <div className="bg-white border border-slate-200 rounded-3xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-semibold">Search results</h1>
                            <p className="text-sm text-slate-500">{filtered.length} items</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-slate-500">Sort</label>
                            <select
                                value={sort}
                                onChange={(event) => setSort(event.target.value)}
                                className="rounded-2xl border border-slate-200 px-3 py-2 text-sm"
                            >
                                <option value="newest">Newest</option>
                                <option value="hot">Best sellers</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="rating">Top rating</option>
                            </select>
                        </div>
                    </div>

                    {paginated.length === 0 ? (
                        <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center text-sm text-slate-500 mt-4">
                            No results found. Try different filters.
                        </div>
                    ) : (
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                            {paginated.map((product) => (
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
                            ))}
                        </div>
                    )}

                    <div className="flex items-center justify-between mt-6 text-sm">
                        <button
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className="px-4 py-2 rounded-full bg-slate-100 disabled:opacity-50"
                        >
                            Prev
                        </button>
                        <span>
                            Page {currentPage} / {totalPages}
                        </span>
                        <button
                            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className="px-4 py-2 rounded-full bg-slate-100 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </section>
            </div>
        </main>
    );
};
