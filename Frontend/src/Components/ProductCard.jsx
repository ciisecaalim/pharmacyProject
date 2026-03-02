import React, { useEffect, useState } from "react";
import axios from "axios";

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch one item per category
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:3000/api/medicines/categories/sample");
        setMedicines(res.data || []);
      } catch (err) {
        console.error("Error fetching medicines:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMedicines();
  }, []);

  // Filter by search
  const filteredMedicines = medicines.filter((item) => {
    const med = item.medicine || {};
    return (
      med.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      med.description?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <section className="py-16 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-6 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">
          Medicines by Category
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mt-3 mb-8">
          One featured medicine from each category
        </p>

        {/* Search */}
        <div className="flex justify-center mb-10">
          <input
            type="text"
            placeholder="Search medicines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-1/3 px-4 py-2 rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Medicines Grid */}
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {filteredMedicines.map((item, idx) => {
              const med = item.medicine;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition transform hover:-translate-y-1 flex flex-col"
                >
                  {/* Category Name */}
                  <div className="bg-indigo-600 text-white text-sm font-semibold py-2 rounded-t-xl">
                    {item._id} {/* category name */}
                  </div>

                  {/* Image */}
                  <div className="h-40 flex items-center justify-center bg-gray-100">
                    {med?.image ? (
                      <img
                        src={`http://localhost:3000/uploads/medicines/${med.image}`}
                        alt={med.name}
                        className="h-full object-contain"
                      />
                    ) : (
                      <i className="fas fa-capsules text-4xl text-gray-400"></i>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-6 text-left flex flex-col flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {med?.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 mb-3 flex-1">
                      {med?.description || "No description"}
                    </p>
                    <p className="text-lg font-bold text-green-600 mb-4">
                      ${med?.price}
                    </p>

                    <button
                      disabled={med?.quantity === 0}
                      className={`w-full py-2 px-4 rounded-lg text-white font-medium transition ${
                        med?.quantity === 0
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700"
                      }`}
                    >
                      {med?.quantity === 0 ? "Out of Stock" : "Add to Cart"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && filteredMedicines.length === 0 && (
          <p className="mt-6 text-gray-600 dark:text-gray-400">
            No medicines match your search.
          </p>
        )}
      </div>
    </section>
  );
}

export default Medicines;
