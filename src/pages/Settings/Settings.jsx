import { useEffect, useState } from "react";
import {
  getMeProfile,
  updateMeProfile,
  uploadMyAvatar,
} from "../../api/users.api";
import { useAuth } from "../../state/auth.store.jsx";
import { Link } from "react-router-dom";
import styles from "./Settings.module.scss";

export default function Settings() {
  const { user, setUser } = useAuth();

  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const data = await getMeProfile();
        setUsername(data.user.username);
        setAvatarUrl(data.user.avatarUrl || "");
        setBio(data.user.bio || "");
      } catch (e) {
        setMsg("❌ " + e.message);
      }
    })();
  }, []);

  async function onSave(e) {
    e.preventDefault();
    setMsg("");

    const u = username.trim();
    if (u.length < 3 || u.length > 20)
      return setMsg("❌ Username must be 3–20 chars");
    if (!/^[a-zA-Z0-9_]+$/.test(u))
      return setMsg("❌ Only letters, numbers, underscore allowed");

    setLoading(true);
    try {
      const data = await updateMeProfile({ username: u, bio });
      setUser(data.user);
      setUsername(data.user.username);
      setAvatarUrl(data.user.avatarUrl || "");
      setBio(data.user.bio || "");
      setMsg("✅ Saved!");
    } catch (e2) {
      setMsg("❌ " + e2.message);
    } finally {
      setLoading(false);
    }
  }

  async function onAvatarPick(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setMsg("❌ Max file size is 2MB");
      return;
    }

    setMsg("");
    setUploading(true);
    try {
      const updatedUser = await uploadMyAvatar(file);
      setUser(updatedUser);
      setAvatarUrl(updatedUser.avatarUrl || "");
      setMsg("✅ Avatar updated!");
    } catch (e2) {
      setMsg("❌ " + e2.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  if (!user) {
    return (
      <div className={styles.page}>
        <h2>Settings</h2>
        <p>
          You must <Link to="/login">login</Link> to edit your profile.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h2>Settings</h2>

      <form className={styles.card} onSubmit={onSave}>
        <label className={styles.label}>
          Username
          <input
            className={styles.input}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <div className={styles.hint}>3–20 chars, letters/numbers/_ only</div>
        </label>

        <label className={styles.label}>
          Avatar Image
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={onAvatarPick}
          />
          <div className={styles.hint}>
            {uploading ? "Uploading..." : "PNG/JPG/WEBP, max 2MB"}
          </div>
        </label>

        {avatarUrl ? (
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                backgroundImage: `url(${avatarUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                border: "1px solid rgba(0,0,0,0.1)",
              }}
            />
            <div style={{ opacity: 0.75, fontSize: 13 }}>Preview</div>
          </div>
        ) : null}

        <label className={styles.label}>
          Bio
          <textarea
            className={styles.textarea}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            maxLength={160}
          />
          <div className={styles.hint}>{bio.length}/160</div>
        </label>

        <button className={styles.btn} disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>

        {msg ? <div className={styles.msg}>{msg}</div> : null}
      </form>

      <div className={styles.linkRow}>
        <Link to={`/u/${user.username}`}>View my profile →</Link>
      </div>
    </div>
  );
}
