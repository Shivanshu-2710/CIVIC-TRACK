
import { motion } from "motion/react";
import {
  ArrowUpRight,
  MapPin,
  Clock3,
  Lightbulb,
  Trash2,
  Construction,
  Activity,
} from "lucide-react";

const activities = [
  {
    id: "CT-2048",
    title: "Streetlight not working",
    area: "Sector 12, Dwarka",
    status: "In progress",
    color: "progress",
    time: "12 min ago",
    icon: Lightbulb,
  },
  {
    id: "CT-2047",
    title: "Waste collection delayed",
    area: "Sector 7, Rohini",
    status: "Under review",
    color: "review",
    time: "38 min ago",
    icon: Trash2,
  },
  {
    id: "CT-2046",
    title: "Road repair completed",
    area: "Janakpuri, Block B",
    status: "Resolved",
    color: "resolved",
    time: "1 hr ago",
    icon: Construction,
  },
];

export default function ActivityPanel() {
  return (
    <motion.aside
      className="activity-panel"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
    >
      <div className="panel-heading">
        <div>
          <span className="eyebrow">COMMUNITY / 01</span>
          <h2>On the ground.</h2>
          <p>Small reports. Visible progress.</p>
        </div>

        <div className="panel-location">
          <span className="location-dot" />
          DELHI, INDIA
        </div>
      </div>

      <div className="panel-summary">
        <div>
          <span className="summary-label">COMMUNITY PULSE</span>
          <h3>Recent reports</h3>
        </div>

        <span className="live-indicator">
          <span className="live-dot" />
          Live preview
        </span>
      </div>

      <div className="activity-list">
        {activities.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.article
              className="activity-item"
              key={item.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.35 + index * 0.12 }}
            >
              <div className={`activity-icon ${item.color}`}>
                <Icon size={19} strokeWidth={1.8} />
              </div>

              <div className="activity-content">
                <div className="activity-topline">
                  <span className="issue-id">{item.id}</span>
                  <span className={`status ${item.color}`}>
                    {item.status}
                  </span>
                </div>

                <h4>{item.title}</h4>

                <div className="activity-meta">
                  <span>
                    <MapPin size={13} />
                    {item.area}
                  </span>
                  <span>
                    <Clock3 size={13} />
                    {item.time}
                  </span>
                </div>
              </div>

              <ArrowUpRight className="activity-arrow" size={18} />
            </motion.article>
          );
        })}
      </div>

      <a href="/issues" className="panel-link">
        Explore community reports
        <ArrowUpRight size={18} />
      </a>

      <div className="panel-footer">
        <Activity size={13} />
        Illustrative activity · Sample data
      </div>
    </motion.aside>
  );
}
