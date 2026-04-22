// Posts.jsx
import { useEffect, useState, useCallback } from "react";
import api, { getAllPosts, deletePost, deleteComment } from "../api/api";
import "./post.css";

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [confirmData, setConfirmData] = useState(null);
  const [commentsState, setCommentsState] = useState({});
  const [loadingComments, setLoadingComments] = useState({});

  const getProfileUrl = (url) => url || null;

  const getPostImageUrl = useCallback((path) => {
    if (!path) return null;
    if (path.startsWith("http")) return path;
    return `hier`;
  }, []);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await getAllPosts();
      setPosts(res.data.data?.content || []);
    } catch (err) {
      console.error("Failed to fetch posts:", err);
    }
  }, []);

  const searchPosts = useCallback(async (keyword) => {
    if (!keyword.trim()) {
      await fetchPosts();
      return;
    }
    try {
      const res = await api.get(`/admin/posts?keyword=${keyword}&size=10&page=0`);
      setPosts(res.data.data?.content || []);
    } catch (err) {
      console.error("Failed to search posts:", err);
    }
  }, [fetchPosts]);

  // ─── Load ALL comments for a post (without pagination) ───────────────────
  const loadAllComments = useCallback(async (postId) => {
    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    try {
      let allComments = [];
      let currentPage = 0;
      let hasMore = true;

      // جلب جميع التعليقات من جميع الصفحات
      while (hasMore) {
        const res = await api.get(`/posts/${postId}/comments?page=${currentPage}&size=50`);
        const data = res.data;
        const comments = data.data || [];
        allComments = [...allComments, ...comments];

        hasMore = comments.length === 50;
        currentPage++;
      }

      // بناء شجرة التعليقات (nested structure)
      const commentMap = new Map();
      const rootComments = [];

      allComments.forEach(comment => {
        commentMap.set(comment.id, {
          ...comment,
          replies: [],
          repliesLoaded: false
        });
      });

      allComments.forEach(comment => {
        const commentWithReplies = commentMap.get(comment.id);
        if (comment.commentParentId && comment.commentParentId !== 0) {
          const parent = commentMap.get(comment.commentParentId);
          if (parent) {
            parent.replies.push(commentWithReplies);
          } else {
            rootComments.push(commentWithReplies);
          }
        } else {
          rootComments.push(commentWithReplies);
        }
      });

      // ترتيب التعليقات حسب التاريخ
      const sortComments = (comments) => {
        comments.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        comments.forEach(comment => {
          if (comment.replies && comment.replies.length > 0) {
            sortComments(comment.replies);
          }
        });
      };
      sortComments(rootComments);

      setCommentsState(prev => ({
        ...prev,
        [postId]: {
          data: rootComments,
          open: true,
          loading: false
        }
      }));
    } catch (err) {
      console.error("Failed to load comments:", err);
      setCommentsState(prev => ({
        ...prev,
        [postId]: { data: [], open: false, loading: false }
      }));
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  }, []);

  // ─── Toggle comments ───────────────────────────────────────────────────────
  const toggleComments = useCallback((postId) => {
    setCommentsState(prev => {
      const current = prev[postId];
      if (current?.open) {
        return { ...prev, [postId]: { ...current, open: false } };
      }
      if (!current || !current.data || current.data.length === 0) {
        loadAllComments(postId);
        return prev;
      }
      return { ...prev, [postId]: { ...current, open: true } };
    });
  }, [loadAllComments]);

  // ─── Delete ────────────────────────────────────────────────────────────────
  const handleConfirmDelete = useCallback(async () => {
    if (!confirmData) return;
    const { type, id, postId, commentId } = confirmData;
    try {
      if (type === "post") {
        await deletePost(id);
        setPosts(prev => prev.filter(p => p.id !== id));
        setCommentsState(prev => {
          const newState = { ...prev };
          delete newState[id];
          return newState;
        });
      } else if (type === "comment") {
        await deleteComment(id);
        // إعادة تحميل التعليقات بعد الحذف
        await loadAllComments(postId);
        setPosts(prev => prev.map(p =>
          p.id === postId ? { ...p, numberOfComment: Math.max((p.numberOfComment || 1) - 1, 0) } : p
        ));
      } else if (type === "reply") {
        await api.delete(`/admin/comments/${id}`);
        // إعادة تحميل التعليقات بعد حذف الرد
        await loadAllComments(postId);
        setPosts(prev => prev.map(p =>
          p.id === postId ? { ...p, numberOfComment: Math.max((p.numberOfComment || 1) - 1, 0) } : p
        ));
      }
      setConfirmData(null);
    } catch (err) {
      console.error("Failed to delete:", err);
      alert("Failed to delete: " + (err.response?.data?.message || err.message));
    }
  }, [confirmData, loadAllComments]);

  const handleSearchChange = useCallback((e) => {
    const val = e.target.value;
    setSearch(val);
    searchPosts(val);
  }, [searchPosts]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Component لعرض التعليق والردود المتداخلة
  const CommentItem = ({ comment, postId, level = 0, onDelete }) => {
    const [showReplies, setShowReplies] = useState(false);
    const [isLoadingReplies, setIsLoadingReplies] = useState(false);
    const [localReplies, setLocalReplies] = useState(comment.replies || []);

    const hasReplies = localReplies.length > 0;
    const hasUnloadedReplies = !hasReplies && comment.numberOfReplies > 0 && !comment.repliesLoaded;

    const userData = comment.owner || {};
    const userName = userData.username || `User ${comment.repliedUserId || ''}`;

    const loadAndShowReplies = async () => {
      if (hasUnloadedReplies && !isLoadingReplies) {
        setIsLoadingReplies(true);
        try {
          let allReplies = [];
          let currentPage = 0;
          let hasMore = true;

          // جلب جميع الردود من جميع الصفحات
          while (hasMore) {
            const res = await api.get(`/posts/repliesoncomment?page=${currentPage}&size=50&commentId=${comment.id}`);
            const data = res.data;
            const replies = data.data || [];
            allReplies = [...allReplies, ...replies];

            hasMore = replies.length === 50;
            currentPage++;
          }

          // ترتيب الردود حسب التاريخ
          allReplies.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

          // تحديث الردود المحلية
          setLocalReplies(allReplies);
          comment.replies = allReplies;
          comment.repliesLoaded = true;

          // عرض الردود تلقائياً
          setShowReplies(true);
        } catch (err) {
          console.error("Failed to load replies:", err);
          alert("Failed to load replies");
        } finally {
          setIsLoadingReplies(false);
        }
      } else {
        // إذا كانت الردود موجودة بالفعل، فقط قم بتبديل العرض
        setShowReplies(!showReplies);
      }
    };

    return (
      <div className={`comment-item level-${Math.min(level, 3)}`} style={{ marginLeft: level * 20 }}>
        <div className="comment-header">
          <div className="comment-user-avatar">
            {userData.userImagePath
              ? <img src={getProfileUrl(userData.userImagePath)} alt="" />
              : <span>{userName.charAt(0) || "U"}</span>
            }
          </div>
          <span className="comment-user-name">{userName}</span>
          <button
            className="comment-delete"
            onClick={() => onDelete({
              type: comment.commentParentId && comment.commentParentId !== 0 ? "reply" : "comment",
              id: comment.id,
              postId: postId,
              commentId: comment.commentParentId !== 0 ? comment.commentParentId : null
            })}
          >
            ✕
          </button>
        </div>

        <p className="comment-text">{comment.text}</p>
        <div className="comment-meta">
          <span className="comment-date">
            {new Date(comment.createdAt).toLocaleString()}
          </span>
          <span className="comment-likes">❤️ {comment.numberOfLikes || 0}</span>
        </div>

        {/* زر عرض/إخفاء الردود */}
        {(hasReplies || hasUnloadedReplies) && (
          <button
            className="replies-toggle"
            onClick={loadAndShowReplies}
            disabled={isLoadingReplies}
          >
            {isLoadingReplies ? (
              "Loading..."
            ) : showReplies ? (
              "▲ Hide Replies"
            ) : (
              `▼ ${hasReplies ? `Show Replies (${localReplies.length})` : `Load Replies (${comment.numberOfReplies})`}`
            )}
          </button>
        )}

        {/* عرض الردود */}
        {showReplies && hasReplies && (
          <div className="replies-section">
            {localReplies.map((reply) => {
              // التحقق إذا كان الرد يحتوي على ردود خاصة به
              const replyHasReplies = reply.numberOfReplies > 0;
              const replyUserData = reply.owner || {};
              const replyUserName = replyUserData.username || reply.repliedUsername || `User ${reply.repliedUserId || ''}`;

              // إذا كان الرد يحتوي على ردود، قم بعرضه كمكون CommentItem متداخل
              if (replyHasReplies) {
                const nestedComment = {
                  ...reply,
                  replies: reply.replies || [],
                  owner: replyUserData
                };
                return (
                  <CommentItem
                    key={reply.id}
                    comment={nestedComment}
                    postId={postId}
                    level={level + 1}
                    onDelete={onDelete}
                  />
                );
              }

              // عرض الرد العادي
              return (
                <div className="reply-item" key={reply.id}>
                  <div className="reply-user-avatar">
                    {replyUserData.userImagePath
                      ? <img src={getProfileUrl(replyUserData.userImagePath)} alt="" />
                      : <span>{replyUserName.charAt(0) || "R"}</span>
                    }
                  </div>
                  <div className="reply-content">
                    <span className="reply-user-name">{replyUserName}:</span>
                    <span className="reply-text">{reply.text}</span>
                  </div>
                  <div className="reply-meta">
                    <span className="reply-date">
                      {new Date(reply.createdAt).toLocaleString()}
                    </span>
                    <button
                      className="reply-delete"
                      onClick={() => onDelete({
                        type: "reply",
                        id: reply.id,
                        commentId: comment.id,
                        postId: postId
                      })}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="posts-page">

      {/* Header */}
      <div className="posts-header">
        <h1 className="page-title">Posts Management</h1>
        <div className="search-wrapper">
          <input
            className="search-input"
            type="text"
            placeholder="Search posts…"
            value={search}
            onChange={handleSearchChange}
          />
        </div>
      </div>

      {/* Posts grid */}
      <div className="posts-grid">
        {posts.map((post) => {
          const commentsData = commentsState[post.id];
          const showComments = commentsData?.open || false;
          const commentsList = commentsData?.data || [];
          const isLoadingComments = loadingComments[post.id];
          const images = post.postImageUrls || [];

          return (
            <div className="post-card" key={post.id}>

              {/* ── Header row ── */}
              <div className="post-header-row">
                <div className="post-user-avatar">
                  {post.userProfilePicture
                    ? <img src={getProfileUrl(post.userProfilePicture)} alt="" />
                    : <span>{post.userFirstname?.[0]}{post.userLastname?.[0]}</span>
                  }
                </div>
                <div className="post-user-info">
                  <span className="user-name">{post.userFirstname} {post.userLastname}</span>
                  <span className="post-date">
                    {post.createdAt
                      ? new Date(post.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                      : ""}
                  </span>
                </div>
                <button
                  className="post-delete"
                  onClick={() => setConfirmData({ type: "post", id: post.id })}
                  aria-label="Delete post"
                >
                  ✕
                </button>
              </div>

              {/* ── Body ── */}
              <div className={`post-body${images.length > 0 ? " has-images" : ""}`}>
                <div className="post-text-col">
                  {post.text && <p className="post-text">{post.text}</p>}
                  {post.tag && <span className="tag">#{post.tag}</span>}
                </div>

                {images.length > 0 && (
                  <div className={`post-images-col layout-${Math.min(images.length, 4)}`}>
                    {images.slice(0, 4).map((img, idx) => (
                      <img
                        key={idx}
                        src={getPostImageUrl(img)}
                        alt={`img-${idx}`}
                        className="post-image"
                      />
                    ))}
                    {images.length > 4 && (
                      <div className="images-more">+{images.length - 4}</div>
                    )}
                  </div>
                )}
              </div>

              {/* ── Stats ── */}
              <div className="post-stats">
                <span className="stat">
                  <span className="stat-icon">❤️</span>
                  {post.numberOfLikes || 0}
                </span>
                <span className="stat">
                  <span className="stat-icon">💬</span>
                  {post.numberOfComment || 0}
                </span>
              </div>

              {/* ── Comments toggle ── */}
              <button
                className="comments-toggle"
                onClick={() => toggleComments(post.id)}
              >
                {showComments ? "▲ Hide Comments" : `▼ Show Comments (${post.numberOfComment || 0})`}
              </button>

              {/* ── Comments Section ── */}
              {showComments && (
                <div className="comments-section">
                  {isLoadingComments && (
                    <div className="loading-comments">
                      <div className="spinner"></div>
                      <p>Loading comments...</p>
                    </div>
                  )}

                  {!isLoadingComments && commentsList.length === 0 && (
                    <div className="no-comments">
                      <span>💬</span>
                      <p>No comments yet</p>
                    </div>
                  )}

                  {!isLoadingComments && commentsList.map((comment) => (
                    <CommentItem
                      key={comment.id}
                      comment={comment}
                      postId={post.id}
                      onDelete={setConfirmData}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Confirm Modal */}
      {confirmData && (
        <div className="modal-overlay" onClick={() => setConfirmData(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this {confirmData.type}?</p>
            <p className="warning-text">This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn-danger" onClick={handleConfirmDelete}>
                Yes, Delete
              </button>
              <button className="btn-secondary" onClick={() => setConfirmData(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Posts;