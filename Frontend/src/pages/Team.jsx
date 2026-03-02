import React from "react";

function Team() {
  const team = [
    {
      image:
        "https://media.licdn.com/dms/image/v2/D4D03AQG6D6CPf4x_nQ/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1725749829287?e=2147483647&v=beta&t=PploGJZLhX0OR_tN11ae7c6JBLNKOAAtSJ8NsYrf748",
      name: "Dr Mubarik Ali Kubad",
      role: "PharmD, Chief Pharmacist",
      desc: "15+ years of clinical pharmacy and patient care experience.",
    },
    {
      image:
        "https://shaafihospital.so/uploads/Jj1DaOtNEGHOX55knFxEGBRIN9L7HI6V3219Bi1m.jpg",
      name: "Dr. Shafi'i Adam Dirir",
      role: "PharmD, Clinical Specialist",
      desc: "Expert in medication therapy management and consultations.",
    },
    {
      image:
        "https://royallondonpolyclinic.com/wp-content/uploads/2022/10/WhatsApp-Image-2022-10-14-at-4.52.03-PM.jpeg",
      name: "dr-juwayriya-salad-ali",
      role: "Pharmacy Technician",
      desc: "Certified technician with experience in patient support and billing.",
    },
  ];

  return (
    <section id="team" className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-6 text-center">
        {/* Header */}
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">
          Meet Our <span className="text-green-500">Expert Somali Doctors</span>
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-12 max-w-2xl mx-auto text-lg">
          Our licensed pharmacists and healthcare professionals are committed to
          excellence, compassion, and personalized patient care.
        </p>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {team.map((member, idx) => (
            <div
              key={idx}
              className="group bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-2xl transform hover:-translate-y-2 transition duration-500 p-6"
            >
              {/* Profile Image */}
              <div className="flex justify-center -mt-16 mb-6">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white dark:border-gray-700 shadow-lg group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Info */}
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                {member.name}
              </h3>
              <p className="inline-block text-sm font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-3 py-1 rounded-full mb-3">
                {member.role}
              </p>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                {member.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Team;
