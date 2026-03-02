import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import Header from "./Header";
import Footer from "./Footer";

function Services() {
  useEffect(() => {
    AOS.init({ duration: 1000, once: true, easing: "ease-out-cubic" });
  }, []);

  const services = [
    {
      icon: "fas fa-pills",
      gradient: "from-blue-500 to-blue-600",
      title: "Prescription Filling",
      desc: "Fast, accurate prescription filling and refills handled by certified pharmacists.",
    },
    {
      icon: "fas fa-syringe",
      gradient: "from-green-500 to-green-600",
      title: "Immunizations",
      desc: "Get protected with flu shots, COVID-19 vaccines, and travel immunizations.",
    },
    {
      icon: "fas fa-stethoscope",
      gradient: "from-red-500 to-red-600",
      title: "Health Screenings",
      desc: "On-site blood pressure, cholesterol, and diabetes screening services.",
    },
    {
      icon: "fas fa-clipboard-list",
      gradient: "from-purple-500 to-purple-600",
      title: "Medication Therapy Management",
      desc: "Consultations to optimize your treatment plan and reduce side effects.",
    },
    {
      icon: "fas fa-truck",
      gradient: "from-orange-500 to-orange-600",
      title: "Home Delivery",
      desc: "Convenient and free local delivery of prescriptions right to your door.",
    },
    {
      icon: "fas fa-baby",
      gradient: "from-pink-500 to-pink-600",
      title: "Pediatric & Senior Care",
      desc: "Specialized care for children and elderly patients with safe dosing.",
    },
    {
      icon: "fas fa-heartbeat",
      gradient: "from-rose-500 to-rose-600",
      title: "Chronic Disease Support",
      desc: "Support for diabetes, hypertension, and other chronic conditions.",
    },
    {
      icon: "fas fa-apple-alt",
      gradient: "from-teal-500 to-teal-600",
      title: "Wellness & Nutrition",
      desc: "Guidance on supplements, nutrition, and wellness programs.",
    },
  ];

  return (
    <>
    <Header/>
      <section
     
      className=" sm:mt-9 py-20 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16" data-aos="fade-up">
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
            Pharmacy <span className="text-green-500">Services</span>
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-lg">
            At <strong>Zain Pharmacy</strong>, we go beyond dispensing medicine.
            Our services are designed to support your health journey and improve
            your quality of life.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, i) => (
            <div
              key={i}
              data-aos="fade-up"
              data-aos-delay={i * 150} // ✅ Stagger delay
              className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 pt-14 text-center hover:shadow-2xl transition duration-500 group"
            >
              {/* Floating Icon with hover animation */}
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2">
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center shadow-md bg-gradient-to-r ${service.gradient} text-white transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110`}
                >
                  <i className={`${service.icon} text-2xl`}></i>
                </div>
              </div>

              {/* Card Content */}
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 group-hover:text-green-500 transition">
                {service.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                {service.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
    {/* <Footer/> */}
    </>

  
  );
}

export default Services;
