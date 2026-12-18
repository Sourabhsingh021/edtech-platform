import { Outlet } from "react-router-dom";
import MainNavbar from "../components/common/MainNavbar.jsx";
import MainFooter from "../components/common/MainFooter.jsx";

const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-[#080F1D] text-white">
      <MainNavbar />
      <main>
        <Outlet />
      </main>
      <MainFooter />
    </div>
  );
};

export default PublicLayout;