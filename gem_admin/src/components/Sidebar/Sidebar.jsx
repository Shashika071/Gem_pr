import {
  DatabaseOutlined,
  FileTextOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  MessageOutlined,
  ProjectOutlined,
  UserOutlined
} from "@ant-design/icons";

import { Menu } from "antd";
import { useNavigate } from "react-router-dom";

const Sidebar = ({ collapsed, toggleSidebar }) => {
  const navigate = useNavigate();

  // Sri Lankan color palette
  const colors = {
    ceylonGreen: "#3A6B35",
    cinnamonBrown: "#7B3F00",
    turmericYellow: "#FFD700",
    teaLeafDark: "#1C3C29",
    sapphireBlue: "#005B96",
    softBeige: "#F5F5DC",
    coconutWhite: "#FAF9F6",
  };

  // Toggle item at the top
  const toggleItem = {
    key: "toggle",
    label: "",
    icon: collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />,
    onClick: (e) => {
      e.domEvent.stopPropagation();
      toggleSidebar();
    },
    style: {
      height: "48px",
      marginBottom: "8px",
      borderBottom: `1px solid ${colors.teaLeafDark}20`,
      color: colors.teaLeafDark,
    },
  };

  const items = [
    toggleItem,
    {
      key: "/dashboard/products",
      icon: <DatabaseOutlined />,
      label: "Product Management",
      style: { color: colors.teaLeafDark },
    },
    {
      key: "/dashboard/users",
      icon: <UserOutlined />,
      label: "User Management",
      style: { color: colors.teaLeafDark },
    },
   
    {
      key: "/dashboard/orders",
      icon: <FileTextOutlined />,
      label: "Order Management",
      style: { color: colors.teaLeafDark },
    },
     {
      key: "/dashboard/analysis",
      icon: <ProjectOutlined />,
      label: "Analysis",
      style: { color: colors.teaLeafDark },
    },
    {
      key: "/dashboard/contact",
      icon: < MessageOutlined />,
      label: "Feedback",
      style: { color: colors.teaLeafDark },
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: (
        <span style={{ fontWeight: "bold", color: colors.coconutWhite }}>
          Log out
        </span>
      ),
      style: {
        marginTop: "auto",
        backgroundColor: colors.cinnamonBrown,
        borderRadius: "6px",
        marginBottom: "20px",
        width: collapsed ? 45 : 185,
        color: colors.coconutWhite,
      },
    },
  ];

  const handleMenuClick = (e) => {
    if (e.key === "toggle") return;

    if (e.key === "logout") {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      window.location.href = "/login";
    } else {
      navigate(e.key);
    }
  };

  return (
    <div
      style={{
        width: collapsed ? 85 : 210,
        position: "fixed",
        left: 5,
        top: "64px",
        transition: "all 0.3s",
        zIndex: 999,
        boxShadow: `2px 0 8px ${colors.teaLeafDark}40`,
        marginTop: "0.75rem",
        height: "calc(100vh - 64px - 0.75rem)",
        background: `linear-gradient(135deg, ${colors.coconutWhite} 0%, ${colors.softBeige} 100%)`,
        borderRadius: "8px",
        border: `1px solid ${colors.ceylonGreen}30`,
      }}
    >
      <Menu
        mode="inline"
        theme="light"
        inlineCollapsed={collapsed}
        items={items}
        onClick={handleMenuClick}
        style={{
          borderRight: 0,
          backgroundColor: "transparent",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          color: colors.teaLeafDark,
        }}
        className="sri-lankan-menu"
      />

      {/* Custom styles */}
      <style>{`
        .sri-lankan-menu .ant-menu-item:hover {
          background-color: ${colors.ceylonGreen}20 !important;
          color: ${colors.ceylonGreen} !important;
        }

        .sri-lankan-menu .ant-menu-item-selected {
          background-color: ${colors.ceylonGreen}30 !important;
          color: ${colors.ceylonGreen} !important;
          border-right: 3px solid ${colors.turmericYellow};
        }

        .sri-lankan-menu .ant-menu-item-icon {
          color: inherit;
        }

        .sri-lankan-menu .ant-menu-item {
          border-radius: 6px;
          margin: 2px 8px;
          transition: all 0.3s ease;
        }

        .sri-lankan-menu .ant-menu-item[data-menu-id$="logout"]:hover {
          background-color: ${colors.cinnamonBrown}dd !important;
          transform: translateY(-1px);
        }
      `}</style>
    </div>
  );
};

export default Sidebar;
