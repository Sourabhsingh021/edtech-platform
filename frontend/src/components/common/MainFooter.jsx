import { Link } from "react-router-dom";
import {
  GraduationCap,
  ArrowRight,
  Mail,
  MapPin,
} from "lucide-react";

const MainFooter = () => {
  return (
    <footer className="border-t border-white/10 bg-[#080F1D] text-slate-400">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link to="/" className="mb-5 inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-400 text-slate-950">
                <GraduationCap size={25} strokeWidth={2.5} />
              </div>

              <span className="text-xl font-bold text-white">
                Skill<span className="text-yellow-400">Bridge</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7">
              Learn new skills, explore opportunities, and take the next step
              toward building your future.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-white">
              Explore
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="transition hover:text-yellow-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/catalog" className="transition hover:text-yellow-400">
                  Browse Courses
                </Link>
              </li>
              <li>
                <Link to="/signup" className="transition hover:text-yellow-400">
                  Become an Instructor
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-white">
              Company
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/about" className="transition hover:text-yellow-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-yellow-400">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-yellow-400">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-white">
              Get in Touch
            </h3>

            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-3">
                <Mail size={17} className="shrink-0 text-yellow-400" />
                <span>Contact us through our website</span>
              </div>

              <div className="flex items-center gap-3">
                <MapPin size={17} className="shrink-0 text-yellow-400" />
                <span>Learn from anywhere</span>
              </div>
            </div>

            <Link
              to="/catalog"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-yellow-400 transition hover:gap-3"
            >
              Explore Courses <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-xs sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} SkillBridge. All rights reserved.
          </p>

          <p>Built for learners. Designed for growth.</p>
        </div>
      </div>
    </footer>
  );
};

export default MainFooter;