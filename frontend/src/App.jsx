import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/appRoutes.jsx";
import { useDispatch } from "react-redux";
import { getUser } from "./redux/slices/authSlice.js";
import { useEffect } from "react";

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getUser());
  }, [dispatch]);

  return (
    <>
      <Toaster position="top-right" />
      <AppRoutes />
    </>
  );
}

export default App;