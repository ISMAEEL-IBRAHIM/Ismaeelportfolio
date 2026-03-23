import { motion } from 'framer-motion';

export const GlassCard = ({ children, className = "", hover = true }) => {
    return (
        <motion.div
            className={`glass-card rounded-3xl p-6 ${className}`}
            whileHover={hover ? { scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.08)" } : {}}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
        >
            {children}
        </motion.div>
    );
};
