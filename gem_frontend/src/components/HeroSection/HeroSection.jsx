import React from "react";
import { assets } from "../../assets/assets";
import {useNavigate} from 'react-router-dom';

const HeroSection = ({ addToCart }) => {
  const navigate = useNavigate();
  return (
    <section
      style={{
                backgroundImage: `linear-gradient(rgba(0,0,0,0.1), rgba(0,0,0,0.3)), url(${assets.Hero})`,

        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "45vh",
        display: "flex",
        alignItems: "center",
        animation: "zoomBackground 20s ease-in-out infinite alternate",
      }}
    >
      {/* Inline keyframes (via <style>) */}
      <style>
        {`
          @keyframes zoomBackground {
            from { background-size: 100%; }
            to { background-size: 110%; }
          }

          @keyframes fadeUp {
            from { transform: translateY(30px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `}
      </style>

      <div className="container">
        <div className="row align-items-center">
          <div className="col-lg-7">
            <div
              className="text-center text-lg-start"
              style={{
                animation: "fadeUp 1.5s ease forwards",
                opacity: 0,
              }}
            >
              <h1
                className="display-4 fw-bold mb-3"
                style={{
                  color: "#FAF9F6", // Coconut White
                  textShadow: "2px 2px 6px rgba(0,0,0,0.6)",
                }}
              >
                Welcome to our{" "} <br />
                <span
                  style={{
                    borderBottom: "4px solid #FFD700", // Turmeric underline
                  }}
                >
                  authentic experience
                </span>
              </h1>

              <h2
                className="mb-4 fw-normal"
                style={{
                  color: "#F5F5DC", // Soft Beige
                  fontSize: "1.25rem",
                  textShadow: "1px 1px 3px rgba(0,0,0,0.5)",
                }}
              >
                Explore our{" "}
                <span style={{ color: "#FFD700" }}>
                  authentic products
                </span>
              </h2>

              <button
                className="btn btn-lg px-5 py-3 fw-semibold"
                onClick={() => navigate('/products')}
                style={{
                  backgroundColor: "#005B96", // Sapphire Blue
                  color: "#FAF9F6",
                  borderRadius: "50px",
                  border: "none",
                  boxShadow: "0 6px 15px rgba(0,0,0,0.25)",
                  transition: "all 0.3s ease",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = "#FFD700"; // Turmeric
                  e.currentTarget.style.color = "#7B3F00"; // Cinnamon text
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = "#005B96";
                  e.currentTarget.style.color = "#FAF9F6";
                }}
              >
                
                Shop Now <i className="fas fa-arrow-right ms-2"></i>
              </button>
            </div>
          </div>

          <div className="col-lg-5 d-none d-lg-block">{/* optional space */}</div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
