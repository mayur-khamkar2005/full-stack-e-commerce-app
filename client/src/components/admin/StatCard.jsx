import { motion } from "framer-motion";

const StatCard = ({ title, value, description }) => (
  <motion.article
    className="card-strong p-4 sm:p-5"
    initial={{ opacity: 0, y: 14 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
  >
    <p className="text-sm font-semibold uppercase tracking-[0.18em] muted">{title}</p>
    <h2 className="mt-3 text-[1.9rem] font-display sm:text-[2.4rem]">{value}</h2>
    <p className="mt-3 text-sm muted">{description}</p>
  </motion.article>
);

export default StatCard;
