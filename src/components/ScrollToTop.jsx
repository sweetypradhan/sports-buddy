// src/components/ScrollToTop.jsx
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop Component
 * Automatically scrolls the window to the top whenever the route changes.
 * Useful in Single Page Applications (SPA) to mimic traditional page navigation.
 */
export default function ScrollToTop() {
  // Get the current path from React Router
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to the top of the page instantly whenever the pathname changes
    document.documentElement.scrollTo({
      top: 0,         // Vertical scroll position
      left: 0,        // Horizontal scroll position
      behavior: "instant", // Instant scrolling (no smooth animation)
    });
  }, [pathname]); // Run effect whenever the route/path changes

  // This component renders nothing visible
  return null;
}
