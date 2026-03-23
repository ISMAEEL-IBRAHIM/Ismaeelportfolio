import { motion } from 'framer-motion';

export const Button = ({ children, variant = "primary", onClick, href, className = "" }) => {
    const baseStyle = "px-6 py-3 rounded-full font-medium transition-all duration-300 flex items-center gap-2";
    const variants = {
        primary: "bg-white text-black hover:bg-gray-100 hover:scale-105 hover:shadow-lg hover:shadow-white/20",
        outline: "bg-transparent border border-white/20 text-white hover:bg-white/10 hover:border-white/40",
        ghost: "text-gray-400 hover:text-white hover:bg-white/5"
    };

    const Component = href ? motion.a : motion.button;

    return (
        <Component
            href={href}
            onClick={onClick}
            className={`${baseStyle} ${variants[variant]} ${className}`}
            whileTap={{ scale: 0.95 }}
        >
            {children}
        </Component>
    );
};
