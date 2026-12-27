"use client";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
const hash = "#health-packages";
export default function ServiceView({ packages, children }: { packages: ReactNode; children: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const sync = () => setShow(window.location.hash === hash);
    const click = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !(e.target as Element).closest(`a[href$="${hash}"]`)) return;
      e.preventDefault();
      window.history.pushState(null, "", hash);
      setShow(true);
      window.scrollTo(0, 0);
    };
    sync();
    document.addEventListener("click", click, true);
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  const back = () => {
    window.history.pushState(null, "", window.location.pathname);
    setShow(false);
    window.scrollTo(0, 0);
  };
  return (
    <>
      <div hidden={show}>{children}</div>
      {show && (
        <div className="min-h-screen bg-gradient-to-b from-[#EEEBFF] via-[#F8FAFF] to-white pt-32">
          <div className="mx-auto max-w-6xl px-4">
            <button type="button" onClick={back} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-[#0A2D4D] shadow-sm transition hover:bg-slate-50">
              <ArrowLeft size={16} /> All services
            </button>
          </div>
          {packages}
        </div>
      )}
    </>
  );
}