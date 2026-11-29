import API_BASE_URL from "../apiConfig";
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBars, FaTimes } from 'react-icons/fa';
import axios from 'axios';
import './Home.css';
import heroImage from './images/HeroSection.png';
import logo from './images/SmartEstateLogo.png';
import about1 from './images/aboutlogo.jpg';

const Home = () => {

    // Contact form state
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });

    // Mobile menu state
    const [menuOpen, setMenuOpen] = useState(false);

    // Close mobile menu
    const closeMenu = () => {
        setMenuOpen(false);
    };

    // Handle form input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Submit contact form
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API_BASE_URL}/api/contact`,
                formData
            );

            if (response.status === 200) {
                alert('Message sent successfully!');

                setFormData({
                    name: '',
                    email: '',
                    subject: '',
                    message: ''
                });
            }
        } catch (error) {
            console.error(
                'There was an error sending the message:',
                error
            );

            alert('Failed to send message. Please try again.');
        }
    };

    return (
        <div className="home-page">

            {/* ================= NAVBAR ================= */}

            <header>
                <div className="container">

                    {/* Logo */}
                    <Link to="/" onClick={closeMenu}>
                        <img
                            src={logo}
                            alt="SmartEstate Logo"
                            className="logo"
                        />
                    </Link>

                    {/* Hamburger Button */}
                    <button
                        type="button"
                        className="menu-toggle"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label={
                            menuOpen ? 'Close menu' : 'Open menu'
                        }
                        aria-expanded={menuOpen}
                        aria-controls="main-navigation"
                    >
                        {menuOpen ? <FaTimes /> : <FaBars />}
                    </button>

                    {/* Navigation Links */}
                    <nav
                        id="main-navigation"
                        className={menuOpen ? 'nav-open' : ''}
                    >
                        <ul>
                            <li>
                                <Link to="#" onClick={closeMenu}>
                                    Home
                                </Link>
                            </li>

                            <li>
                                <Link
                                    to="/properties"
                                    onClick={closeMenu}
                                >
                                    Properties
                                </Link>
                            </li>

                            <li>
                                <a href="#services" onClick={closeMenu}>
                                    Services
                                </a>
                            </li>

                            <li>
                                <a href="#about" onClick={closeMenu}>
                                    About Us
                                </a>
                            </li>

                            <li>
                                <a href="#contact" onClick={closeMenu}>
                                    Contact
                                </a>
                            </li>

                            <li>
                                <Link
                                    to="/signup"
                                    className="nav-btn"
                                    onClick={closeMenu}
                                >
                                    Login / Register
                                </Link>
                            </li>
                        </ul>
                    </nav>

                </div>
            </header>

            {/* ================= HERO SECTION ================= */}

            <section className="hero" id="home">
                <img
                    src={heroImage}
                    alt="Discover your dream property with SmartEstate"
                />
            </section>

            {/* ================= SERVICES SECTION ================= */}

            <section className="services" id="services">
                <div className="container">

                    <h2>Our Services</h2>

                    <div className="service-cards">

                        <div className="service-card">
                            <h3>Custom Home Design</h3>
                            <p>
                                Receive personalized home design
                                suggestions from our experts. Whether
                                you're renovating or building from
                                scratch, our tailored designs ensure
                                your vision becomes a reality.
                            </p>
                        </div>

                        <div className="service-card">
                            <h3>Home Renovation Services</h3>
                            <p>
                                Revitalize your living spaces with our
                                comprehensive renovation services.
                                From kitchens to bathrooms, we
                                transform outdated areas into modern,
                                functional spaces.
                            </p>
                        </div>

                        <div className="service-card">
                            <h3>New Home Search</h3>
                            <p>
                                Find your dream home with our advanced
                                search tools. Explore a curated
                                selection of properties that match
                                your desired location, style, and budget.
                            </p>
                        </div>

                        <div className="service-card">
                            <h3>Builder Connections</h3>
                            <p>
                                Connect with top-rated builders in
                                your area. Whether you're planning
                                a major renovation or new construction,
                                our trusted partners deliver quality
                                results.
                            </p>
                        </div>

                    </div>
                </div>
            </section>

            {/* ================= ABOUT US SECTION ================= */}

            <section className="about-us" id="about">
                <div className="container">

                    <h2>About Us</h2>

                    <div className="about-content">

                        <div className="about-text">
                            <h3>Why Choose SmartEstate?</h3>

                            <p>
                                At Smart Estate, we are passionate
                                about transforming the way people
                                interact with their living spaces.
                                Our platform integrates cutting-edge
                                technology with user-friendly
                                interfaces to offer a comprehensive
                                solution for home renovation, new
                                home search, and builder connections.
                            </p>

                            <p>
                                Founded with the mission to simplify
                                and enhance the home buying and
                                renovation process, Smart Estate
                                provides a seamless experience for
                                homeowners and homebuyers. Our expert
                                team is dedicated to delivering
                                high-quality service and support,
                                ensuring that every project meets
                                our rigorous standards of excellence.
                            </p>

                            <p>
                                From personalized design suggestions
                                to connecting you with trusted
                                builders, we strive to make every
                                step of your home journey enjoyable
                                and stress-free. Explore our platform
                                to discover how SmartEstate can help
                                you create the perfect living space.
                            </p>
                        </div>

                        <div className="about-image">
                            <img
                                src={about1}
                                alt="About SmartEstate"
                            />
                        </div>

                    </div>
                </div>
            </section>

            {/* ================= CONTACT FOOTER ================= */}

            <footer id="contact">
                <div className="container">

                    <h2>Contact Us</h2>

                    <p className="footer-description">
                        Your trusted platform for buying, selling,
                        and renting properties.
                    </p>

                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                    >

                        <div className="form-group">
                            <label htmlFor="name">Name:</label>

                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email:</label>

                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="subject">Subject:</label>

                            <input
                                type="text"
                                id="subject"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="message">Message:</label>

                            <textarea
                                id="message"
                                name="message"
                                rows="4"
                                value={formData.message}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="btn">
                            Send Message
                        </button>

                    </form>

                    <p>
                        Email: info@smartestate.com | Phone: (+91)
                        9131303145
                    </p>

                    <p>
                        &copy; 2026 SmartEstate. All rights reserved.
                    </p>

                </div>
            </footer>

        </div>
    );
};

export default Home;
