"use client";
import { useState, type JSX, type ReactNode } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
  useReducedMotion,
} from "motion/react";
import { cn } from "@/lib/utils";

export const FloatingNav = ({
  navItems,
  className,
  showAtTop = false,
  alwaysVisible = false,
  activeLink,
  onNavigate,
  leadingSlot,
  ctaSlot,
}: {
  navItems: {
    name: string;
    link: string;
    icon?: JSX.Element;
  }[];
  className?: string;
  showAtTop?: boolean;
  alwaysVisible?: boolean;
  activeLink?: string;
  onNavigate?: (link: string) => void;
  leadingSlot?: ReactNode;
  ctaSlot?: ReactNode;
}) => {
  const { scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(alwaysVisible || showAtTop);
  const reduceMotion = useReducedMotion();

  useMotionValueEvent(scrollYProgress, "change", (current) => {
    if (alwaysVisible) {
      setVisible(true);
      return;
    }
    if (typeof current === "number" && !Number.isNaN(current)) {
      const prev = scrollYProgress.getPrevious() ?? current;
      const direction = current - prev;

      if (scrollYProgress.get() < 0.05) {
        setVisible(showAtTop);
      } else {
        if (direction < 0) {
          setVisible(true);
        } else {
          setVisible(false);
        }
      }
    }
  });

  const isShown = alwaysVisible || visible;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={
          reduceMotion || alwaysVisible
            ? { opacity: isShown ? 1 : 0, y: 0 }
            : { opacity: 1, y: -100 }
        }
        animate={{
          y: reduceMotion ? 0 : isShown ? 0 : -100,
          opacity: isShown ? 1 : 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.2,
        }}
        className={cn(
          "flex max-w-fit fixed top-10 inset-x-0 mx-auto z-[5000] items-center justify-center",
          isShown ? "pointer-events-auto" : "pointer-events-none",
          className
        )}
      >
        <div className="flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/80 px-2 py-1.5 shadow-lg shadow-black/10 backdrop-blur-md dark:border-white/10 dark:bg-black/50">
          {leadingSlot}

          {/* Nav items container */}
          <div className="flex items-center gap-1">
            {navItems.map((navItem, idx: number) => {
              const isActive = activeLink === navItem.link;
              return (
                <a
                  key={`link-${idx}`}
                  href={navItem.link}
                  onClick={
                    onNavigate
                      ? (e) => {
                          e.preventDefault();
                          onNavigate(navItem.link);
                        }
                      : undefined
                  }
                  className={cn(
                    "relative flex items-center gap-1 rounded-full px-4 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white",
                    isActive &&
                      "bg-neutral-100 text-neutral-900 dark:bg-white/15 dark:text-white"
                  )}
                >
                  <span className="block sm:hidden">{navItem.icon}</span>
                  <span className="hidden sm:block">{navItem.name}</span>
                </a>
              );
            })}
          </div>

          {/* Divider */}
          <div className="h-5 w-px bg-neutral-200 dark:bg-white/10" />

          {/* CTA Button / Custom slot */}
          {ctaSlot ?? (
            <button className="relative rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-neutral-800 hover:shadow-lg hover:shadow-neutral-900/20 dark:bg-white dark:text-black dark:hover:bg-neutral-100 dark:hover:shadow-white/20">
              <span>Login</span>
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
