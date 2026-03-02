import React, { useState, useEffect } from "react";

function Hero() {
  const features = [
    {
      icon: "fas fa-clinic-medical",
      color: "text-cyan-600",
      title: "24/7 Pharmacy Support",
      desc: "Get instant access to expert pharmacists, anytime you need us.",
    },
    {
      icon: "fas fa-truck",
      color: "text-green-500",
      title: "Free Local Delivery",
      desc: "Fast and free delivery right to your doorstep.",
    },
    {
      icon: "fas fa-users",
      color: "text-blue-600",
      title: "Trusted by 10,000+ Families",
      desc: "Providing safe, reliable care for over 25 years.",
    },
    {
      icon: "fas fa-user-md",
      color: "text-purple-600",
      title: "Expert Pharmacists",
      desc: "Personalized health and wellness consultations.",
    },
  ];

  const [featureIndex, setFeatureIndex] = useState(0);

  // Auto rotate features
  useEffect(() => {
    const timer = setInterval(() => {
      setFeatureIndex((prev) => (prev + 1) % features.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const prevFeature = () =>
    setFeatureIndex((prev) => (prev - 1 + features.length) % features.length);
  const nextFeature = () =>
    setFeatureIndex((prev) => (prev + 1) % features.length);

  return (
    <section className="relative w-full h-screen flex items-center overflow-hidden mt-20  md:mt-0">
      {/* Background Video */}
      <div className="absolute inset-0">
        <video
          className="w-full h-full object-cover animate-bg-zoom"
          autoPlay
          loop
          muted
          playsInline
          poster="https://images.pexels.com/photos/3683074/pexels-photo-3683074.jpeg"
        >
          <source
            src="https://cdn.pixabay.com/vimeo/413847672/medicine-34608.mp4?width=640&hash=59c74c7e96d5d5f919f9a21ec2d53e8e67c2d324"
            type="video/mp4"
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/80 to-cyan-600/70 dark:from-black/90 dark:to-gray-900/80"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        {/* Left Column */}
        <div className="text-center md:text-left animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight drop-shadow-lg">
            Your Health,{" "}
            <span className="text-green-400">Our Priority Always</span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-gray-100 dark:text-gray-300 max-w-lg animate-slide-up delay-200">
            More than a pharmacy — we’re your health partner. From prescriptions to wellness programs, we care about your every step.
          </p>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-wrap gap-4 justify-center md:justify-start animate-slide-up delay-300">
            <a
              href="#shop"
              className="px-6 py-3 bg-green-500 text-white font-semibold rounded-lg shadow hover:bg-green-400 transition"
            >
              Shop Medicines
            </a>
            <a
              href="#services"
              className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg shadow hover:bg-gray-100 transition"
            >
              Explore Services
            </a>
          </div>
        </div>

        {/* Right Column: Feature Carousel */}
        <div className="flex flex-col items-center md:items-end animate-fade-in delay-500">
          <div className="relative bg-white/90 dark:bg-gray-800/80 backdrop-blur-md p-8 rounded-2xl shadow-xl text-center max-w-sm transition duration-700 ease-in-out">
            <i
              className={`${features[featureIndex].icon} ${features[featureIndex].color} text-6xl mb-4 animate-bounce`}
            ></i>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              {features[featureIndex].title}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm">
              {features[featureIndex].desc}
            </p>

            {/* Controls */}
            <div className="absolute inset-x-0 bottom-3 flex justify-between px-4 text-gray-500">
              <button
                onClick={prevFeature}
                className="p-2 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                <i className="fas fa-chevron-left"></i>
              </button>
              <button
                onClick={nextFeature}
                className="p-2 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600 transition"
              >
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          </div>

          {/* Dots */}
          <div className="flex mt-4 gap-2">
            {features.map((_, i) => (
              <button
                key={i}
                onClick={() => setFeatureIndex(i)}
                className={`w-3 h-3 rounded-full transition ${
                  featureIndex === i ? "bg-green-500" : "bg-gray-400"
                }`}
              ></button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
