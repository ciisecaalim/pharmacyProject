import React from "react";
import Header from "../Components/Header";
import Footer from "../Components/Footer";


function Contact() {
  return (
    <>
    <Header/>

      <section className="relative py-20 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 sm:mt-6">
        <div className="max-w-7xl mx-auto px-6">
          {/* Page Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white">
              Contact <span className="text-green-500">Us</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Have questions or need assistance? Our team is here to help you
              with any inquiries about our pharmacy services.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8">
              <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
                Send Us a Message
              </h3>
              <form className="space-y-5">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-4 py-3 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full px-4 py-3 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
                <input
                  type="text"
                  placeholder="Subject"
                  className="w-full px-4 py-3 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                />
                <textarea
                  rows="5"
                  placeholder="Your Message"
                  className="w-full px-4 py-3 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500"
                ></textarea>
                <button
                  type="submit"
                  className="w-full py-3 px-6 rounded-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow-md transition"
                >
                  Send Message
                </button>
              </form>
            </div>

            {/* Contact Details */}
            <div className="space-y-8">
              <div className="bg-white dark:bg-gray-800 shadow-lg rounded-2xl p-8">
                <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                  Get in Touch
                </h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Reach out to us via phone, email, or visit us in person.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <i className="fas fa-phone-alt text-green-500 text-xl"></i>
                    <span className="text-gray-800 dark:text-gray-300">
                      +252 61 123 4567
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <i className="fas fa-envelope text-green-500 text-xl"></i>
                    <span className="text-gray-800 dark:text-gray-300">
                      support@zainpharmacy.com
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <i className="fas fa-map-marker-alt text-green-500 text-xl"></i>
                    <span className="text-gray-800 dark:text-gray-300">
                      KM4, Hodan District, Mogadishu, Somalia
                    </span>
                  </div>
                </div>
              </div>

              {/* Google Map */}
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <iframe
                  title="Google Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31893.24614091853!2d45.3181611!3d2.0469341!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3d584259fa5e77db%3A0xf3940f6e8e9d6e82!2sMogadishu!5e0!3m2!1sen!2sso!4v1699999999999"
                  width="100%"
                  height="300"
                  allowFullScreen=""
                  loading="lazy"
                  className="border-0"
                ></iframe>
              </div>
            </div>
          </div>
        </div>
      </section>
    <Footer/>
    </>
  );
}

export default Contact;
