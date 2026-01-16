// import React, { useState, useEffect } from 'react';
// import './home.scss';

// const LandingPage = () => {
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [isScrolled, setIsScrolled] = useState(false);

//   useEffect(() => {
//     const handleScroll = () => {
//       setIsScrolled(window.scrollY > 50);
//     };

//     const handleClickOutside = (event) => {
//       const phoneMenu = document.querySelector('.phone-menu');
//       const openMenu = document.querySelector('.open-menu');
//       const closeMenu = document.querySelector('.close-menu');
      
//       if (phoneMenu && !phoneMenu.contains(event.target) && 
//           !openMenu?.contains(event.target) && 
//           !closeMenu?.contains(event.target)) {
//         setIsMenuOpen(false);
//       }
//     };

//     window.addEventListener('scroll', handleScroll);
//     document.addEventListener('click', handleClickOutside);

//     return () => {
//       window.removeEventListener('scroll', handleScroll);
//       document.removeEventListener('click', handleClickOutside);
//     };
//   }, []);

//   const toggleMenu = () => {
//     setIsMenuOpen(!isMenuOpen);
//   };

//   const navItems = ['Home', 'About', 'Service', 'Portfolio', 'Pricing', 'Contact Us'];

//   return (
//     <div className="landing-page">
//       {/* Navbar */}
//       <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
//         <div className="navbar-container">
//           <div className="logo">
//             <span>Log</span>
//             <span className="logo-accent">O.</span>
//           </div>

//           {/* Desktop Menu */}
//           <ul className="desktop-menu">
//             {navItems.map((item, index) => (
//               <li key={index}>
//                 <a href="javascript:void(0)" className="nav-link">
//                   {item}
//                 </a>
//               </li>
//             ))}
//           </ul>

//           {/* Mobile Menu */}
//           <ul className={`phone-menu ${isMenuOpen ? 'open' : ''}`}>
//             {navItems.map((item, index) => (
//               <li key={index}>
//                 <a href="javascript:void(0)" className="mobile-nav-link">
//                   {item}
//                 </a>
//               </li>
//             ))}
//           </ul>

//           {/* Mobile Menu Toggle */}
//           <div className="mobile-toggle">
//             <svg 
//               className={`menu-icon open-menu ${isMenuOpen ? 'hidden' : ''}`}
//               onClick={toggleMenu}
//               xmlns="http://www.w3.org/2000/svg" 
//               width="32" 
//               height="32" 
//               viewBox="0 0 24 24" 
//               fill="none" 
//               stroke="currentColor" 
//               strokeWidth="1.2" 
//               strokeLinecap="round" 
//               strokeLinejoin="round"
//             >
//               <path strokeWidth="none" d="M0 0h24v24H0z" fill="none" />
//               <path d="M4 6h16" />
//               <path d="M7 12h13" />
//               <path d="M10 18h10" />
//             </svg>
            
//             <svg 
//               className={`menu-icon close-menu ${!isMenuOpen ? 'hidden' : ''}`}
//               onClick={toggleMenu}
//               xmlns="http://www.w3.org/2000/svg" 
//               width="32" 
//               height="32" 
//               viewBox="0 0 24 24" 
//               fill="none" 
//               stroke="currentColor" 
//               strokeWidth="1.2" 
//               strokeLinecap="round" 
//               strokeLinejoin="round"
//             >
//               <path strokeWidth="none" d="M0 0h24v24H0z" fill="none" />
//               <path d="M18 6l-12 12" />
//               <path d="M6 6l12 12" />
//             </svg>
//           </div>
//         </div>
//       </nav>

//       {/* Hero Section */}
//       <section className="hero-section">
//         <div className="hero-container">
//           <div className="hero-content">
//             <a className="pro-release-badge" href="javascript:void(0)">
//               PRO release - Join to waitlist
//               <span className="badge-arrow">
//                 <svg className="arrow-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                   <path d="m9 18 6-6-6-6"></path>
//                 </svg>
//               </span>
//             </a>

//             <div className="hero-title">
//               <h1>
//                 Let's Build
//                 <span className="gradient-text"> Together</span>
//               </h1>
//             </div>

//             <div className="hero-description">
//               <p>Preline UI is an open-source set of prebuilt UI components, ready-to-use examples and Figma design system based on the utility-first Tailwind CSS framework.</p>
//             </div>

//             <div className="hero-actions">
//               <a className="get-started-btn" href="javascript:void(0)">
//                 Get started
//                 <svg className="btn-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                   <path d="m9 18 6-6-6-6"></path>
//                 </svg>
//               </a>
              
//               <button type="button" className="npm-install-btn">
//                 $ npm i preline
//                 <span className="copy-icon">
//                   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                     <rect width="8" height="4" x="8" y="2" rx="1" ry="1"></rect>
//                     <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
//                   </svg>
//                 </span>
//               </button>
//             </div>

//             <div className="package-info">
//               <div className="package-details">
//                 <div className="package-manager-info">
//                   <span className="package-label">Package Manager:</span>
//                   <span className="package-name">npm</span>
//                 </div>
//                 <svg className="separator" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
//                   <path d="M6 13L10 3" stroke="currentColor" strokeLinecap="round"></path>
//                 </svg>
//                 <a className="installation-guide" href="javascript:void(0)">
//                   Installation Guide
//                   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                     <path d="m9 18 6-6-6-6"></path>
//                   </svg>
//                 </a>
//               </div>
//             </div>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// };

// export default LandingPage;
import TextProcessor from "../../pages/home/test";

function Home() {
  return (
    <TextProcessor
      title="Grammar Checker"
      apiget="grammar/getGrammar"
      apiType="check-grammar"
      apiSave="grammar/"
      type="grammar"
      buttonLabel="Thực hiện"
    />
  );
}

export default Home;
