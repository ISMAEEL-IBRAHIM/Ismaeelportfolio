import { ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const Projects = () => {
    const projects = [
        {
            title: "Rabih Trades — Founder & Operator",
            desc: "Built and operated a trading business end-to-end, growing a recurring customer base to 200+ accounts. Increased monthly revenue by 40% through data-driven sales campaigns and negotiated contracts with 15+ suppliers.",
            tags: ["Supply Chain", "Sales Ops", "2022–2025"],
            num: '01',
        },
        {
            title: "Bell Island Community Development Co-op",
            desc: "Collaborated in a 5-member MBA case team to develop a 3-phase, 5-year strategic revitalization plan for a rural Newfoundland co-operative, including agriculture-led growth and AIP-based farmer recruitment workflows.",
            tags: ["MBA Case Competition", "Strategy", "2025"],
            num: '02',
        },
        {
            title: "SEWA Project — Community Teaching",
            desc: "Led a 6-member team delivering educational workshops to 100+ underprivileged students at a government school within a 10-day program, coordinating scheduling, task delegation, and stakeholder communication.",
            tags: ["Leadership", "Community Impact", "2020"],
            num: '03',
        },
        {
            title: "Technoval Information Systems — SAP Intern",
            desc: "Observed end-to-end ERP solution delivery at an SAP Partner firm, gaining exposure to modules such as SD, MM, FI, and PP within enterprise environments. Gained insights from managers across SAP modules to understand how business requirements are translated into ERP configurations and workflows.",
            tags: ["SAP Partner", "ERP", "2023, 2024"],
            num: '04',
        },
    ];

    return (
        <section id="work" className="braun-section border-t border-braun-border" style={{ background: '#151412' }}>
            <div className="braun-container">

                {/* Section header */}
                <motion.div
                    className="flex items-center gap-3 mb-16"
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45 }}
                >
                    <span className="braun-tick" />
                    <span className="braun-label">Work</span>
                    <span className="braun-label ml-auto braun-num">04</span>
                </motion.div>

                <motion.h2
                    className="text-braun-ink font-bold mb-4"
                    style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', letterSpacing: '-0.03em' }}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.05 }}
                >
                    Experience & Projects
                </motion.h2>

                <div className="braun-rule mb-12" />

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {projects.map((project, i) => (
                        <motion.div
                            key={i}
                            className="braun-card flex flex-col overflow-hidden group"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.1 }}
                        >
                            {/* Image */}
                            {project.image && (
                                <div className="overflow-hidden aspect-[4/3] relative">
                                    {/* Project number overlay */}
                                    <div
                                        className="absolute top-3 left-3 z-10 px-2 py-1"
                                        style={{
                                            background: 'rgba(14,13,10,0.75)',
                                            border: '1px solid #3a3632',
                                            borderRadius: '4px',
                                            backdropFilter: 'blur(6px)',
                                        }}
                                    >
                                        <span className="braun-num">{project.num}</span>
                                    </div>
                                    {/* Yellow indicator strip */}
                                    <div
                                        className="absolute top-0 left-0 right-0 h-[3px] z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                        style={{ background: 'linear-gradient(90deg, #f8da22, #d4a800)' }}
                                    />
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        width="600"
                                        height="450"
                                        loading="lazy"
                                        decoding="async"
                                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 scale-100 group-hover:scale-[1.04]"
                                    />
                                </div>
                            )}

                            <div className="p-5 flex flex-col flex-1">
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {project.tags.map(tag => (
                                        <span key={tag} className="braun-tag">{tag}</span>
                                    ))}
                                </div>

                                <h3
                                    className="font-semibold mb-3 leading-snug flex-1"
                                    style={{ fontSize: '1rem', letterSpacing: '-0.01em', color: '#d4d0c8' }}
                                >
                                    {project.title}
                                </h3>

                                <p className="text-braun-muted text-[13px] leading-[1.7] mb-5 font-light">
                                    {project.desc}
                                </p>



                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Projects;
