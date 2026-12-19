import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  BookOpen,
  CreditCard,
  MessageSquare,
  Settings,
  GraduationCap,
  ChevronLeft,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      {
        name: "Categories",
        path: "/admin/categories",
        icon: FolderKanban,
      },
      {
        name: "Users",
        path: "/admin/users",
        icon: Users,
      },
      {
        name: "Courses",
        path: "/admin/courses",
        icon: BookOpen,
      },
      {
        name: "Payments",
        path: "/admin/payments",
        icon: CreditCard,
      },
      {
        name: "Reviews",
        path: "/admin/reviews",
        icon: MessageSquare,
      },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      {
        name: "Settings",
        path: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

const AdminSidebar = ({ open, setOpen }) => {
  return (
    <>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-white/10 bg-[#0C1526] transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400">
              <GraduationCap size={25} className="text-slate-950" />
            </div>

            <div>
              <h1 className="text-lg font-bold text-white">
                Skill<span className="text-yellow-400">Bridge</span>
              </h1>
              <p className="text-xs text-slate-500">Admin Panel</p>
            </div>
          </div>

          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
          >
            <ChevronLeft size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {navigation.map((section) => (
            <div key={section.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-600">
                {section.title}
              </p>

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                          isActive
                            ? "bg-yellow-400 text-slate-950 shadow-lg shadow-yellow-400/10"
                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                        }`
                      }
                    >
                      <Icon size={19} />
                      {item.name}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="border-t border-white/10 p-5">
          <div className="rounded-xl border border-yellow-400/10 bg-yellow-400/5 p-4">
            <p className="text-xs font-semibold text-yellow-400">
              SkillBridge Admin
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Manage your learning platform.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;