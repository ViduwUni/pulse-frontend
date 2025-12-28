import { useState } from "react";
import { createPulse } from "../../api/pulses.api";
import styles from "./NewPulse.module.scss";
import { useAuth } from "../../state/auth.store";
import { Link } from "react-router-dom";

export default function NewPulse() {
  const { user } = useAuth();

  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [duration, setDuration] = useState("24h");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      const payload = {
        content,
        duration,
        tags: tags
          .split(",")
          .map((t) => t.trim().replace(/^#/, ""))
          .filter(Boolean),
      };

      await createPulse(payload);
      setContent("");
      setTags("");
      setMsg("✅ Pulse created! Go to Timeline.");
    } catch (err) {
      setMsg("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!user) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>Create a Pulse</h1>
        <p>
          You must <Link to="/login">login</Link> to post.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Create a Pulse</h1>

      <form className={styles.form} onSubmit={onSubmit}>
        <div style={{ opacity: 0.75 }}>Posting as @{user.username}</div>

        <label className={styles.label}>
          Content
          <textarea
            className={styles.textarea}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={600}
            placeholder="What’s happening?"
          />
          <div className={styles.hint}>{content.length}/600</div>
        </label>

        <label className={styles.label}>
          Tags (comma separated)
          <input
            className={styles.input}
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="build, design, study"
          />
        </label>

        <label className={styles.label}>
          Expiry
          <select
            className={styles.select}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option value="1h">1 hour</option>
            <option value="6h">6 hours</option>
            <option value="24h">24 hours</option>
            <option value="7d">7 days</option>
          </select>
        </label>

        <button className={styles.button} disabled={loading}>
          {loading ? "Creating..." : "Create"}
        </button>

        {msg ? <div className={styles.msg}>{msg}</div> : null}
      </form>
    </div>
  );
}
