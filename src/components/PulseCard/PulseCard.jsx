import React, { useEffect, useState } from "react";
import styles from "./PulseCard.module.scss";
import { formatTimeLeft } from "../../utils/formatTimeLeft";
import {
  toggleLove,
  listLoves,
  listComments,
  addComment,
} from "../../api/interactions.api";
import { useAuth } from "../../state/auth.store.jsx";
import { Link } from "react-router-dom";

function PulseCard({ pulse }) {
  const { user } = useAuth();

  const [loveCount, setLoveCount] = useState(pulse.loveCount ?? 0);
  const [commentCount, setCommentCount] = useState(pulse.commentCount ?? 0);

  const [loving, setLoving] = useState(false);
  const [showLoves, setShowLoves] = useState(false);
  const [loves, setLoves] = useState([]);
  const [lovesCursor, setLovesCursor] = useState(null);
  const [lovesLoading, setLovesLoading] = useState(false);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentsCursor, setCommentsCursor] = useState(null);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [commentPosting, setCommentPosting] = useState(false);
  const [msg, setMsg] = useState("");

  // Keep counts synced if feed re-renders with new props
  useEffect(() => {
    setLoveCount(pulse.loveCount ?? 0);
    setCommentCount(pulse.commentCount ?? 0);
  }, [pulse.loveCount, pulse.commentCount]);

  async function onToggleLove() {
    setMsg("");
    if (!user) return setMsg("Login to love ❤️");

    try {
      setLoving(true);
      const res = await toggleLove(pulse._id);

      // optimistic count update
      setLoveCount((c) => (res.loved ? c + 1 : Math.max(0, c - 1)));

      // if loves list open, refresh first page (simple + correct)
      if (showLoves) {
        setLoves([]);
        setLovesCursor(null);
        await loadLoves(true);
      }
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoving(false);
    }
  }

  async function loadLoves(reset = false) {
    if (lovesLoading) return;
    setLovesLoading(true);
    setMsg("");

    try {
      const data = await listLoves(pulse._id, {
        limit: 30,
        cursor: reset ? null : lovesCursor,
      });
      setLoves((prev) => (reset ? data.items : [...prev, ...data.items]));
      setLovesCursor(data.nextCursor);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLovesLoading(false);
    }
  }

  async function loadComments(reset = false) {
    if (commentsLoading) return;
    setCommentsLoading(true);
    setMsg("");

    try {
      const data = await listComments(pulse._id, {
        limit: 30,
        cursor: reset ? null : commentsCursor,
      });
      setComments((prev) => (reset ? data.items : [...prev, ...data.items]));
      setCommentsCursor(data.nextCursor);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setCommentsLoading(false);
    }
  }

  async function onPostComment(e) {
    e.preventDefault();
    setMsg("");
    if (!user) return setMsg("Login to comment 💬");
    if (!commentText.trim()) return;

    try {
      setCommentPosting(true);
      const newC = await addComment(pulse._id, commentText.trim());

      // prepend comment locally
      setComments((prev) => [newC, ...prev]);
      setCommentCount((c) => c + 1);
      setCommentText("");
    } catch (e2) {
      setMsg(e2.message);
    } finally {
      setCommentPosting(false);
    }
  }

  function toggleLovesPanel() {
    const next = !showLoves;
    setShowLoves(next);
    if (next && loves.length === 0) loadLoves(true);
  }

  function toggleCommentsPanel() {
    const next = !showComments;
    setShowComments(next);
    if (next && comments.length === 0) loadComments(true);
  }

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div className={styles.user}>
          <Link to={`/u/${pulse.authorUsername}`} className={styles.userLink}>
            <div
              className={styles.avatar}
              style={
                pulse.authorAvatarUrl
                  ? { backgroundImage: `url(${pulse.authorAvatarUrl})` }
                  : undefined
              }
            />
          </Link>
          <div className={styles.meta}>
            <Link to={`/u/${pulse.authorUsername}`} className={styles.nameLink}>
              @{pulse.authorUsername}
            </Link>
            <div className={styles.sub}>
              <span>{new Date(pulse.createdAt).toLocaleString()}</span>
              <span className={styles.dot}>•</span>
              <span className={styles.countdown}>
                ⏳ {formatTimeLeft(pulse.expiresAt)}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.stats}>
          <span className={styles.pill}>
            ❤️ <b>{loveCount}</b>
          </span>
          <span className={styles.pill}>
            💬 <b>{commentCount}</b>
          </span>
        </div>
      </div>

      <div className={styles.content}>{pulse.content}</div>

      {pulse.tags?.length ? (
        <div className={styles.tags}>
          {pulse.tags.map((t) => (
            <span key={t} className={styles.tag}>
              #{t}
            </span>
          ))}
        </div>
      ) : null}

      <div className={styles.actions}>
        <button
          className={`${styles.actionBtn} ${styles.primaryBtn}`}
          onClick={onToggleLove}
          disabled={loving}
        >
          {loving ? "..." : "❤️ Love"}
        </button>

        <button className={styles.actionBtn} onClick={toggleLovesPanel}>
          {showLoves ? "Hide likes" : "View likes"}
        </button>

        <button className={styles.actionBtn} onClick={toggleCommentsPanel}>
          {showComments ? "Hide comments" : "Comments"}
        </button>
      </div>

      {msg ? <div className={styles.msg}>{msg}</div> : null}

      {showLoves ? (
        <section className={styles.panel}>
          <div className={styles.panelTitle}>Liked by</div>

          {loves.length === 0 && !lovesLoading ? (
            <div className={styles.dim}>No likes yet.</div>
          ) : null}

          <div className={styles.people}>
            {loves.map((l) => (
              <span key={l._id} className={styles.person}>
                @{l.username}
              </span>
            ))}
          </div>

          {lovesCursor ? (
            <button
              className={styles.moreBtn}
              onClick={() => loadLoves(false)}
              disabled={lovesLoading}
            >
              {lovesLoading ? "Loading..." : "Load more likes"}
            </button>
          ) : null}
        </section>
      ) : null}

      {showComments ? (
        <section className={styles.panel}>
          <div className={styles.panelTitle}>Comments</div>

          <form className={styles.commentForm} onSubmit={onPostComment}>
            <input
              className={styles.commentInput}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={user ? "Write a comment..." : "Login to comment"}
              disabled={!user || commentPosting}
              maxLength={400}
            />
            <button
              className={styles.postBtn}
              disabled={!user || commentPosting}
            >
              {commentPosting ? "..." : "Post"}
            </button>
          </form>

          {comments.length === 0 && !commentsLoading ? (
            <div className={styles.dim}>No comments yet.</div>
          ) : null}

          <div className={styles.commentList}>
            {comments.map((c) => (
              <div key={c._id} className={styles.commentRow}>
                <div className={styles.commentHead}>
                  <span className={styles.person}>@{c.username}</span>
                  <span className={styles.commentTime}>
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className={styles.commentText}>{c.text}</div>
              </div>
            ))}
          </div>

          {commentsCursor ? (
            <button
              className={styles.moreBtn}
              onClick={() => loadComments(false)}
              disabled={commentsLoading}
            >
              {commentsLoading ? "Loading..." : "Load more comments"}
            </button>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}

export default React.memo(PulseCard);
