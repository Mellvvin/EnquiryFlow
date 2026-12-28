
import { useEffect, useState } from "react";
import "./SplashScreen.css";

// ==========================================
// SPLASH SCREEN COMPONENT
// A short branded introduction shown when
// the EnquiryFlow application first loads.
// It does not block API requests or app logic.
// ==========================================

function SplashScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1350);

    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="splash-screen" role="status" aria-label="Loading EnquiryFlow">
      <div className="splash-content">
        <div className="splash-brand-icon">
          <span>E</span>
        </div>

        <div className="splash-brand-name">EnquiryFlow</div>

        <div className="splash-description">
          BUSINESS WORKFLOW MANAGEMENT
        </div>

        <div className="splash-progress">
          <span />
        </div>
      </div>
    </div>
  );
}

// ==========================================
// END SPLASH SCREEN COMPONENT
// ==========================================

export default SplashScreen;
