"use client";
import { useEffect } from "react";
import { Toaster, toast } from "sonner";
type Show = typeof toast.success;
const flag = toast as unknown as { smart?: boolean };
function details(message: string, type: string) {
  const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const go = (label: string, path: string) => ({ label, onClick: () => window.location.assign(path) });
  if (type === "error") return { description: "Please check and try again." };
  if (/login|logged in|signed in/i.test(message)) return { description: `Signed in at ${time}`, action: go("Find a doctor", "/doctors") };
  if (/account|registration/i.test(message)) return { description: "Welcome to SolvMed", action: go("Find a doctor", "/doctors") };
  if (/appointment|booked/i.test(message)) return { description: `Updated at ${time}`, action: go("View visits", "/dashboard/patient/appointments") };
  if (/copied/i.test(message)) return { description: "Ready to paste" };
  return { description: `Done at ${time}` };
}
if (!flag.smart) {
  flag.smart = true;
  for (const type of ["success", "error"] as const) {
    const show = toast[type].bind(toast) as Show;
    toast[type] = ((message, data) =>
      show(message, typeof message === "string" ? { ...details(message, type), ...data } : data)) as Show;
  }
}
export default function SmartToaster() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!sessionStorage.getItem("solvmed_logged_out")) return;
        sessionStorage.removeItem("solvmed_logged_out");
        toast.success("Logged out successfully.", {
          id: "logout",
          description: `Signed out at ${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`,
          action: { label: "Login", onClick: () => window.location.assign("/login") },
        });
      }, 400);
    };
    show();
    window.addEventListener("solvmed-logout", show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("solvmed-logout", show);
    };
  }, []);
  return <Toaster expand swipeDirections={[]} position="bottom-right" offset={{ bottom: 120, right: 20 }} mobileOffset={{ bottom: 110 }} duration={4000} closeButton />;
}