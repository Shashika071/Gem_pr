import './Navbar.css';

import { Avatar, Badge, Space } from "antd";
import { BellOutlined, UserOutlined } from "@ant-design/icons";

import React from "react";
import { assets } from '../../assets/assets';

const Navbar = () => {
 
  const user = { name: "Admin User" };  

  // Sri Lankan color palette
  const colors = {
    ceylonGreen: '#3A6B35',
    cinnamonBrown: '#7B3F00',
    turmericYellow: '#FFD700',
    teaLeafDark: '#1C3C29',
    sapphireBlue: '#005B96',
    softBeige: '#F5F5DC',
    coconutWhite: '#FAF9F6',
  };

  return (
    <>
      <header 
        style={{
          background: `linear-gradient(135deg, ${colors.coconutWhite} 0%, ${colors.softBeige} 50%, ${colors.ceylonGreen}10 100%)`,
          boxShadow: `0 4px 12px ${colors.teaLeafDark}20`,
          padding: '0 24px',
          height: '72px',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          borderBottom: `2px solid ${colors.ceylonGreen}30`,
        }}
      >
        <div 
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            height: '100%',
          }}
        >
          <div 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <div>
               
              <div 
                 
              >
               <img style={{
                  height: '58px',
                  width: '58px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: colors.coconutWhite,
                  fontWeight: 'bold',
                  fontSize: '20px',
                  boxShadow: `0 2px 8px ${colors.ceylonGreen}40`,
                }} src={assets.Logo} alt="" />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span 
                style={{
                  fontWeight: 700,
                  fontSize: '24px',
                  color: colors.teaLeafDark,
                  letterSpacing: '0.5px',
                  textShadow: `1px 1px 2px ${colors.softBeige}`,
                }}
              >
                Ceylon Suppliers
              </span>
              <span 
                style={{
                  fontSize: '12px',
                  color: colors.cinnamonBrown,
                  fontWeight: 500,
                  letterSpacing: '0.3px',
                }}
              >
                Authentic Sri Lankan Products
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Space size="middle">
              <Badge 
                count={5} 
                size="small"
                style={{ 
                  backgroundColor: colors.turmericYellow,
                  color: colors.teaLeafDark,
                  fontWeight: 'bold',
                  boxShadow: `0 2px 4px ${colors.turmericYellow}40`,
                }}
              >
                <BellOutlined 
                  style={{
                    fontSize: '20px',
                    cursor: 'pointer',
                    color: colors.sapphireBlue,
                    transition: 'all 0.3s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = colors.ceylonGreen;
                    e.currentTarget.style.transform = 'scale(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = colors.sapphireBlue;
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                />
              </Badge>
              <div 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  padding: '8px 12px',
                  borderRadius: '20px',
                  background: `${colors.ceylonGreen}15`,
                  border: `1px solid ${colors.ceylonGreen}30`,
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = `${colors.ceylonGreen}25`;
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = `0 4px 8px ${colors.ceylonGreen}30`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = `${colors.ceylonGreen}15`;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <Avatar 
                  icon={<UserOutlined />} 
                  size="small"
                  style={{
                    backgroundColor: colors.sapphireBlue,
                    color: colors.coconutWhite,
                  }}
                />
                <span 
                  style={{
                    fontWeight: 600,
                    color: colors.teaLeafDark,
                    fontSize: '14px',
                  }}
                >
                  {user.name || "User"}
                </span>
              </div>
            </Space>
          </div>
        </div>
      </header>

      {/* Custom styles for better integration */}
      <style jsx>{`
        @media (max-width: 768px) {
          header {
            padding: 0 16px !important;
          }
          
          .navbar-company-name {
            font-size: 18px !important;
          }
          
          .navbar-tagline {
            font-size: 10px !important;
          }
          
          .user-section {
            padding: 6px 8px !important;
          }
        }
        
        @media (max-width: 480px) {
          .navbar-company-name {
            font-size: 16px !important;
          }
          
          .navbar-tagline {
            display: none !important;
          }
          
          .logo-placeholder {
            height: 36px !important;
            width: 36px !important;
            font-size: 16px !important;
          }
        }
        
        /* Smooth animations for interactive elements */
        .ant-badge-count {
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        
        /* Custom scrollbar for overflow elements */
        ::-webkit-scrollbar {
          width: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: ${colors.softBeige};
        }
        
        ::-webkit-scrollbar-thumb {
          background: ${colors.ceylonGreen};
          border-radius: 3px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: ${colors.teaLeafDark};
        }
      `}</style>
    </>
  );
};

export default Navbar;