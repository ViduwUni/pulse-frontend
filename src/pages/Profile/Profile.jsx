import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Virtuoso } from "react-virtuoso";
import PulseCard from "../../components/PulseCard/PulseCard";
import { getPublicProfile, getUserPulses } from "../../api/users.api";
import styles from "./Profile.module.scss";

export default function Profile() {
  const { username } = useParams();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);

  const [items, setItems] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [err, setErr] = useState("");

  async function loadHeader() {
    setErr("");
    try {
      const data = await getPublicProfile(username);
      setProfile(data.profile);
      setStats(data.stats);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function loadFirst() {
    setErr("");
    try {
      const data = await getUserPulses(username, { limit: 20 });
      setItems(data.items);
      setNextCursor(data.nextCursor);
    } catch (e) {
      setErr(e.message);
    }
  }

  async function loadMore() {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const data = await getUserPulses(username, {
        limit: 20,
        cursor: nextCursor,
      });
      setItems((prev) => [...prev, ...data.items]);
      setNextCursor(data.nextCursor);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    setProfile(null);
    setStats(null);
    setItems([]);
    setNextCursor(null);
    loadHeader();
    loadFirst();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  return (
    <div className={styles.page}>
      {err ? <div className={styles.error}>{err}</div> : null}

      {profile ? (
        <div className={styles.headerCard}>
          <div
            className={styles.avatar}
            style={
              profile.avatarUrl
                ? { backgroundImage: `url(${profile.avatarUrl})` }
                : undefined
            }
          />
          <div className={styles.headerMeta}>
            <div className={styles.username}>@{profile.username}</div>
            <div className={styles.bio}>{profile.bio || "No bio yet."}</div>
            {stats ? (
              <div className={styles.stats}>
                <span className={styles.pill}>
                  Posts: <b>{stats.totalPulses}</b>
                </span>
                <span className={styles.pill}>
                  Active: <b>{stats.activePulses}</b>
                </span>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className={styles.loading}>Loading profile…</div>
      )}

      <div className={styles.listWrap}>
        <Virtuoso
          data={items}
          itemContent={(i, p) => <PulseCard pulse={p} />}
          endReached={loadMore}
          overscan={600}
          components={{
            Footer: () => (
              <div className={styles.footer}>
                {loadingMore ? (
                  <div className={styles.loading}>Loading…</div>
                ) : null}
                {!nextCursor && items.length > 0 ? (
                  <div className={styles.end}>End of profile.</div>
                ) : null}
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
}
