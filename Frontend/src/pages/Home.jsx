import Footer from "../Components/Footer";
import Header from "../Components/Header";
import Hero from "../Components/Hero";
import Services from "../Components/Services";


import About from "./About";
import Contact from "./Contact";

import Products from "./Products";

import Team from "./Team";

function Home() {
    return (  
        <>
        {/* <Header/> */}
        <Hero/>
        <About/>
        <Services/>
        <Team/>
       <Products/>
     
    

        <Footer/>
        </>
    );
}

export default Home;