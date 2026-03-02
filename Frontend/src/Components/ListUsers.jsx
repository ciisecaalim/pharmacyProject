import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const API_BASE = import.meta.env.VITE_API_URL;

function ListUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 5; // ✅ Users per page

  // ✅ Get token from localStorage
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  // ✅ Fetch all users (admin only)
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/api/customers`, {
        headers: getAuthHeaders(),
      });
      setUsers(res.data.customers || []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Change role
  const handleRoleChange = async (id, newRole) => {
    try {
      await axios.put(
        `${API_BASE}/api/customers/${id}/role`,
        { role: newRole },
        { headers: getAuthHeaders() }
      );
      toast.success("Role updated successfully ✅");
      fetchUsers(); // refresh list
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update role ❌");
    }
  };

  // ✅ Delete user
  const handleDelete = async (id) => {
    if (!confirm("⚠️ Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`${API_BASE}/api/customers/${id}`, {
        headers: getAuthHeaders(),
      });
      toast.success("User deleted 🗑️");
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to delete user ❌");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ Search filter
  const filteredUsers = useMemo(() => {
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );
  }, [users, search]);

  // ✅ Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / limit);
  const paginatedUsers = filteredUsers.slice((page - 1) * limit, page * limit);

  const roleBadge = (role) => {
    const colors = {
      customer: "bg-gray-200 text-gray-800",
      user: "bg-blue-100 text-blue-700",
      admin: "bg-green-100 text-green-700",
    };
    return (
      <span
        className={`px-3 py-1 text-xs font-semibold rounded-full ${
          colors[role] || "bg-gray-200 text-gray-800"
        }`}
      >
        {role}
      </span>
    );
  };

  return (
    <div className="max-w-6xl mx-auto mt-20 sm:ml-10">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white p-6 rounded-t-lg shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">👥 Manage Users</h2>
          <p className="text-sm opacity-90">View, search, update roles, or delete users</p>
        </div>
        {/* Search bar */}
        <input
          type="text"
          placeholder="🔍 Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // reset to first page on new search
          }}
          className="px-4 py-2 rounded-lg text-gray-800 focus:ring-2 focus:ring-indigo-300 w-full md:w-72"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-900 shadow-lg rounded-b-lg p-4 overflow-x-auto">
        {loading ? (
          <p className="text-center text-gray-500">Loading users...</p>
        ) : (
          <>
            <table className="w-full border-collapse">
              <thead className="bg-gray-100 dark:bg-gray-800 sticky top-0">
                <tr className="text-left">
                  <th className="p-3">#</th>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((u, idx) => (
                    <tr
                      key={u._id || u.id}
                      className="border-t hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                      <td className="p-3 font-medium text-gray-500">
                        {(page - 1) * limit + idx + 1}
                      </td>

                      {/* User Info with Avatar */}
                      <td className="p-3 flex items-center gap-3">
                        <img
                          src={
                            u.image
                              ? `${API_BASE}/${u.image}`
                              : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                  u.name || "User"
                                )}&background=4F46E5&color=fff`
                          }
                          alt={u.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <span className="font-semibold text-gray-800 dark:text-gray-100">
                          {u.name}
                        </span>
                      </td>

                      <td className="p-3 text-gray-700 dark:text-gray-300">
                        {u.email}
                      </td>
                      <td className="p-3 text-gray-700 dark:text-gray-300">
                        {u.phone}
                      </td>
                      <td className="p-3">{roleBadge(u.role)}</td>

                      {/* Actions */}
                      <td className="p-3 flex items-center gap-3">
                        {/* Role Dropdown */}
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(u._id || u.id, e.target.value)
                          }
                          className="border rounded px-2 py-1 focus:ring focus:ring-indigo-300 text-sm"
                        >
                          <option value="customer">Customer</option>
                    
                          <option value="admin">Admin</option>
                        </select>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(u._id || u.id)}
                          className="text-red-600 hover:text-red-800 transition"
                          title="Delete user"
                        >
                          <i className="fas fa-trash text-lg" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="p-6 text-center text-gray-500 italic"
                    >
                      No users found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-6">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
                >
                  ◀ Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`px-3 py-1 rounded ${
                      page === i + 1
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-200 hover:bg-gray-300"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
                >
                  Next ▶
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ListUsers;
