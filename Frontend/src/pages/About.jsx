import React, { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import CountUp from "react-countup"; // ✅ animated counters
import Footer from "../Components/Footer";
import Header from "../Components/Header";

function About() {
  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  return (
   <>
   <Header/>
    <section
    
      className="py-20 bg-gray-50 dark:bg-gray-900 transition-colors duration-300 sm:mt-10"
    >
      {/* ---------------- ABOUT + MISSION ---------------- */}
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
        {/* Left Content */}
        <div data-aos="fade-right">
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-6">
            About{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-cyan-500">
              Zain Pharmacy
            </span>
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-8 leading-relaxed text-lg">
            For over 25 years, <strong>Zain Pharmacy</strong> has been serving
            the community with dedication, expertise, and compassion. Our mission
            is simple — deliver exceptional pharmaceutical care and health
            services to improve the well-being of every patient we serve.
          </p>

          <ul className="space-y-4 text-left">
            <li className="flex items-center space-x-3" data-aos="fade-up">
              <i className="fas fa-check-circle text-green-500 text-xl"></i>
              <span className="text-gray-800 dark:text-gray-300 text-lg">
                Licensed and certified pharmacists
              </span>
            </li>
            <li
              className="flex items-center space-x-3"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <i className="fas fa-check-circle text-green-500 text-xl"></i>
              <span className="text-gray-800 dark:text-gray-300 text-lg">
                State-of-the-art facilities
              </span>
            </li>
            <li
              className="flex items-center space-x-3"
              data-aos="fade-up"
              data-aos-delay="400"
            >
              <i className="fas fa-check-circle text-green-500 text-xl"></i>
              <span className="text-gray-800 dark:text-gray-300 text-lg">
                Personalized patient care
              </span>
            </li>
          </ul>
        </div>

        {/* Right Mission Card */}
        <div data-aos="zoom-in">
          <div className="bg-gradient-to-r from-green-500 to-cyan-600 text-white p-10 rounded-3xl shadow-2xl transform hover:scale-105 transition duration-500">
            <div className="absolute -top-6 -left-6 bg-white/20 backdrop-blur-xl w-16 h-16 rounded-full flex items-center justify-center shadow-lg">
              <i className="fas fa-heartbeat text-2xl text-white"></i>
            </div>
            <h3 className="text-3xl font-bold mb-4">Our Mission</h3>
            <p className="leading-relaxed text-lg text-gray-100">
              To be your most trusted healthcare partner — providing quality
              medications, expert advice, and compassionate care to help you
              live your healthiest life.
            </p>
          </div>
        </div>
      </div>

      {/* ---------------- WHY CHOOSE US ---------------- */}
      <div className="max-w-7xl mx-auto mt-20 px-6">
        <h3
          className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-12"
          data-aos="fade-up"
        >
          Why Choose <span className="text-green-500">Zain Pharmacy?</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            {
              icon: "fas fa-users",
              color: "text-green-500",
              num: 10000,
              suffix: "+",
              label: "Happy Customers",
            },
            {
              icon: "fas fa-calendar-check",
              color: "text-blue-500",
              num: 25,
              suffix: "+",
              label: "Years of Service",
            },
            {
              icon: "fas fa-certificate",
              color: "text-purple-500",
              num: 100,
              suffix: "%",
              label: "Trusted Quality",
            },
            {
              icon: "fas fa-pills",
              color: "text-cyan-500",
              num: 50,
              suffix: "+",
              label: "Healthcare Services",
            },
          ].map((item, i) => (
            <div
              key={i}
              data-aos="fade-up"
              data-aos-delay={i * 200}
              className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition duration-500"
            >
              <i className={`${item.icon} ${item.color} text-4xl mb-4`}></i>
              <h4 className="text-3xl font-extrabold text-gray-900 dark:text-white">
                <CountUp
                  start={0}
                  end={item.num}
                  duration={2.5}
                  separator=","
                  suffix={item.suffix}
                />
              </h4>
              <p className="text-gray-600 dark:text-gray-300">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
    {/* <Footer/> */}
   </>
  );
}

export default About;
