import { FaArrowUp, FaEnvelope, FaFacebook, FaHeart, FaInstagram, FaLeaf, FaMapMarkerAlt, FaPhone, FaTwitter } from "react-icons/fa";
import React, { useState } from "react";

import { assets } from "../../assets/assets";
import {useNavigate} from 'react-router-dom';

const Footer = () => {
  
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const socialLinks = [
    { href: "#", icon: FaFacebook, label: "Facebook" },
    { href: "#", icon: FaTwitter, label: "Twitter" },
    { href: "#", icon: FaInstagram, label: "Instagram" },
  ];

 const quickLinks = [
  { label: "About Us", path: "/about" },
  { label: "Products", path: "/products" },
  { label: "Contact", path: "/contact" },
];

  const supportLinks = [
    { to: "#", label: "FAQ" },
    { to: "#", label: "Shipping & Delivery" },
    { to: "#", label: "Returns Policy" },
    { to: "#", label: "Terms & Conditions" },
  ];

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setEmail("");
      alert("Subscribed successfully!");
    }, 1500);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer style={{ 
      background: "#1C3C29", 
      color: "#FAF9F6", 
      padding: "4rem 0 2rem",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
    }}>
      <div className="container">
        {/* Newsletter Section - Now with two columns */}
        <div className="row mb-5" style={{ 
          backgroundColor: "#3A6B35", 
          borderRadius: "12px", 
          padding: "2.5rem",
          marginBottom: "3rem",
          boxShadow: "0 10px 20px rgba(0,0,0,0.1)"
        }}>
          <div className="col-md-6 mb-3 mb-md-0">
            <h5 className="fw-bold mb-3 d-flex align-items-center">
              <FaLeaf className="me-2" style={{ color: "#FAF9F6" }} />
              <span style={{ color: "#FAF9F6" }}>Stay Updated with Ceylon Tea News</span>
            </h5>
            <p style={{ fontSize: "0.95rem", color: "#F5F5DC", lineHeight: "1.6" }}>
              Subscribe to our newsletter for the latest updates on new tea varieties, brewing tips, and exclusive offers from Ceylon's finest tea gardens.
            </p>
          </div>
          <div className="col-md-6">
            <form onSubmit={handleNewsletterSubmit}>
              <div className="input-group">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ 
                    border: "none", 
                    borderRadius: "6px 0 0 6px",
                    padding: "12px 16px",
                    backgroundColor: "#FAF9F6"
                  }}
                />
                <button 
                  type="submit" 
                  className="btn" 
                  disabled={isSubmitting}
                  style={{ 
                    backgroundColor: "#FFD700", 
                    color: "#1C3C29",
                    border: "none",
                    borderRadius: "0 6px 6px 0",
                    padding: "12px 20px",
                    fontWeight: "600"
                  }}
                >
                  {isSubmitting ? "Subscribing..." : "Subscribe"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="row mb-5">
          {/* Brand Section */}
          <div className="col-lg-4 col-md-6 mb-4">
            <div className="d-flex align-items-center mb-3">
              <div className="d-flex align-items-center justify-content-center" style={{ width: "50px", height: "50px" }}>
                <img style={{
                width: "80px",
                height: "80px",
              
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginRight: "35px",
                fontWeight: "bold",
                color: "#1C3C29",
                fontSize: "20px"
              }}  src={assets.Logo} alt="" />
              </div>
              <h5 className="fw-bold" style={{ color: "#FAF9F6" }}>Ceylon Suppliers</h5>
            </div>
            <p style={{ fontSize: "0.95rem", color: "#FAF9F6", lineHeight: "1.7", marginBottom: "1.5rem" }}>
              Premium Ceylon tea supplier bringing you the finest tea leaves directly from the lush highlands of Sri Lanka. Experience the authentic taste of Ceylon tea with every cup.
            </p>
            <div className="d-flex gap-3">
              {socialLinks.map((social, i) => {
                const Icon = social.icon;
                return (
                  <a 
                    key={i} 
                    href={social.href} 
                    style={{ 
                      color: "#FAF9F6", 
                      fontSize: "1.4rem",
                      transition: "all 0.3s ease"
                    }} 
                    aria-label={social.label}
                    onMouseOver={(e) => e.target.style.transform = "translateY(-3px)"}
                    onMouseOut={(e) => e.target.style.transform = "translateY(0)"}
                  >
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>

          <div className="col-lg-2 col-md-6 mb-4">
      <h6 className="fw-bold mb-3" style={{ color: "#FAF9F6", fontSize: "1.1rem" }}>
        Quick Links
      </h6>
      <ul className="list-unstyled">
        {quickLinks.map((link, i) => (
          <li key={i} className="mb-2">
            <button
              onClick={() => navigate(link.path)}
              style={{
                background: "none",
                border: "none",
                color: "#FAF9F6",
                textDecoration: "none",
                transition: "all 0.2s ease",
                fontSize: "0.95rem",
                cursor: "pointer",
                padding: 0,
              }}
              onMouseOver={(e) => {
                e.target.style.color = "#FFD700";
                e.target.style.paddingLeft = "5px";
              }}
              onMouseOut={(e) => {
                e.target.style.color = "#FAF9F6";
                e.target.style.paddingLeft = "0";
              }}
            >
              {link.label}
            </button>
          </li>
        ))}
      </ul>
    </div>

          {/* Support Links */}
          <div className="col-lg-2 col-md-6 mb-4">
            <h6 className="fw-bold mb-3" style={{ color: "#FAF9F6", fontSize: "1.1rem" }}>Support</h6>
            <ul className="list-unstyled">
              {supportLinks.map((link, i) => (
                <li key={i} className="mb-2">
                  <a 
                    href={link.to} 
                    style={{ 
                      color: "#FAF9F6", 
                      textDecoration: "none",
                      transition: "all 0.2s ease",
                      fontSize: "0.95rem"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.color = "#FFD700";
                      e.target.style.paddingLeft = "5px";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.color = "#F5F5DC";
                      e.target.style.paddingLeft = "0";
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="col-lg-4 col-md-6 mb-4">
            <h6 className="fw-bold mb-3" style={{ color: "#FAF9F6", fontSize: "1.1rem" }}>Contact Info</h6>
            <div className="mb-3 d-flex align-items-start">
              <FaEnvelope className="me-2 mt-1" style={{ color: "#FAF9F6", minWidth: "16px" }} />
              <span style={{ color: "#FAF9F6", fontSize: "0.95rem" }}>info@ceylonsuppliers.com</span>
            </div>
            <div className="mb-3 d-flex align-items-start">
              <FaPhone className="me-2 mt-1" style={{ color: "#FAF9F6", minWidth: "16px" }} />
              <span style={{ color: "#FAF9F6", fontSize: "0.95rem" }}>+94 11 234 5678</span>
            </div>
            <div className="mb-3 d-flex align-items-start">
              <FaPhone className="me-2 mt-1" style={{ color: "#FAF9F6", minWidth: "16px" }} />
              <span style={{ color: "#FAF9F6", fontSize: "0.95rem" }}>+94 77 123 4567</span>
            </div>
            <div className="d-flex align-items-start">
              <FaMapMarkerAlt className="me-2 mt-1" style={{ color: "#FAF9F6", minWidth: "16px" }} />
              <span style={{ color: "#FAF9F6", fontSize: "0.95rem" }}>Ceylon Suppliers Ltd, Colombo 03, Sri Lanka</span>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-4 border-top border-secondary">
          <p className="mb-2 mb-md-0 text-center text-md-start" style={{ fontSize: "0.9rem", color: "#F5F5DC" }}>
            © 2025 <span style={{ color: "#FFD700", fontWeight: "bold" }}>Ceylon Suppliers</span>. Made with <FaHeart style={{ color: "#FFD700", margin: "0 4px" }} /> in Sri Lanka.
          </p>
          <button 
            onClick={scrollToTop} 
            className="btn d-flex align-items-center"
            style={{ 
              backgroundColor: "#7B3F00", 
              color: "#FFD700",
              borderRadius: "6px",
              padding: "8px 16px",
              fontSize: "0.9rem",
              fontWeight: "500",
              border: "none",
              transition: "all 0.3s ease"
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = "#FFD700";
              e.target.style.color = "#7B3F00";
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = "#7B3F00";
              e.target.style.color = "#FFD700";
            }}
          >
            <FaArrowUp className="me-1" /> Back to Top
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;  