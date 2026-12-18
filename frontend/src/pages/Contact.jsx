import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageCircle,
  Clock,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import toast from "react-hot-toast";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.subject.trim() ||
      !formData.message.trim()
    ) {
      toast.error("Please fill in all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    // Opens the user's email application.
    // Replace this with your backend contact API when available.
    const recipient = "support@skillbridge.com";

    const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(
      formData.subject
    )}&body=${encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    )}`;

    window.location.href = mailtoLink;

    setFormData({
      name: "",
      email: "",
      subject: "",
      message: "",
    });

    setIsSubmitting(false);
    toast.success("Your email application is opening.");
  };

  const contactDetails = [
    {
      icon: Mail,
      title: "Email Us",
      value: "support@skillbridge.com",
      description: "Send us your questions anytime.",
    },
    {
      icon: Phone,
      title: "Call Us",
      value: "+91 XXXXX XXXXX",
      description: "Talk to our support team.",
    },
    {
      icon: MapPin,
      title: "Our Location",
      value: "India",
      description: "Connecting learners from everywhere.",
    },
  ];

  const inputClasses =
    "w-full rounded-xl border border-white/10 bg-[#080F1D] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-yellow-400/60 focus:ring-2 focus:ring-yellow-400/10";

  return (
    <div className="min-h-screen bg-[#080F1D] text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#080F1D]">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-yellow-400/5 blur-3xl" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-yellow-400/5 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 lg:py-28">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-400/10">
            <MessageCircle size={28} className="text-yellow-400" />
          </div>

          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-sm font-medium text-yellow-400">
            <GraduationCap size={17} />
            Get in Touch
          </div>

          <h1 className="text-4xl font-bold sm:text-5xl lg:text-6xl">
            We'd Love to
            <span className="text-yellow-400"> Hear From You.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
            Have a question, suggestion or need assistance? We're here to help
            you make the most of your learning journey with SkillBridge.
          </p>
        </div>
      </section>

      {/* Contact Information */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {contactDetails.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-[#111A2E] p-7 transition hover:-translate-y-1 hover:border-yellow-400/30"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/10">
                  <Icon size={24} className="text-yellow-400" />
                </div>

                <h3 className="text-lg font-semibold">{item.title}</h3>

                <p className="mt-2 font-medium text-yellow-400">
                  {item.value}
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="border-y border-white/10 bg-[#111A2E]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-28">
          {/* Left Content */}
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-yellow-400">
              Contact Support
            </p>

            <h2 className="text-3xl font-bold sm:text-4xl">
              Let's Start a
              <span className="text-yellow-400"> Conversation.</span>
            </h2>

            <p className="mt-6 max-w-lg leading-8 text-slate-400">
              Whether you're a student exploring new opportunities or an
              instructor looking to share your knowledge, we'd be happy to
              hear from you.
            </p>

            <div className="mt-10 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-400/10">
                  <Clock size={21} className="text-yellow-400" />
                </div>

                <div>
                  <h3 className="font-semibold">We're Here to Help</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    Send us a message and we'll get back to you as soon as
                    possible.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow-400/10">
                  <MessageCircle size={21} className="text-yellow-400" />
                </div>

                <div>
                  <h3 className="font-semibold">Your Feedback Matters</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    Share your suggestions and help us improve SkillBridge.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12 rounded-2xl border border-yellow-400/20 bg-[#14243B] p-6">
              <h3 className="text-lg font-semibold">
                Interested in becoming an instructor?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Share your knowledge, create courses and help learners grow.
              </p>

              <Link
                to="/signup"
                className="mt-5 inline-flex items-center gap-2 font-semibold text-yellow-400 transition hover:text-yellow-300"
              >
                Join SkillBridge
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-3xl border border-white/10 bg-[#080F1D] p-6 shadow-2xl sm:p-9">
            <div className="mb-8">
              <h2 className="text-2xl font-bold">Send Us a Message</h2>
              <p className="mt-2 text-sm text-slate-400">
                Fill out the form below and let us know how we can help.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={inputClasses}
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={inputClasses}
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Subject
                </label>

                <input
                  id="subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is this regarding?"
                  className={inputClasses}
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Message
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  className={`${inputClasses} resize-none`}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 px-6 py-4 font-semibold text-slate-950 transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Send Message
                <Send size={18} />
              </button>

              <p className="text-center text-xs leading-5 text-slate-500">
                This form opens your default email application. It does not
                submit directly to a server.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-5 py-20 text-center sm:px-8 lg:py-24">
        <h2 className="text-3xl font-bold sm:text-4xl">
          Keep Learning.
          <span className="text-yellow-400"> Keep Growing.</span>
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-7 text-slate-400">
          Explore courses, develop practical skills and take the next step
          towards your goals with SkillBridge.
        </p>

        <Link
          to="/student/courses"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-7 py-3.5 font-semibold text-slate-950 transition hover:bg-yellow-300"
        >
          Explore Courses
          <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
};

export default Contact;