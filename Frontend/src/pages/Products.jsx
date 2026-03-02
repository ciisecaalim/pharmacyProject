import React, { useEffect, useState } from "react";
import axios from "axios";
import { addToCart } from "../utils/cart";
import Header from "../Components/Header";

const API_BASE = import.meta.env.VITE_API_URL; // ✅ from .env

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([{ name: "All", count: 0 }]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 8;

  // ✅ Track items added to cart
  const [addedItems, setAddedItems] = useState([]);

  // ✅ Normalize helper (always Title Case)
  const normalize = (str = "") =>
    str
      .toString()
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());

  // ✅ Fetch categories once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/medicines/categories/all`);
        const normalized = res.data.map((c) => ({
          name: normalize(c.name),
          count: c.count,
        }));
        const totalCount = normalized.reduce((a, b) => a + b.count, 0);
        setCategories([{ name: "All", count: totalCount }, ...normalized]);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

  // ✅ Fetch medicines
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${API_BASE}/api/medicines?page=${page}&limit=${limit}`
        );
        const medicines = res.data.medicines || [];
        setProducts(medicines);

        if (res.data.totalPages) {
          setTotalPages(res.data.totalPages);
        } else if (res.data.totalCount) {
          setTotalPages(Math.ceil(res.data.totalCount / limit));
        }
      } catch (err) {
        console.error("Error fetching medicines:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [page]);

  // ✅ Filter products
  const filteredProducts = products.filter((p) => {
    const matchCategory =
      selectedCategory === "All" ||
      normalize(p.category) === normalize(selectedCategory);

    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchCategory && matchSearch;
  });

  // ✅ Handle Add to Cart
  const handleAddToCart = (product) => {
    addToCart(product);
    setAddedItems((prev) => [...prev, product._id]);
  };

  return (
    <>
      <Header />

      <section className="py-20 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 sm:mt-8">
        <div className="max-w-7xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white">
              Explore Our <span className="text-green-500">Medicines</span>
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mt-3 text-lg">
              Browse through our wide range of healthcare products
            </p>
          </div>

          {/* Search + Category */}
          <div className="flex flex-col md:flex-row justify-center gap-4 mb-12 sm:mb-28">
            <input
              type="text"
              placeholder="🔍 Search medicines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full md:w-1/3 px-5 py-3 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm focus:ring-2 focus:ring-green-500"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full md:w-1/4 px-5 py-3 rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm focus:ring-2 focus:ring-green-500"
            >
              {categories.map((cat) => (
                <option
                  key={cat.name}
                  value={cat.name} // ✅ only normalized name
                  disabled={cat.name !== "All" && cat.count === 0}
                >
                  {cat.name} ({cat.count})
                </option>
              ))}
            </select>
          </div>

          {/* Medicines Grid */}
          {loading ? (
            <p className="text-center text-gray-500">Loading medicines...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
              {filteredProducts.map((product) => {
                const alreadyAdded = addedItems.includes(product._id);
                const outOfStock = product.quantity <= 0;
                return (
                  <div
                    key={product._id}
                    className="group bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-2xl transition transform hover:-translate-y-2 duration-500"
                  >
                    {/* Image */}
                    <div className="h-48 flex items-center justify-center bg-gray-100 rounded-t-2xl overflow-hidden">
                      {product.image ? (
                        <img
                          src={`${API_BASE}/uploads/medicines/${product.image}`}
                          alt={product.name}
                          className="h-full object-contain group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <i className="fas fa-capsules text-5xl text-gray-400"></i>
                      )}
                    </div>

                    {/* Info */}
                    <div className="p-6 text-center">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2">
                        {normalize(product.category) ||
                          "No description available"}
                      </p>

                      <div className="flex justify-center items-center gap-3 mb-5">
                        <span className="text-lg font-extrabold text-green-600">
                          ${product.price}
                        </span>
                        {outOfStock ? (
                          <span className="px-3 py-1 text-xs rounded-full bg-red-100 text-red-600 font-semibold">
                            Out of Stock
                          </span>
                        ) : (
                          <span className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-600 font-semibold">
                            In Stock
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={alreadyAdded || outOfStock}
                        className={`w-full py-3 px-5 rounded-xl text-white font-medium transition-all ${
                          outOfStock
                            ? "bg-gray-400 cursor-not-allowed"
                            : alreadyAdded
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-md"
                        }`}
                      >
                        {outOfStock
                          ? "Out of Stock"
                          : alreadyAdded
                          ? "Added"
                          : "Add to Cart"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!loading && filteredProducts.length === 0 && (
            <p className="mt-6 text-center text-gray-600 dark:text-gray-400">
              No medicines found.
            </p>
          )}

          {/* Pagination */}
          <div className="flex justify-center items-center gap-4 mt-12">
            <button
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="px-5 py-2 bg-gray-300 rounded-lg font-medium hover:bg-gray-400 transition disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-gray-700 dark:text-gray-300 font-semibold">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="px-5 py-2 bg-gray-300 rounded-lg font-medium hover:bg-gray-400 transition disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </>
  );
}

export default Products;
