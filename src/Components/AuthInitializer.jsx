import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { fetchCurrentUser } from "../features/Auth/AuthSlice";

function AuthInitializer({ children }) {
  const dispatch = useDispatch();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("fintrack_token");

      if (token) {
        await dispatch(fetchCurrentUser());
      }

      setInitialized(true);
    };

    initializeAuth();
  }, [dispatch]);

  if (!initialized) {
    return <div>Loading FinTrack...</div>;
  }

  return children;
}

export default AuthInitializer;