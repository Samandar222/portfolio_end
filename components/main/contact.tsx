"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";

import { slideInFromLeft, slideInFromRight, slideInFromTop } from "@/lib/motion";
import { PERSONAL_INFO, SOCIALS } from "@/constants";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

type FormState = {
  name: string;
  email: string;
  message: string;
};

const initialState: FormState = { name: "", email: "", message: "" };

export const Contact = () => {
  const [form, setForm] = useState<FormState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.message) {
      toast.error("Iltimos, barcha maydonlarni to'ldiring.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        throw new Error("Xabar yuborilmadi");
      }

      toast.success("Xabaringiz yuborildi! Tez orada javob beraman.");
      setForm(initialState);
    } catch (err) {
      toast.error(
        "Xabar yuborishda xatolik yuz berdi. Backend server ishga tushirilganini tekshiring."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="flex flex-col items-center justify-center py-20 px-5 md:px-20 w-full relative z-[5]"
    >
      <motion.h1
        variants={slideInFromTop}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="text-[40px] font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-cyan-500 py-10 text-center"
      >
        Bog&apos;lanish
      </motion.h1>

      <div className="w-full max-w-[1000px] flex flex-col md:flex-row gap-10">
        <motion.div
          variants={slideInFromLeft(0.5)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex-1 flex flex-col gap-4 text-gray-300"
        >
          <h2 className="text-2xl font-semibold text-white">
            {PERSONAL_INFO.name}
          </h2>
          <p className="text-purple-300">{PERSONAL_INFO.role}</p>
          <p>{PERSONAL_INFO.location}</p>
          <a
            href={`mailto:${PERSONAL_INFO.email}`}
            className="hover:text-purple-400 transition"
          >
            {PERSONAL_INFO.email}
          </a>

          <div className="flex gap-4 mt-4">
            {SOCIALS.map(({ name, icon: Icon, link }) => (
              <a
                key={name}
                href={link}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={name}
                className="w-10 h-10 rounded-full border border-[#7042f88b] flex items-center justify-center hover:bg-[#7042f82b] transition"
              >
                <Icon className="text-white" />
              </a>
            ))}
          </div>
        </motion.div>

        <motion.form
          variants={slideInFromRight(0.5)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          onSubmit={handleSubmit}
          className="flex-1 flex flex-col gap-4"
        >
          <input
            type="text"
            name="name"
            placeholder="Ismingiz"
            value={form.name}
            onChange={handleChange}
            className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
          />
          <input
            type="email"
            name="email"
            placeholder="Email manzilingiz"
            value={form.email}
            onChange={handleChange}
            className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition"
          />
          <textarea
            name="message"
            placeholder="Xabaringiz"
            rows={5}
            value={form.message}
            onChange={handleChange}
            className="bg-[#0300147a] border border-[#7042f84b] rounded-md px-4 py-3 text-white placeholder:text-gray-500 outline-none focus:border-purple-500 transition resize-none"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="button-primary py-3 rounded-lg text-white disabled:opacity-50"
          >
            {isSubmitting ? "Yuborilmoqda..." : "Xabar yuborish"}
          </button>
        </motion.form>
      </div>
    </section>
  );
};
