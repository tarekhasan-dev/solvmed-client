import {
  Activity, BadgeDollarSign, Bell, CalendarDays, ChartNoAxesCombined, Clock, FileHeart,
  Hospital, LayoutDashboard, LifeBuoy, MessageSquare, PanelsTopLeft, Settings, ShieldCheck,
  Star, Stethoscope, UserRound, Users, Wallet, type LucideIcon,
} from "lucide-react";
export const menuIcons: Record<string, LucideIcon> = {
  "layout-dashboard": LayoutDashboard, "calendar-days": CalendarDays, "file-heart": FileHeart,
  users: Users, wallet: Wallet, "user-round": UserRound, bell: Bell, settings: Settings,
  clock: Clock, hospital: Hospital, "badge-dollar-sign": BadgeDollarSign, star: Star,
  "chart-no-axes-combined": ChartNoAxesCombined, stethoscope: Stethoscope,
  "panels-top-left": PanelsTopLeft, "message-square": MessageSquare,
  "life-buoy": LifeBuoy, "shield-check": ShieldCheck, activity: Activity,
};