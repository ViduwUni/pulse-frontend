import { useEffect, useMemo, useRef, useState } from "react";
import { Virtuoso } from "react-virtuoso";
import { fetchFeed } from "../../api/pulses.api";
import PulseCard from "../../components/PulseCard/PulseCard";
import styles from "./Timeline.module.scss";

export default function Timeline() {
  const [items, setItems] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [sort, setSort] = useState("fresh");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // prevents multiple in-flight loads (virtuoso can call endReached more than once)
  const inflightRef = useRef(false);

  // abort fetch if sort changes quickly
  const abortRef = useRef(null);

  const canPaginate = true;

  async function loadFirstPage(mode) {
    setErr("");
    setLoading(true);
    inflightRef.current = true;

    abortRef.current?.abort?.();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await fetchFeed({
        sort: mode,
        limit: 20,
        cursor: null,
        signal: controller.signal,
      });
      setItems(data.items);
      setNextCursor(data.nextCursor);
    } catch (e) {
      if (e.name !== "AbortError") setErr(e.message);
    } finally {
      inflightRef.current = false;
      setLoading(false);
    }
  }

  async function loadMore() {
    if (!canPaginate) return; // expiringSoon doesn't use cursor in our backend
    if (!nextCursor) return;
    if (inflightRef.current) return;

    inflightRef.current = true;
    setLoading(true);

    abortRef.current?.abort?.();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await fetchFeed({
        sort,
        limit: 20,
        cursor: nextCursor,
        signal: controller.signal,
      });

      // Dedup merge (important for race conditions)
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p._id));
        const merged = [...prev];
        for (const p of data.items) {
          if (!seen.has(p._id)) merged.push(p);
        }
        return merged;
      });

      setNextCursor(data.nextCursor);
    } catch (e) {
      if (e.name !== "AbortError") setErr(e.message);
    } finally {
      inflightRef.current = false;
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFirstPage(sort);
  }, [sort]);

  const empty = useMemo(
    () => !loading && !err && items.length === 0,
    [loading, err, items.length]
  );

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Timeline</h1>

        <div className={styles.tabs}>
          <button
            className={sort === "fresh" ? styles.active : ""}
            onClick={() => setSort("fresh")}
          >
            Fresh
          </button>
          <button
            className={sort === "trending" ? styles.active : ""}
            onClick={() => setSort("trending")}
          >
            Trending
          </button>
          <button
            className={sort === "expiringSoon" ? styles.active : ""}
            onClick={() => setSort("expiringSoon")}
          >
            Expiring Soon
          </button>
        </div>
      </header>

      {err ? <div className={styles.error}>{err}</div> : null}
      {empty ? <div className={styles.end}>No active pulses yet.</div> : null}

      {/* Virtuoso handles virtualization */}
      <div className={styles.virtuosoWrap}>
        <Virtuoso
          data={items}
          itemContent={(index, pulse) => <PulseCard pulse={pulse} />}
          endReached={() => {
            // triggers when user nears end of loaded list
            loadMore();
          }}
          overscan={600} // more buffer = smoother scroll (still virtualized)
          components={{
            Footer: () => (
              <div className={styles.footer}>
                {loading ? (
                  <div className={styles.loading}>Loading…</div>
                ) : null}
                {!nextCursor && canPaginate && items.length > 0 ? (
                  <div className={styles.end}>You’re all caught up.</div>
                ) : null}
              </div>
            ),
          }}
        />
      </div>
    </div>
  );
}
