import React, { useState } from 'react';
import Axios from "../utils/Axios.js";
import { SummaryApi } from "../utils/SummaryApi.jsx";
import { useNavigate } from "react-router";
function Register() {
    const [formData, setFormData] = useState({ fullName: '', email: '', password: '', bio: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate()

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const response = await Axios({
                ...SummaryApi.Register,
                data: formData,
                headers: { "Content-Type": "application/json" }
            });
            if (response.data.success) {
                setSuccess(response.data.message);
                navigate("/login")
            }
        } catch (err) {
            if (err.response?.data?.message) setError(err.response.data.message);
            else setError("Something went wrong. Please try again.");
        }
    }

    return (
        <div className="max-w-md mx-auto mt-10 p-6 bg-gray-900 text-white rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold mb-6 text-center">Register</h2>
            {error && <p className="text-red-500 mb-4 text-center">{error}</p>}
            {success && <p className="text-green-500 mb-4 text-center">{success}</p>}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block mb-1 font-medium">Full Name</label>
                    <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required
                        className="w-full px-4 py-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required
                        className="w-full px-4 py-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Password</label>
                    <input type="password" name="password" value={formData.password} onChange={handleChange} required
                        className="w-full px-4 py-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div>
                    <label className="block mb-1 font-medium">Bio (optional)</label>
                    <textarea name="bio" value={formData.bio} onChange={handleChange}
                        className="w-full px-4 py-2 rounded-md bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <button type="submit"
                    className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-md font-medium transition">Register</button>
            </form>
        </div>
    );
}

export default Register;
