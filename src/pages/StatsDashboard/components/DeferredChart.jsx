import { useEffect, useRef, useState } from "react";

import LoadBoundary from "../../../components/UI/LoadBoundary";

const DeferredChart = ({ children }) => {
  const anchor = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setReady(true);
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(anchor.current);
    return () => observer.disconnect();
  }, []);

  const placeholder = <div className="min-h-96" aria-hidden="true" />;
  return (
    <div ref={anchor} className="min-w-0">
      {ready ? (
        <LoadBoundary placeholder={placeholder}>{children}</LoadBoundary>
      ) : (
        placeholder
      )}
    </div>
  );
};

export default DeferredChart;
