import { Link } from "react-router-dom";
import {
  GraduationCap,
  Target,
  Lightbulb,
  Users,
  BookOpen,
  Rocket,
  Heart,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Code2,
  Globe,
  Award,
} from "lucide-react";

const values = [
  {
    icon: Lightbulb,
    title: "Continuous Learning",
    description:
      "We believe learning never stops. We encourage curiosity, exploration and continuous improvement.",
  },
  {
    icon: Users,
    title: "Community First",
    description:
      "We want to create an environment where students and instructors can learn, collaborate and grow together.",
  },
  {
    icon: ShieldCheck,
    title: "Quality Education",
    description:
      "We aim to make practical, structured and accessible learning resources available to everyone.",
  },
  {
    icon: Rocket,
    title: "Career Growth",
    description:
      "We focus on helping learners develop skills that prepare them for real-world opportunities.",
  },
];

const features = [
  {
    icon: BookOpen,
    title: "Learn at Your Pace",
    description:
      "Explore courses and learn according to your schedule and learning preferences.",
  },
  {
    icon: Code2,
    title: "Practical Skills",
    description:
      "Focus on developing technical and professional skills through structured learning.",
  },
  {
    icon: Globe,
    title: "Learn from Anywhere",
    description:
      "Access your learning experience from wherever you are.",
  },
  {
    icon: Award,
    title: "Track Your Progress",
    description:
      "Keep track of your completed lessons and monitor your learning journey.",
  },
];

const About = () => {
  return (
    <div className="min-h-screen bg-[#080F1D] text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#080F1D]">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-yellow-400/5 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 h-96 w-96 rounded-full bg-yellow-400/5 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:py-32">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-sm font-medium text-yellow-400">
              <GraduationCap size={17} />
              About SkillBridge
            </div>

            <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Building Skills.
              <br />
              <span className="text-yellow-400">Bridging Futures.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
              SkillBridge is an online learning platform designed to connect
              learners with knowledge, practical skills and opportunities
              for growth. Our goal is to make learning more accessible,
              engaging and meaningful.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/student/courses"
                className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3.5 font-semibold text-slate-950 transition hover:bg-yellow-300"
              >
                Explore Courses
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/signup"
                className="rounded-xl border border-white/15 px-6 py-3.5 font-semibold text-white transition hover:border-yellow-400/50 hover:bg-white/5"
              >
                Join SkillBridge
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 rounded-3xl bg-yellow-400/5 blur-3xl" />

            <div className="relative rounded-3xl border border-white/10 bg-[#111A2E] p-6 shadow-2xl sm:p-9">
              <div className="mb-8 flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10">
                  <GraduationCap size={30} className="text-yellow-400" />
                </div>

                <span className="rounded-full border border-yellow-400/20 bg-yellow-400/10 px-3 py-1.5 text-xs font-medium text-yellow-400">
                  Learn. Grow. Achieve.
                </span>
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Your learning journey starts here.
              </h2>

              <p className="mt-4 leading-7 text-slate-400">
                Discover knowledge, build confidence and take the next step
                towards your goals.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Explore new skills and subjects",
                  "Learn through structured courses",
                  "Track your learning progress",
                  "Grow with a learning community",
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yellow-400/10 text-yellow-400">
                      <ArrowRight size={14} />
                    </div>
                    <span className="text-sm text-slate-300">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-yellow-400">
              Who We Are
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              Education should open
              <span className="text-yellow-400"> opportunities.</span>
            </h2>

            <p className="mt-6 leading-8 text-slate-400">
              We created SkillBridge with a simple idea: learning should
              help people move forward. Whether someone wants to explore
              a new subject, improve their technical skills or share their
              knowledge with others, they should have a platform that
              supports their journey.
            </p>

            <p className="mt-5 leading-8 text-slate-400">
              SkillBridge brings students and instructors together in one
              learning environment. Students can discover courses, learn
              at their own pace and track their progress. Instructors can
              create courses and share their expertise.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-3xl border border-white/10 bg-[#111A2E] p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10">
                <Target className="text-yellow-400" size={25} />
              </div>
              <h3 className="text-lg font-semibold">Our Purpose</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Make learning accessible and meaningful.
              </p>
            </div>

            <div className="mt-10 rounded-3xl border border-white/10 bg-[#111A2E] p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10">
                <Heart className="text-yellow-400" size={25} />
              </div>
              <h3 className="text-lg font-semibold">Our Belief</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Everyone deserves an opportunity to grow.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-[#111A2E] p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10">
                <TrendingUp className="text-yellow-400" size={25} />
              </div>
              <h3 className="text-lg font-semibold">Our Focus</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Practical skills and continuous improvement.
              </p>
            </div>

            <div className="mt-10 rounded-3xl border border-white/10 bg-[#111A2E] p-6">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10">
                <Rocket className="text-yellow-400" size={25} />
              </div>
              <h3 className="text-lg font-semibold">Our Direction</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                Helping learners move towards their goals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="border-y border-white/10 bg-[#111A2E]">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div className="rounded-3xl border border-yellow-400/20 bg-[#14243B] p-8 sm:p-10">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10">
              <Target size={28} className="text-yellow-400" />
            </div>

            <h2 className="text-2xl font-bold">Our Mission</h2>

            <p className="mt-5 leading-8 text-slate-400">
              To empower learners by providing an accessible platform
              where knowledge can be shared, practical skills can be
              developed and learning goals can become achievable.
            </p>
          </div>

          <div className="rounded-3xl border border-yellow-400/20 bg-[#14243B] p-8 sm:p-10">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10">
              <Lightbulb size={28} className="text-yellow-400" />
            </div>

            <h2 className="text-2xl font-bold">Our Vision</h2>

            <p className="mt-5 leading-8 text-slate-400">
              To build a learning ecosystem where students and instructors
              connect, exchange knowledge and continuously grow through
              meaningful educational experiences.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-yellow-400">
            What Drives Us
          </p>

          <h2 className="text-3xl font-bold sm:text-4xl">
            The values behind
            <span className="text-yellow-400"> SkillBridge</span>
          </h2>

          <p className="mt-5 leading-7 text-slate-400">
            Everything we build is guided by our commitment to learning,
            collaboration and personal growth.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <div
                key={value.title}
                className="rounded-2xl border border-white/10 bg-[#111A2E] p-7 transition hover:-translate-y-1 hover:border-yellow-400/30"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10">
                  <Icon size={25} className="text-yellow-400" />
                </div>

                <h3 className="text-lg font-semibold">{value.title}</h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why SkillBridge */}
      <section className="border-y border-white/10 bg-[#111A2E]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-yellow-400">
              The SkillBridge Experience
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              A platform built around
              <span className="text-yellow-400"> your growth.</span>
            </h2>

            <p className="mt-5 leading-7 text-slate-400">
              Explore a learning experience designed to help you stay
              engaged and make progress.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-white/10 bg-[#14243B] p-7 transition hover:border-yellow-400/30"
                >
                  <Icon size={28} className="text-yellow-400" />

                  <h3 className="mt-5 text-lg font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="relative overflow-hidden rounded-3xl border border-yellow-400/20 bg-[#111A2E] px-7 py-16 text-center sm:px-12">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-yellow-400/5 blur-3xl" />

          <div className="relative z-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10">
              <GraduationCap size={30} className="text-yellow-400" />
            </div>

            <h2 className="mt-7 text-3xl font-bold sm:text-4xl">
              Ready to start your
              <span className="text-yellow-400"> learning journey?</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
              Discover courses, develop new skills and take the next step
              towards your goals with SkillBridge.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-7 py-3.5 font-semibold text-slate-950 transition hover:bg-yellow-300"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/student/courses"
                className="rounded-xl border border-white/15 px-7 py-3.5 font-semibold text-white transition hover:bg-white/5"
              >
                Browse Courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;