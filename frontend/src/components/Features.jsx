import { motion } from "motion/react";
import {
  FilePlus2,
  Route,
  MessageSquareText,
  ChartNoAxesCombined,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    number: "01",
    icon: FilePlus2,
    title: "Report a problem",
    description:
      "Share an issue in your neighbourhood with its category, description and location.",
  },
  {
    number: "02",
    icon: Route,
    title: "Follow its progress",
    description:
      "Know when a report is reviewed, assigned, being worked on or resolved.",
  },
  {
    number: "03",
    icon: MessageSquareText,
    title: "Stay in the conversation",
    description:
      "Follow updates and communicate through the issue's comment thread.",
  },
  {
    number: "04",
    icon: ChartNoAxesCombined,
    title: "See the bigger picture",
    description:
      "Understand how community reports are progressing through clear status information.",
  },
];

export default function Features() {
  return (
    <section className="features-section" id="how-it-works">
      <div className="section-heading">
        <div>
          <span className="eyebrow">A SIMPLE PROCESS</span>
          <h2>From reporting to <span>resolution.</span></h2>
        </div>
        <p>
          A transparent process that keeps residents informed and makes
          civic action easier to follow.
        </p>
      </div>

      <div className="feature-grid">
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <motion.article
              className="feature-card"
              key={feature.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.09 }}
            >
              <div className="feature-top">
                <span>{feature.number} / 04</span>
                <Icon size={22} strokeWidth={1.6} />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <a href="/register" aria-label={`Get started: ${feature.title}`}>
                <ArrowUpRight size={17} />
              </a>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}