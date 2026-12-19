import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/AppRoutes.jsx";
import { useDispatch } from "react-redux";
import { getUser } from "./redux/slices/authSlice.js";
import { useEffect } from "react";
import ScrollToTop from "./components/common/ScrollTop.jsx";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  return (
    <>
      <Toaster position="top-right" />
       <ScrollToTop/>
      <AppRoutes />
    </>
  );
}

export default App;