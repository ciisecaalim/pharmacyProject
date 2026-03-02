import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-400 transition-colors duration-300 shadow-inner">
      {/* Footer Grid */}
      <div className="max-w-7xl mx-auto py-12 px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Logo & Info */}
        <div>
          <div className="flex items-center space-x-2 mb-4">
            <div className="bg-green-500 p-2 rounded-full text-white">
              <i className="fas fa-pills text-xl"></i>
            </div>
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Zain <span className="text-green-500">Pharmacy</span>
            </span>
          </div>
          <p className="text-sm leading-relaxed">
            Trusted pharmacy services at your fingertips. 
            We care for your health with quality medicines and professional support.
          </p>
          <div className="flex space-x-4 mt-4 text-xl">
            <a href="#" className="hover:text-green-500 transition"><i className="fab fa-facebook"></i></a>
            <a href="#" className="hover:text-green-500 transition"><i className="fab fa-twitter"></i></a>
            <a href="#" className="hover:text-green-500 transition"><i className="fab fa-instagram"></i></a>
          </div>
        </div>

        {/* Services */}
        <div>
          <h4 className="text-gray-900 dark:text-white font-semibold mb-4">Services</h4>
          <ul className="space-y-2 text-sm">
            <li>Prescription Refills</li>
            <li>Immunizations</li>
            <li>Health Screenings</li>
            <li>Compounding</li>
            <li>Fast Delivery</li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-gray-900 dark:text-white font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-green-500 transition">Shop Medicines</Link></li>
            <li><Link to="/services" className="hover:text-green-500 transition">Our Services</Link></li>
            <li><Link to="/about" className="hover:text-green-500 transition">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-green-500 transition">Contact</Link></li>
            <li><Link to="/my-orders" className="hover:text-green-500 transition">My Orders</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h4 className="text-gray-900 dark:text-white font-semibold mb-4">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start"><i className="fas fa-map-marker-alt mr-2 mt-1 text-green-500"></i> 123 Main St, Mogadishu, Somalia</li>
            <li className="flex items-center"><i className="fas fa-phone mr-2 text-green-500"></i> (252) 61-123-4567</li>
            <li className="flex items-center"><i className="fas fa-envelope mr-2 text-green-500"></i> info@zainpharmacy.com</li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-300 dark:border-gray-700 py-4 text-center text-sm">
        <p className="text-gray-600 dark:text-gray-400">
          © {new Date().getFullYear()} Zain Pharmacy. All rights reserved. 
          <span className="block md:inline md:ml-2 hover:text-green-500 transition cursor-pointer">Terms & Privacy</span>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
